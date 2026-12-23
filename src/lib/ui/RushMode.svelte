<script lang="ts">
	import { resolve } from '$app/paths';
	import { prefersReducedMotion } from 'svelte/motion';
	import { fly } from 'svelte/transition';
	import { RUSH_LEVELS, RUSH_PRESETS, type RushLevel } from '#lib/game/presets.ts';
	import { isFrozen, isOver, startRush, tap, timeLeft, type RushState } from '#lib/game/rush.ts';
	import { MOCK_SYMBOLS } from '#lib/mock/symbols.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { browserStorage, readBest, saveBest } from '#lib/storage/best.ts';
	import Card from './Card.svelte';
	import { layoutCard, type Slot } from './layout';
	import TimeBar from './TimeBar.svelte';

	const COUNTDOWN_MS = 3000;
	/** Short on purpose: the timer keeps running during the animation. */
	const MOVE_MS = 250;
	const levelName = {
		easy: m.level_easy,
		normal: m.level_normal,
		hard: m.level_hard,
		kareniano: m.level_kareniano
	};

	const storage = browserStorage();

	let phase = $state<'pick' | 'countdown' | 'playing' | 'over'>('pick');
	let level = $state<RushLevel>('normal');
	let match = $state.raw<RushState | null>(null);
	let targetSlots = $state.raw<Slot[]>([]);
	let handSlots = $state.raw<Slot[]>([]);
	let now = $state(0);
	let countdownEnd = $state(0);
	let wrong = $state<number | null>(null);
	let found = $state<number | null>(null);
	let shake = $state(0);
	/** Changes on every point: re-keys the cards so they animate in. */
	let round = $state(0);
	let newBest = $state(false);
	let bests = $state(readAll());

	const frozen = $derived(match !== null && isFrozen(match, now));
	const moveMs = $derived(prefersReducedMotion.current ? 0 : MOVE_MS);

	function readAll(): Record<RushLevel, number | null> {
		const out = {} as Record<RushLevel, number | null>;
		for (const l of RUSH_LEVELS) out[l] = storage ? readBest(storage, 'rush', l) : null;
		return out;
	}

	function bestText(l: RushLevel): string | null {
		const best = bests[l];
		return best === null ? null : m.rush_best({ best });
	}

	function begin(chosen: RushLevel) {
		level = chosen;
		match = null;
		wrong = null;
		found = null;
		newBest = false;
		now = performance.now();
		countdownEnd = now + COUNTDOWN_MS;
		phase = 'countdown';
	}

	function play(t: number) {
		const preset = RUSH_PRESETS[level];
		match = startRush(preset, MOCK_SYMBOLS.length, t, Math.random);
		targetSlots = layoutCard(preset.symbolsPerCard);
		handSlots = layoutCard(preset.symbolsPerCard);
		phase = 'playing';
	}

	function finish() {
		phase = 'over';
		if (match && storage) {
			newBest = saveBest(storage, 'rush', level, match.score);
			bests = readAll();
		}
	}

	function onTap(symbol: number) {
		if (!match) return;
		const { state, result } = tap(match, symbol, performance.now(), Math.random);
		match = state;
		if (result === 'point') {
			found = symbol;
			wrong = null;
			// Pila: the hand moves onto the target, keeping its layout.
			targetSlots = handSlots;
			handSlots = layoutCard(state.preset.symbolsPerCard);
			round++;
		} else if (result === 'miss') {
			wrong = symbol;
			shake++;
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
</script>

{#if phase === 'pick'}
	<section class="menu">
		<h1>{m.rush_title()}</h1>
		<h2>{m.rush_pick_level()}</h2>
		<ul>
			{#each RUSH_LEVELS as l (l)}
				<li>
					<button type="button" class="level" onclick={() => begin(l)}>
						<strong>{levelName[l]()}</strong>
						<span>
							{m.rush_level_details({
								symbols: RUSH_PRESETS[l].symbolsPerCard,
								seconds: RUSH_PRESETS[l].durationMs / 1000
							})}
						</span>
						{#if bestText(l)}<span>{bestText(l)}</span>{/if}
					</button>
				</li>
			{/each}
		</ul>
		<a href={resolve('/')}>{m.back_home()}</a>
	</section>
{:else if phase === 'countdown'}
	<div class="countdown" aria-live="assertive">
		{Math.max(1, Math.ceil((countdownEnd - now) / 1000))}
	</div>
{:else if phase === 'playing' && match}
	<section class="play">
		<header>
			<div class="time">
				<TimeBar
					fraction={timeLeft(match, now) / match.preset.durationMs}
					seconds={Math.ceil(timeLeft(match, now) / 1000)}
					label={m.rush_time_left()}
				/>
			</div>
			<span class="score" aria-label={m.rush_score()}>{match.score}</span>
		</header>
		<div class="area">
			{#key round}
				<div class="holder" in:fly={{ y: '110%', duration: moveMs, opacity: 1 }}>
					<Card
						symbols={match.target}
						slots={targetSlots}
						glyphs={MOCK_SYMBOLS}
						label={m.rush_target()}
						{found}
					/>
				</div>
			{/key}
		</div>
		<div class="area" data-card="hand">
			{#key round}
				<div class="holder" in:fly={{ y: '60%', duration: moveMs }}>
					<Card
						symbols={match.hand}
						slots={handSlots}
						glyphs={MOCK_SYMBOLS}
						label={m.rush_hand()}
						{onTap}
						{frozen}
						frozenText={((match.frozenUntil - now) / 1000).toFixed(1)}
						wrong={frozen ? wrong : null}
						{shake}
					/>
				</div>
			{/key}
		</div>
	</section>
{:else if phase === 'over' && match}
	<section class="menu">
		<h1>{m.rush_over()}</h1>
		<p class="result">{m.rush_result({ score: match.score })}</p>
		{#if newBest}
			<p>{m.rush_new_best()}</p>
		{:else if bestText(level)}
			<p>{bestText(level)}</p>
		{/if}
		<div class="actions">
			<button type="button" onclick={() => begin(level)}>{m.rush_replay()}</button>
			<button type="button" onclick={() => (phase = 'pick')}>{m.rush_change_level()}</button>
			<a href={resolve('/')}>{m.back_home()}</a>
		</div>
	</section>
{/if}

<style>
	.menu {
		display: grid;
		gap: var(--space-4);
		padding: var(--space-4);
	}

	.menu ul {
		display: grid;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	button {
		padding: var(--space-4);
		border: 2px solid var(--color-accent);
		background: var(--color-surface);
		color: var(--color-text);
		font: inherit;
		cursor: pointer;
	}

	.level {
		display: grid;
		width: 100%;
		gap: var(--space-1);
		text-align: left;
	}

	.actions {
		display: grid;
		gap: var(--space-2);
	}

	a {
		color: var(--color-text);
	}

	.result {
		font-size: calc(var(--font-size-base) * 2);
		font-weight: bold;
	}

	.countdown {
		display: grid;
		place-items: center;
		height: 100dvh;
		color: var(--color-accent);
		font-size: 40vmin;
		font-weight: bold;
	}

	.play {
		display: grid;
		grid-template-rows: auto 1fr 1fr;
		gap: var(--space-4);
		height: 100dvh;
		padding: var(--space-4);
		box-sizing: border-box;
	}

	header {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	.time {
		flex: 1;
	}

	.score {
		min-width: 3ch;
		font-size: calc(var(--font-size-base) * 1.5);
		font-weight: bold;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}

	.area {
		display: grid;
		place-items: center;
		min-height: 0;
		container-type: size;
	}

	.holder {
		width: min(100cqw, 100cqh);
	}
</style>
