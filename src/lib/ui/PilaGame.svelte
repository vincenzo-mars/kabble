<script lang="ts">
	import { resolve } from '$app/paths';
	import { prefersReducedMotion } from 'svelte/motion';
	import { fly } from 'svelte/transition';
	import { MediaQuery } from 'svelte/reactivity';
	import { LEVELS, PRESETS, type Level, type PilaMode } from '#lib/game/presets.ts';
	import { isFrozen, isOver, startPila, tap, timeLeft, type PilaState } from '#lib/game/pila.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { browserStorage, readBest, saveBest } from '#lib/storage/best.ts';
	import Card from './Card.svelte';
	import { layoutCard, type Slot } from './layout';
	import { discard, paperIn, tilt } from './motion';
	import { measureSymbols, SYMBOLS } from './symbols';
	import IconButton from './IconButton.svelte';
	import PaperButton from './PaperButton.svelte';
	import { ART_SLICES, scene } from './scene.svelte';
	import { play as playSound } from './sound.svelte';
	import Screen from './Screen.svelte';
	import TimeBar from './TimeBar.svelte';

	const COUNTDOWN_MS = 3000;
	/** Countdown cards, top of the pile first: each second the top one is thrown away. */
	const COUNTDOWN_CARDS = [3, 2, 1];
	const DISCARD_MS = 450;
	/** The opening deal, while the last countdown card is thrown away: bar first, then the cards. */
	const DEAL_MS = 450;
	const DEAL_DELAYS = { target: 120, hand: 240 };
	/** The score sits in a mint paper flower: eight round petals around a disc. */
	const FLOWER_PETALS = Array.from({ length: 8 }, (_, i) => {
		const angle = (i / 8) * 2 * Math.PI;
		return [28 + 17 * Math.cos(angle), 28 + 17 * Math.sin(angle)];
	});
	/** Short on purpose: the timer keeps running during the animation. */
	const MOVE_MS = 300;
	/** Fixed tilts for the level sheets: random ones would jump on every visit. */
	const SHEET_TILTS = [-1.5, 1, -0.5, 1.5];
	/** Landscape screens (desktop, tablets) put the cards side by side, so they can grow. */
	const wide = new MediaQuery('(min-width: 768px) and (min-aspect-ratio: 5/4)');
	/** Infinita never holds more than 10 s: the bar turns yellow and red later than in Rush. */
	const INFINITA_ALERTS = { warnAt: 5, lowAt: 3 };
	const levelName = {
		stroll: m.level_stroll,
		easy: m.level_easy,
		original: m.level_original,
		kareniano: m.level_kareniano
	};

	interface Props {
		/** Rush (fixed time) or Infinita (each point recharges the clock): same cards, same flow. */
		mode: PilaMode;
	}

	let { mode }: Props = $props();

	const title = $derived(mode === 'rush' ? m.rush_title() : m.infinita_title());
	/** Rush shows how long the match lasts; Infinita, how much a point gives back. Read by screen readers. */
	function levelDetails(l: Level): string {
		const preset = PRESETS[mode][l];
		const symbols = preset.symbolsPerCard;
		return mode === 'rush'
			? m.rush_level_details({ symbols, seconds: preset.startMs / 1000 })
			: m.infinita_level_details({ symbols, seconds: preset.bonusMs / 1000 });
	}

	const storage = browserStorage();

	let phase = $state<'pick' | 'countdown' | 'playing' | 'over'>('pick');

	// Countdown and cards take the whole screen: the layout hides the wordmark and the corners meanwhile.
	$effect(() => {
		scene.playing = phase === 'countdown' || phase === 'playing';
		return () => {
			scene.playing = false;
		};
	});
	let level = $state<Level>('original');
	let match = $state.raw<PilaState | null>(null);
	let targetSlots = $state.raw<Slot[]>([]);
	let handSlots = $state.raw<Slot[]>([]);
	let targetTilt = $state(0);
	let handTilt = $state(0);
	let now = $state(0);
	let countdownEnd = $state(0);
	let found = $state<number | null>(null);
	let shake = $state(0);
	/** Changes on every point: re-keys the cards so they animate in. */
	let round = $state(0);
	let newBest = $state(false);
	let bests = $state(readAll());

	const frozen = $derived(match !== null && isFrozen(match, now));
	const moveMs = $derived(prefersReducedMotion.current ? 0 : MOVE_MS);
	const dealMs = $derived(prefersReducedMotion.current ? 0 : DEAL_MS);

	function readAll(): Record<Level, number | null> {
		const out = {} as Record<Level, number | null>;
		for (const l of LEVELS) out[l] = storage ? readBest(storage, mode, l) : null;
		return out;
	}

	/** The same as levelDetails, short, next to its icons: symbols per card and seconds. */
	function levelSeconds(l: Level): string {
		const preset = PRESETS[mode][l];
		return mode === 'rush'
			? m.level_seconds({ seconds: preset.startMs / 1000 })
			: m.level_bonus({ seconds: preset.bonusMs / 1000 });
	}

	function bestText(l: Level): string | null {
		const best = bests[l];
		return best === null ? null : m.pila_best({ best });
	}

	function begin(chosen: Level) {
		level = chosen;
		match = null;
		found = null;
		newBest = false;
		now = performance.now();
		countdownEnd = now + COUNTDOWN_MS;
		phase = 'countdown';
		playSound('shuffle');
	}

	function play(t: number) {
		const preset = PRESETS[mode][level];
		match = startPila(preset, SYMBOLS.length, t, Math.random);
		targetSlots = layoutCard(preset.symbolsPerCard);
		handSlots = layoutCard(preset.symbolsPerCard);
		targetTilt = tilt();
		handTilt = tilt();
		phase = 'playing';
	}

	function finish() {
		phase = 'over';
		if (match && storage) {
			newBest = saveBest(storage, mode, level, match.score);
			bests = readAll();
		}
		playSound('time-up');
		// After the time-up sound, with the tape slapped on the score.
		if (newBest) playSound('record', 0.6);
	}

	/** Leaving a countdown or a match throws it away: no result, no record (docs/game-design.md). */
	function quit() {
		match = null;
		phase = 'pick';
	}

	/** A drawing from the shuffled set, as a CSS background; none until the browser picks them. */
	function wash(index: number): string {
		const src = scene.art[index]?.src;
		return src ? `url(${src})` : 'none';
	}

	function onTap(symbol: number) {
		if (!match) return;
		const { state, result } = tap(match, symbol, performance.now(), Math.random);
		match = state;
		if (result === 'point') {
			found = symbol;
			// Pila: the hand moves onto the target, keeping its layout and tilt.
			targetSlots = handSlots;
			targetTilt = handTilt;
			handSlots = layoutCard(state.preset.symbolsPerCard);
			handTilt = tilt();
			round++;
			playSound('correct');
			// The new card slides in just after the found one lands.
			playSound('deal', 0.12);
		} else if (result === 'miss') {
			shake++;
			playSound('wrong');
		}
	}

	// One animation-frame loop while the countdown or the match runs.
	$effect(() => {
		if (phase !== 'countdown' && phase !== 'playing') return;
		let frame = requestAnimationFrame(function tick(t) {
			now = t;
			if (phase === 'countdown' && t >= countdownEnd) return play(t);
			if (phase === 'playing' && match && isOver(match, t)) return finish();
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	const countdownNumber = $derived(Math.max(1, Math.ceil((countdownEnd - now) / 1000)));

	// A tick each time a countdown card is thrown away (3, then 2); the last one goes as the cards are dealt.
	$effect(() => {
		if (phase === 'countdown' && countdownNumber < COUNTDOWN_CARDS[0]) playSound('tick');
	});

	// Load and measure every drawing while the player picks a level, so the first cards never show holes.
	$effect(() => {
		measureSymbols().catch((error: unknown) => console.error('Symbol measuring failed', error));
	});
</script>

{#if phase === 'pick'}
	<Screen {title}>
		<ul class="levels">
			{#each LEVELS as l, i (l)}
				<li>
					<PaperButton
						tone={l}
						tilt={SHEET_TILTS[i]}
						art={scene.art[ART_SLICES.levels[0] + i]?.src ?? ''}
						onclick={() => begin(l)}
					>
						<strong class="level-name">{levelName[l]()}</strong>
						<span class="visually-hidden">{levelDetails(l)}</span>
						<span class="facts" aria-hidden="true">
							<span class="fact">
								{PRESETS[mode][l].symbolsPerCard}
								<!-- A card with symbols on it. -->
								<svg viewBox="0 0 24 24">
									<circle class="line" cx="12" cy="12" r="9" />
									<circle cx="12" cy="8.5" r="1.9" />
									<circle cx="8.6" cy="14.2" r="1.9" />
									<circle cx="15.4" cy="14.2" r="1.9" />
								</svg>
							</span>
							<span class="fact">
								{levelSeconds(l)}
								<!-- A stopwatch, like the one on the time bar. -->
								<svg viewBox="0 0 24 24">
									<circle class="line" cx="12" cy="13.5" r="8" />
									<path class="line" d="M10 2.5h4M12 2.5v3M12 13.5V9.5M12 13.5l2.8 1.8" />
								</svg>
							</span>
						</span>
						{#if bestText(l)}
							<span class="visually-hidden">{bestText(l)}</span>
							<!-- The record: a gold cup stuck half over the sheet's right edge. -->
							<span class="trophy" aria-hidden="true">
								<svg viewBox="0 0 48 52">
									<path class="handles" d="M11 11H5c0 7 3 11 8 12M37 11h6c0 7-3 11-8 12" />
									<path d="M10 5h28v11c0 10-6 17-14 17S10 26 10 16z" />
									<rect x="21" y="31" width="6" height="9" />
									<rect x="13" y="39" width="22" height="8" rx="2" />
								</svg>
								<span class="trophy-value">{bests[l]}</span>
							</span>
						{/if}
					</PaperButton>
				</li>
			{/each}
		</ul>
		{#snippet corner()}
			<IconButton icon="back" small href={resolve('/')} label={m.back_home()} />
		{/snippet}
	</Screen>
{:else if phase === 'countdown'}
	<div class="countdown">
		<div class="quit">
			<IconButton icon="close" onclick={quit} label={m.pila_quit()} />
		</div>
		<span class="visually-hidden" aria-live="assertive">{countdownNumber}</span>
		<div class="deck" aria-hidden="true">
			{#each COUNTDOWN_CARDS.filter((n) => n <= countdownNumber) as n (n)}
				<span
					class="count-card"
					style:z-index={n}
					style:--depth={countdownNumber - n}
					style:--wash={wash(ART_SLICES.countdown[0] + COUNTDOWN_CARDS.indexOf(n))}
					out:discard|global={{
						x: n % 2 ? '130vw' : '-130vw',
						rotate: n % 2 ? 35 : -35,
						duration: prefersReducedMotion.current ? 0 : DISCARD_MS
					}}
				>
					{n}
				</span>
			{/each}
		</div>
	</div>
{:else if phase === 'playing' && match}
	<section class={['play', { wide: wide.current }]}>
		<header
			class="hud"
			in:fly|global={{ y: -80, duration: prefersReducedMotion.current ? 0 : DEAL_MS }}
		>
			<IconButton icon="close" onclick={quit} label={m.pila_quit()} />
			<div class="time">
				<TimeBar
					fraction={timeLeft(match, now) / match.preset.capMs}
					seconds={Math.ceil(timeLeft(match, now) / 1000)}
					label={m.pila_time_left()}
					art={scene.art[ART_SLICES.tape[0]]?.src ?? ''}
					{...mode === 'infinita' ? INFINITA_ALERTS : {}}
				/>
			</div>
			<span class="score" aria-label={m.pila_score()}>
				<svg viewBox="0 0 56 56" aria-hidden="true">
					{#each FLOWER_PETALS as [cx, cy], i (i)}<circle {cx} {cy} r="9.5" />{/each}
					<circle cx="28" cy="28" r="19" />
				</svg>
				{#key match.score}<span class="score-value">{match.score}</span>{/key}
			</span>
		</header>
		<div class="area target">
			{#key round}
				<!-- Opening deal: in from the side. Then on every point: the hand moving onto it. -->
				<div
					class="holder"
					in:paperIn|global={match.score === 0
						? { x: '-120%', rotate: -10, duration: dealMs, delay: DEAL_DELAYS.target }
						: { ...(wide.current ? { x: '110%' } : { y: '110%' }), rotate: -4, duration: moveMs }}
				>
					<Card
						symbols={match.target}
						slots={targetSlots}
						art={SYMBOLS}
						label={m.pila_target()}
						variant="target"
						tilt={targetTilt}
						{found}
					/>
				</div>
			{/key}
		</div>
		<div class="area" data-card="hand">
			<!-- The rest of the player's pile, under the hand card. -->
			<div class="pile" aria-hidden="true"><span></span><span></span></div>
			{#key round}
				<!-- Opening deal: up from the bottom. Then the next card comes up from the top of the pile. -->
				<div
					class="holder"
					in:paperIn|global={match.score === 0
						? { y: '120%', rotate: 8, duration: dealMs, delay: DEAL_DELAYS.hand }
						: { y: '8px', rotate: 3, duration: moveMs }}
				>
					<Card
						symbols={match.hand}
						slots={handSlots}
						art={SYMBOLS}
						label={m.pila_hand()}
						tilt={handTilt}
						{onTap}
						{frozen}
						frozenFraction={(match.frozenUntil - now) / match.preset.freezeMs}
						{shake}
					/>
				</div>
			{/key}
		</div>
		{#key match.score}
			{#if match.score > 0}<span class="burst" aria-hidden="true">+1</span>{/if}
		{/key}
	</section>
{:else if phase === 'over' && match}
	<Screen title={m.pila_over()}>
		<div class="result">
			<p class="result-score" style:--wash={wash(ART_SLICES.result[0])}>
				{m.pila_result({ score: match.score })}
			</p>
			{#if newBest}
				<p class="new-best" style:--wash={wash(ART_SLICES.result[0] + 3)}>
					{m.pila_new_best()}
				</p>
			{:else if bestText(level)}
				<p class="best">{bestText(level)}</p>
			{/if}
		</div>
		<PaperButton
			tone="action"
			tilt={-1}
			art={scene.art[ART_SLICES.result[0] + 1]?.src ?? ''}
			onclick={() => begin(level)}
		>
			{m.pila_replay()}
		</PaperButton>
		<PaperButton
			tilt={1}
			art={scene.art[ART_SLICES.result[0] + 2]?.src ?? ''}
			onclick={() => (phase = 'pick')}
		>
			{m.pila_change_level()}
		</PaperButton>
		{#snippet corner()}
			<IconButton icon="back" small href={resolve('/')} label={m.back_home()} />
		{/snippet}
	</Screen>
{/if}

<style>
	.levels {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.level-name {
		font-family: var(--font-hand);
		font-size: 28px;
		font-weight: 400;
		line-height: 1;
	}

	/* "10 (card)   30s (stopwatch)": small, white like the rest of the painted sheet. */
	.facts {
		display: flex;
		justify-content: center;
		gap: var(--space-4);
		font-size: 15px;
	}

	.fact {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
	}

	.fact svg {
		width: 18px;
		height: 18px;
		fill: currentColor;
		stroke: currentColor;
		stroke-width: 0;
		filter: drop-shadow(0 1px 1.5px var(--color-ink));
	}

	.fact .line {
		fill: none;
		stroke-width: 2.2;
		stroke-linecap: round;
	}

	/* Half on the sheet, half off it, on the right edge. */
	.trophy {
		position: absolute;
		top: 50%;
		right: 0;
		display: grid;
		width: 52px;
		height: 56px;
		translate: 50% -50%;
		rotate: 10deg;
	}

	.trophy svg,
	.trophy-value {
		grid-area: 1 / 1;
	}

	.trophy svg {
		width: 100%;
		height: 100%;
		overflow: visible;
		fill: var(--color-record);
		/* Die-cut white edge and a soft shadow, like the score flower. */
		filter: drop-shadow(1.5px 0 0 var(--color-sticker)) drop-shadow(-1.5px 0 0 var(--color-sticker))
			drop-shadow(0 1.5px 0 var(--color-sticker)) drop-shadow(0 -1.5px 0 var(--color-sticker))
			drop-shadow(0 2px 3px rgb(43 42 51 / 0.25));
	}

	.trophy .handles {
		fill: none;
		stroke: var(--color-record);
		stroke-width: 3.5;
		stroke-linecap: round;
	}

	/* White on gold, in the cup's bowl; positioned to sit above the filtered drawing. */
	.trophy-value {
		position: relative;
		align-self: start;
		padding-top: 7px;
		color: var(--color-ink-inverse);
		text-shadow:
			0 0 2px var(--color-ink),
			0 1px 2px var(--color-ink);
		font-family: var(--font-hand);
		font-size: 21px;
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}

	/* Over the match, so the last card can be thrown away while the cards are dealt under it. */
	.countdown {
		position: fixed;
		inset: 0;
		z-index: 3;
		display: grid;
		place-items: center;
		pointer-events: none;
	}

	/* Where the match bar puts its own: the two meet while the cards are dealt. */
	.quit {
		position: absolute;
		top: calc(max(var(--space-2), env(safe-area-inset-top)) + var(--space-2));
		left: calc(var(--space-1) + var(--space-3));
		z-index: 4;
		pointer-events: auto;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* A pile of three cards: each second the top one is thrown away and the next comes up. */
	.deck {
		display: grid;
		width: min(80vw, 60vh);
		aspect-ratio: 1;
	}

	.count-card {
		grid-area: 1 / 1;
		display: grid;
		place-items: center;
		border-radius: 50%;
		/* Painted like the menu buttons: a drawing under a scrim, the number in white. */
		background:
			var(--texture-grain),
			linear-gradient(var(--color-scrim), var(--color-scrim)),
			var(--wash) center / 110% auto no-repeat,
			var(--color-card);
		box-shadow:
			var(--shadow-lift),
			inset 0 0 0 1px var(--color-ink-faint);
		color: var(--color-ink-inverse);
		text-shadow: 0 2px 4px var(--color-ink);
		font-family: var(--font-hand);
		font-size: min(48vw, 36vh);
		line-height: 1;
		/* Cards lower in the pile sit a little lower and askew. */
		translate: 0 calc(var(--depth) * 10px);
		rotate: calc(var(--depth) * 4deg - 2deg);
		transition:
			translate var(--duration-pop) var(--ease-spring),
			rotate var(--duration-pop) var(--ease-spring);
	}

	@keyframes land {
		from {
			scale: 0.4;
			rotate: -12deg;
		}
	}

	.play {
		display: grid;
		grid-template-rows: auto 1fr 1fr;
		gap: var(--space-2);
		position: relative;
		/* Wider than the menus: on a tall window the cards are bounded by height anyway. */
		width: min(100%, 40rem);
		height: 100dvh;
		margin: 0 auto;
		/* Cards reach a few pixels from the screen edges. */
		padding: max(var(--space-2), env(safe-area-inset-top)) var(--space-1)
			max(var(--space-2), env(safe-area-inset-bottom));
		box-sizing: border-box;
		overflow: hidden;
	}

	/* Side by side: target left, hand right, both as tall as the screen allows. */
	.play.wide {
		grid-template-rows: auto 1fr;
		grid-template-columns: 1fr 1fr;
		column-gap: var(--space-8);
		width: min(100%, 90rem);
		padding-inline: var(--space-8);
	}

	.wide header {
		grid-column: 1 / -1;
	}

	/* Straight on the table, no sheet behind: leave, time, score. */
	.hud {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-2) var(--space-3);
	}

	.time {
		flex: 1;
	}

	/* A mint paper flower sticker with the score on it; the +1 is the same mint. */
	.score {
		display: grid;
		place-items: center;
		width: 56px;
		height: 56px;
		font-family: var(--font-hand);
		font-size: 26px;
		font-variant-numeric: tabular-nums;
		line-height: 1;
		rotate: 8deg;
	}

	.score svg,
	.score-value {
		grid-area: 1 / 1;
	}

	.score svg {
		width: 100%;
		height: 100%;
		overflow: visible;
		fill: var(--color-success);
		/* Die-cut white edge and a soft shadow, like the drawings. */
		filter: drop-shadow(1.5px 0 0 var(--color-sticker)) drop-shadow(-1.5px 0 0 var(--color-sticker))
			drop-shadow(0 1.5px 0 var(--color-sticker)) drop-shadow(0 -1.5px 0 var(--color-sticker))
			drop-shadow(0 2px 3px rgb(43 42 51 / 0.25));
	}

	.score-value {
		/* Positioned: above the flower, whose shadow filter paints it on its own layer. */
		position: relative;
		display: block;
		animation: pop var(--duration-pop) var(--ease-spring);
	}

	@keyframes pop {
		from {
			scale: 1.6;
		}
	}

	.area {
		display: grid;
		place-items: center;
		min-height: 0;
		container-type: size;
	}

	/* Target and hand are the same size; room is kept under both for the pile. */
	.holder,
	.pile {
		grid-area: 1 / 1;
		width: min(100cqw, calc(100cqh - var(--pile-depth)));
		aspect-ratio: 1;
		--pile-depth: 14px;
	}

	.holder {
		z-index: 1;
	}

	/* Two more cards under the hand, a little lower and askew. */
	.pile {
		position: relative;
		translate: 0 calc(var(--pile-depth) / -2);
	}

	.pile span {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: var(--texture-grain), var(--color-card);
		box-shadow:
			var(--shadow-rest),
			inset 0 0 0 1px var(--color-ink-faint);
	}

	.pile span:first-child {
		z-index: 1;
		translate: 0 calc(var(--pile-depth) / 2);
		rotate: 3deg;
	}

	.pile span:last-child {
		translate: 0 var(--pile-depth);
		rotate: -4deg;
	}

	.holder {
		translate: 0 calc(var(--pile-depth) / -2);
	}

	/*
	 * +1 on a point: a mint paper sticker, with the same white die-cut edge as the drawings,
	 * slapped on the middle of the screen, then flicked away up and to the right.
	 */
	.burst {
		position: absolute;
		top: 50%;
		left: 50%;
		display: grid;
		place-items: center;
		padding: var(--space-1) var(--space-4);
		border-radius: var(--radius-1);
		background: var(--texture-grain), var(--color-success);
		box-shadow:
			0 0 0 3px var(--color-sticker),
			var(--shadow-lift);
		font-family: var(--font-hand);
		font-size: 44px;
		line-height: 1;
		translate: -50% -50%;
		rotate: -8deg;
		/* Over the cards (their holders are at 1). */
		z-index: 2;
		pointer-events: none;
		opacity: 0;
		animation: burst 750ms var(--ease-out);
	}

	@keyframes burst {
		0% {
			opacity: 0;
			scale: 1.6;
		}
		20% {
			opacity: 1;
			scale: 1;
		}
		55% {
			opacity: 1;
			translate: -50% -50%;
			rotate: -8deg;
		}
		100% {
			opacity: 0;
			translate: 40% -220%;
			rotate: 18deg;
		}
	}

	@keyframes burst-fade {
		0%,
		60% {
			opacity: 1;
		}
	}

	.result {
		display: grid;
		justify-items: center;
		gap: var(--space-3);
		margin-bottom: var(--space-4);
	}

	.result p {
		margin: 0;
	}

	/* Painted like the countdown cards: the score in white over a drawing. */
	.result-score {
		display: grid;
		place-items: center;
		width: 12rem;
		aspect-ratio: 1;
		border-radius: 50%;
		background:
			var(--texture-grain),
			linear-gradient(var(--color-scrim), var(--color-scrim)),
			var(--wash) center / 110% auto no-repeat,
			var(--color-card);
		box-shadow: var(--shadow-lift);
		color: var(--color-ink-inverse);
		text-shadow: 0 1px 3px var(--color-ink);
		font-family: var(--font-hand);
		font-size: 36px;
		line-height: 1.1;
		rotate: -3deg;
		animation: land var(--duration-pop) var(--ease-spring);
	}

	.new-best,
	.best {
		padding: var(--space-1) var(--space-4);
		font-weight: 600;
	}

	/* A strip of yellow tape across the bottom of the score card, like the "coming soon" stamps. */
	/* Painted like the menu buttons: a drawing under a scrim, the text in white. */
	.result .new-best {
		margin-top: calc(var(--space-8) * -1);
		background:
			var(--texture-grain),
			linear-gradient(var(--color-scrim), var(--color-scrim)),
			var(--wash) center / 200% auto no-repeat,
			var(--color-warning);
		box-shadow: var(--shadow-rest);
		color: var(--color-ink-inverse);
		text-shadow: 0 1px 2px var(--color-ink);
		font-family: var(--font-hand);
		font-size: 24px;
		font-weight: 400;
		rotate: -5deg;
		animation: slap var(--duration-pop) var(--ease-spring) 250ms both;
	}

	@keyframes slap {
		from {
			opacity: 0;
			scale: 1.5;
		}
	}

	.best {
		color: var(--color-ink-soft);
	}

	@media (prefers-reduced-motion: reduce) {
		.score-value,
		.result-score,
		.new-best {
			animation: none;
		}

		.count-card {
			transition: none;
		}

		/* Still shown, without movement. */
		.burst {
			animation: burst-fade 700ms linear;
		}
	}
</style>
