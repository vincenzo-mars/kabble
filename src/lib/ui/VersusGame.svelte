<script lang="ts">
	import { resolve } from '$app/paths';
	import { prefersReducedMotion } from 'svelte/motion';
	import {
		LEVELS,
		VERSUS_LEVELS,
		VERSUS_PRESETS,
		type VersusLevel,
		type VersusMode
	} from '#lib/game/presets.ts';
	import {
		isFrozen,
		isGoldenPoint,
		isOver,
		opponentOf,
		setPair,
		startVersus,
		tap,
		timeLeft,
		winner,
		type Pair,
		type Player,
		type VersusState
	} from '#lib/game/versus.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { browserStorage } from '#lib/storage/best.ts';
	import { readName } from '#lib/storage/name.ts';
	import Card from './Card.svelte';
	import Countdown from './Countdown.svelte';
	import IconButton from './IconButton.svelte';
	import { layoutCard, type Slot } from './layout';
	import { COUNTDOWN_CARDS, paperIn, tilt } from './motion';
	import PaperButton from './PaperButton.svelte';
	import { ART_SLICES, scene } from './scene.svelte';
	import ScoreFlower from './ScoreFlower.svelte';
	import Screen from './Screen.svelte';
	import { play as playSound, tickDown } from './sound.svelte';
	import { measureSymbols, SYMBOLS } from './symbols';
	import TimeBar from './TimeBar.svelte';

	const COUNTDOWN_MS = 3000;
	/** The opening deal, each card from its own side of the table. */
	const DEAL_MS = 450;
	const DEAL_DELAY = 120;
	/** Short on purpose: the other player keeps playing during the animation. */
	const MOVE_MS = 300;
	/** The same tilts as the Solo level sheets, by level. */
	const SHEET_TILTS = [-1.5, 1, -0.5, 1.5];
	/** Screen order, top half first: the guest across the table, then the middle row, then the owner. */
	const SEATS: Player[] = [1, 0];
	/** In a race the cards still to win lie under the card: at most this many are drawn. */
	const PILE_MAX = 9;
	const levelName = {
		easy: m.level_easy,
		original: m.level_original,
		kareniano: m.level_kareniano
	};

	interface Props {
		/** Corsa (first to N points) or A tempo (most points in the time, then a golden point). */
		mode: VersusMode;
	}

	let { mode }: Props = $props();

	const title = $derived(mode === 'race' ? m.menu_race() : m.menu_timed());
	const storage = browserStorage();
	/** Bottom: the saved name; top: the guest. Nothing about the match is saved. */
	const names: Pair<string> = [(storage && readName(storage)) || m.versus_you(), m.versus_guest()];

	let phase = $state<'pick' | 'countdown' | 'playing' | 'over'>('pick');

	// The split screen takes the whole screen, result included: the layout hides the wordmark and the corners.
	$effect(() => {
		scene.playing = phase !== 'pick';
		return () => {
			scene.playing = false;
		};
	});

	let level = $state<VersusLevel>('original');
	let match = $state.raw<VersusState | null>(null);
	let slots = $state.raw<Pair<Slot[]>>([[], []]);
	let tilts = $state.raw<Pair<number>>([0, 0]);
	/** Changes on each player's point: re-keys only the scorer's card, so it animates in. */
	let rounds = $state.raw<Pair<number>>([0, 0]);
	let shakes = $state.raw<Pair<number>>([0, 0]);
	/** The symbol just taken, flashed on the card that still holds it: the opponent's. */
	let found = $state.raw<{ player: Player; symbol: number } | null>(null);
	let now = $state(0);
	let countdownEnd = $state(0);

	const moveMs = $derived(prefersReducedMotion.current ? 0 : MOVE_MS);
	const dealMs = $derived(prefersReducedMotion.current ? 0 : DEAL_MS);
	/** Time left in ms in a timed match, null in a race. */
	const left = $derived(match ? timeLeft(match, now) : null);
	const duration = $derived(match?.preset.end.kind === 'time' ? match.preset.end.durationMs : 1);
	const golden = $derived(match !== null && isGoldenPoint(match, now));

	function facts(l: VersusLevel): { details: string; goal: string } {
		const preset = VERSUS_PRESETS[mode][l];
		const symbols = preset.symbolsPerCard;
		const { end } = preset;
		return end.kind === 'points'
			? {
					details: m.race_level_details({ symbols, points: end.points }),
					goal: m.level_points({ points: end.points })
				}
			: {
					details: m.timed_level_details({ symbols, seconds: end.durationMs / 1000 }),
					goal: m.level_seconds({ seconds: end.durationMs / 1000 })
				};
	}

	/** Cards still in `player`'s pile under the one in play; the timed piles never run out. */
	function pile(state: VersusState, player: Player): number {
		const { end } = state.preset;
		if (end.kind !== 'points') return 2;
		return Math.min(PILE_MAX, Math.max(0, end.points - state.scores[player] - 1));
	}

	function begin(chosen: VersusLevel) {
		level = chosen;
		match = null;
		found = null;
		now = performance.now();
		countdownEnd = now + COUNTDOWN_MS;
		phase = 'countdown';
		playSound('shuffle');
	}

	function play(t: number) {
		const preset = VERSUS_PRESETS[mode][level];
		match = startVersus(preset, SYMBOLS.length, t, Math.random);
		slots = [layoutCard(preset.symbolsPerCard), layoutCard(preset.symbolsPerCard)];
		tilts = [tilt(), tilt()];
		rounds = [0, 0];
		shakes = [0, 0];
		phase = 'playing';
	}

	function finish() {
		phase = 'over';
		if (match?.preset.end.kind === 'time') playSound('time-up');
		playSound('record', 0.6);
	}

	/** Leaving a countdown or a match throws it away, back to the level choice. */
	function quit() {
		match = null;
		phase = 'pick';
	}

	/** A drawing from the shuffled set, as a CSS background; none until the browser picks them. */
	function wash(index: number): string {
		const src = scene.art[index]?.src;
		return src ? `url(${src})` : 'none';
	}

	function onTap(player: Player, symbol: number) {
		if (!match) return;
		const { state, result } = tap(match, player, symbol, performance.now(), Math.random);
		match = state;
		if (result === 'point') {
			found = { player: opponentOf(player), symbol };
			playSound('correct');
			// The winning point ends the pile: no new card.
			if (state.winner !== null) return;
			slots = setPair(slots, player, layoutCard(state.preset.symbolsPerCard));
			tilts = setPair(tilts, player, tilt());
			rounds = setPair(rounds, player, rounds[player] + 1);
			playSound('deal', 0.12);
		} else if (result === 'miss') {
			shakes = setPair(shakes, player, shakes[player] + 1);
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

	// The last 5 seconds of a timed match tick, the last one differently; the golden point is silent.
	const lastSeconds = $derived(
		phase === 'playing' && left !== null ? Math.ceil(left / 1000) : null
	);
	$effect(() => {
		if (lastSeconds !== null) tickDown(lastSeconds);
	});

	// Load and measure every drawing while the players pick a level, so the first cards never show holes.
	$effect(() => {
		measureSymbols().catch((error: unknown) => console.error('Symbol measuring failed', error));
	});
</script>

{#snippet tag(player: Player, score: number)}
	<!-- Name and score, turned towards their player, in the middle row on their side. -->
	<span class={['tag', { top: player === 1 }]}>
		<span class="name">{names[player]}</span>
		<ScoreFlower value={score} label={m.versus_score({ name: names[player] })} />
	</span>
{/snippet}

{#if phase === 'pick'}
	<Screen {title}>
		<ul class="levels">
			{#each VERSUS_LEVELS as l (l)}
				{const i = $derived(LEVELS.indexOf(l))}
				<li>
					<PaperButton
						tone={l}
						tilt={SHEET_TILTS[i]}
						art={scene.art[ART_SLICES.levels[0] + i]?.src ?? ''}
						onclick={() => begin(l)}
					>
						<strong class="level-name">{levelName[l]()}</strong>
						<span class="visually-hidden">{facts(l).details}</span>
						<span class="facts" aria-hidden="true">
							<span class="fact">
								{VERSUS_PRESETS[mode][l].symbolsPerCard}
								<!-- A card with symbols on it. -->
								<svg viewBox="0 0 24 24">
									<circle class="line" cx="12" cy="12" r="9" />
									<circle cx="12" cy="8.5" r="1.9" />
									<circle cx="8.6" cy="14.2" r="1.9" />
									<circle cx="15.4" cy="14.2" r="1.9" />
								</svg>
							</span>
							<span class="fact">
								{facts(l).goal}
								{#if mode === 'race'}
									<!-- A pile of cards. -->
									<svg viewBox="0 0 24 24">
										<ellipse class="line" cx="12" cy="8" rx="8" ry="3.5" />
										<path class="line" d="M4 12c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5" />
										<path class="line" d="M4 16c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5" />
									</svg>
								{:else}
									<!-- A stopwatch, like the one on the time bar. -->
									<svg viewBox="0 0 24 24">
										<circle class="line" cx="12" cy="13.5" r="8" />
										<path class="line" d="M10 2.5h4M12 2.5v3M12 13.5V9.5M12 13.5l2.8 1.8" />
									</svg>
								{/if}
							</span>
						</span>
					</PaperButton>
				</li>
			{/each}
		</ul>
		{#snippet corner()}
			<IconButton icon="back" small href={resolve('/')} label={m.back_home()} />
		{/snippet}
	</Screen>
{:else}
	<section class="board">
		{#if phase === 'countdown'}
			<span class="visually-hidden" aria-live="assertive">{countdownNumber}</span>
			{#each SEATS as player (player)}
				<!-- Each deck as big as the card dealt right after in the same half. -->
				<div class={['half', { top: player === 1 }]}>
					<div class="area"><Countdown value={countdownNumber} /></div>
				</div>
				<!-- The tags already, at 0: the halves keep the size they have in the match. -->
				{#if player === 1}
					<div class="tape">{@render tag(1, 0)}<span></span>{@render tag(0, 0)}</div>
				{/if}
			{/each}
		{:else if match}
			{const game = $derived(match)}
			{#each SEATS as player (player)}
				{const opponent = $derived(opponentOf(player))}
				<div class={['half', { top: player === 1 }]}>
					{#if phase === 'playing'}
						<div class="area" data-card={player === 0 ? 'bottom' : 'top'}>
							<!-- The rest of the pile, under the card: in a race it thins out with every point. -->
							<div class="pile" aria-hidden="true">
								{#each Array.from({ length: pile(game, player) }, (_, i) => i + 1) as i (i)}
									<span style:--i={i}></span>
								{/each}
							</div>
							{#key rounds[player]}
								<div
									class="holder"
									in:paperIn|global={rounds[player] === 0
										? { y: '120%', rotate: 8, duration: dealMs, delay: DEAL_DELAY * (player + 1) }
										: { y: '8px', rotate: 3, duration: moveMs }}
								>
									<Card
										symbols={game.cards[player]}
										slots={slots[player]}
										art={SYMBOLS}
										label={m.versus_card({ name: names[player] })}
										tilt={tilts[player]}
										onTap={(symbol: number) => onTap(player, symbol)}
										frozen={isFrozen(game, player, now)}
										frozenFraction={(game.frozenUntil[player] - now) / game.preset.freezeMs}
										found={found?.player === player ? found.symbol : null}
										shake={shakes[player]}
									/>
								</div>
							{/key}
						</div>
					{:else}
						<!-- The verdict, painted like the Solo score card, turned towards its player. -->
						{const won = $derived(winner(game, now) === player)}
						<p
							class={['verdict', { won }]}
							style:--wash={wash(ART_SLICES.result[0] + (won ? 0 : 3))}
						>
							<strong>{won ? m.versus_win() : m.versus_lose()}</strong>
							<span>
								{m.versus_result({ mine: game.scores[player], theirs: game.scores[opponent] })}
							</span>
						</p>
					{/if}
				</div>
				{#if player === 1}
					<div class={['tape', { over: phase === 'over' }]}>
						{#if phase === 'over'}
							<PaperButton
								tone="action"
								tilt={-1}
								art={scene.art[ART_SLICES.result[0] + 1]?.src ?? ''}
								onclick={() => begin(level)}
							>
								{m.versus_rematch()}
							</PaperButton>
							<PaperButton
								tilt={1}
								art={scene.art[ART_SLICES.result[0] + 2]?.src ?? ''}
								href={resolve('/')}
							>
								{m.versus_menu()}
							</PaperButton>
						{:else}
							{@render tag(1, game.scores[1])}
							<div class="middle">
								{#if golden}
									<span class="golden">{m.versus_golden()}</span>
								{:else if left !== null}
									<TimeBar
										fraction={left / duration}
										seconds={Math.ceil(left / 1000)}
										label={m.pila_time_left()}
										bare
									/>
								{/if}
							</div>
							{@render tag(0, game.scores[0])}
						{/if}
					</div>
				{/if}
			{/each}
		{/if}
		{#if phase !== 'over'}
			<!-- In the bottom-left corner, across from the sound switch. -->
			<div class="quit">
				<IconButton icon="close" onclick={quit} label={m.pila_quit()} />
			</div>
		{/if}
	</section>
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

	/* "8 (card)   10 points (pile)": small, white like the rest of the painted sheet. */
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

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* Two halves facing each other across the middle row: the whole screen, whatever its shape. */
	.board {
		position: fixed;
		inset: 0;
		z-index: 3;
		display: grid;
		grid-template-rows: 1fr auto 1fr;
		padding: max(var(--space-2), env(safe-area-inset-top)) var(--space-1)
			max(var(--space-2), env(safe-area-inset-bottom));
		box-sizing: border-box;
		overflow: hidden;
		/* No double-tap zoom or text selection while two people tap fast. */
		touch-action: manipulation;
		user-select: none;
		-webkit-user-select: none;
	}

	.half {
		display: grid;
		place-items: center;
		min-height: 0;
	}

	/* The other player sits across the table. */
	.half.top {
		rotate: 180deg;
	}

	/* The size of the card dealt there (.holder below), for the countdown deck. */
	.half .area {
		--deck-size: min(100cqw, calc(100cqh - 14px));
	}

	.area {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		min-height: 0;
		container-type: size;
	}

	.holder,
	.pile {
		grid-area: 1 / 1;
		width: min(100cqw, calc(100cqh - var(--pile-depth)));
		aspect-ratio: 1;
		translate: 0 calc(var(--pile-depth) / -2);
		--pile-depth: 14px;
	}

	.holder {
		z-index: 1;
	}

	.pile {
		position: relative;
	}

	/* One card per point still to win, each a little lower and askew: the pile thins out. */
	.pile span {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: var(--texture-grain), var(--color-card);
		box-shadow:
			var(--shadow-rest),
			inset 0 0 0 1px var(--color-ink-faint);
		translate: 0 calc(var(--i) * 1.5px);
		rotate: -3deg;
		z-index: calc(10 - var(--i));
	}

	.pile span:nth-child(odd) {
		rotate: 3deg;
	}

	/* The row between the halves, straight on the table: the two tags and the shared stopwatch. */
	.tape {
		position: relative;
		z-index: 2;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: center;
		gap: var(--space-2);
		padding-inline: var(--space-3);
	}

	.tape.over {
		grid-template-columns: 1fr 1fr;
		gap: var(--space-3);
		padding-block: var(--space-3);
	}

	.middle {
		display: grid;
		place-items: center;
	}

	/* Each tag on its player's side: the bottom player's at the right, the top one's turned. */
	.tag {
		display: flex;
		align-items: center;
		justify-self: end;
		gap: var(--space-1);
		min-width: 0;
	}

	.tag.top {
		justify-self: start;
		rotate: 180deg;
	}

	.name {
		overflow: hidden;
		font-family: var(--font-hand);
		font-size: 20px;
		line-height: 1;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* Time is up on a tie: a gold label until the next point. */
	.golden {
		padding: var(--space-1) var(--space-4);
		border-radius: var(--radius-1);
		background: var(--texture-grain), var(--color-record);
		box-shadow:
			0 0 0 3px var(--color-sticker),
			var(--shadow-rest);
		font-family: var(--font-hand);
		font-size: 24px;
		line-height: 1.1;
		rotate: -3deg;
		animation: land var(--duration-pop) var(--ease-spring);
	}

	/* Painted like the Solo score card: the verdict in white over a drawing. */
	.verdict {
		display: grid;
		place-content: center;
		gap: var(--space-2);
		width: min(14rem, 60vw, 32dvh);
		aspect-ratio: 1;
		margin: 0;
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
		font-size: 22px;
		line-height: 1.1;
		text-align: center;
		rotate: -3deg;
		animation: land var(--duration-pop) var(--ease-spring);
	}

	.verdict strong {
		font-size: 34px;
		font-weight: 400;
	}

	.verdict:not(.won) {
		scale: 0.85;
	}

	@keyframes land {
		from {
			scale: 0.4;
			rotate: -12deg;
		}
	}

	/* Mirrors the sound switch, which the layout keeps in the bottom-right corner. */
	.quit {
		position: fixed;
		bottom: max(var(--space-2), env(safe-area-inset-bottom));
		left: var(--space-4);
		z-index: 4;
	}

	@media (prefers-reduced-motion: reduce) {
		.golden,
		.verdict {
			animation: none;
		}
	}
</style>
