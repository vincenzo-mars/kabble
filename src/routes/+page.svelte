<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { resolve } from '$app/paths';
	import { VERSUS_END } from '#lib/game/presets.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { browserStorage } from '#lib/storage/best.ts';
	import { cleanName, NAME_MAX, readName, saveName } from '#lib/storage/name.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import PaperButton from '#lib/ui/PaperButton.svelte';
	import { ART_SLICES, scene } from '#lib/ui/scene.svelte.ts';
	import Screen from '#lib/ui/Screen.svelte';
	import { play } from '#lib/ui/sound.svelte.ts';

	// The wordmark and the corners live in the layout; the menu takes the next drawings in line.
	const paint = (index: number) => scene.art[index]?.src ?? '';
	const wash = (index: number) => {
		const src = scene.art[index]?.src;
		return src ? `url(${src})` : 'none';
	};

	/** First visit: the letters land in the middle of the screen (Wordmark.svelte: about 1.9 s from load). */
	const INTRO_HOLD_MS = 1700;
	/** Then the wordmark rises, as long as --duration-intro, and the question comes in under it. */
	const RISE_MS = 1000;

	/** Undefined until the browser reads it: the prerendered page knows nothing about the player. */
	let name = $state<string | null | undefined>(undefined);
	let editing = $state(false);
	let draft = $state('');
	/** First visit (no name yet), or the player tapped the greeting to change it. */
	const asking = $derived(name === null || editing);

	onMount(() => {
		const storage = browserStorage();
		name = storage ? readName(storage) : null;
		// A known player gets the menu at once, the wordmark straight at the top.
		if (name !== null || prefersReducedMotion.current || scene.intro === 'off') {
			scene.intro = 'off';
			return;
		}
		const rise = setTimeout(() => (scene.intro = 'rise'), INTRO_HOLD_MS);
		const ask = setTimeout(() => (scene.intro = 'off'), INTRO_HOLD_MS + RISE_MS);
		return () => {
			clearTimeout(rise);
			clearTimeout(ask);
		};
	});

	function edit() {
		play('click');
		draft = name ?? '';
		editing = true;
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		const clean = cleanName(draft);
		if (clean === null) return;
		const storage = browserStorage();
		// Without storage the name lasts until the page is closed.
		if (storage) saveName(storage, clean);
		name = clean;
		editing = false;
	}
</script>

{#snippet cancel()}
	<IconButton icon="close" small label={m.back_home()} onclick={() => (editing = false)} />
{/snippet}

<!-- Nothing until the browser has read the name (neither the menu nor the question flashes in), nor during the intro. -->
{#if name === undefined || scene.intro !== 'off'}
	<Screen />
{:else if asking}
	<Screen title={m.name_question()} corner={name ? cancel : undefined}>
		<form class="name" onsubmit={submit}>
			<input
				bind:value={draft}
				maxlength={NAME_MAX}
				placeholder={m.name_placeholder()}
				aria-label={m.name_question()}
				autocomplete="nickname"
				enterkeyhint="done"
			/>
			<!-- Enter in the field clicks it too (implicit submission), sound included. -->
			<button
				type="submit"
				class="save"
				aria-label={m.name_save()}
				disabled={!cleanName(draft)}
				onclick={() => play('click')}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 7" /></svg>
			</button>
		</form>
	</Screen>
{:else if name}
	<Screen>
		<button type="button" class="greeting" onclick={edit}>
			{m.greeting({ name })}<span class="visually-hidden"> {m.name_change()}</span>
		</button>
		<nav>
			<!-- Solo: one sheet with its two modes side by side, labelled like the inner pages. -->
			<section class="group" aria-labelledby="solo" style:--wash={wash(ART_SLICES.card[0])}>
				<h2 id="solo" class="group-label" style:--wash={wash(ART_SLICES.buttons[0])}>
					{m.menu_solo()}
				</h2>
				<ul class="pair">
					<!-- Pathname form (no leading slash) keeps the trailing slash required by trailingSlash: 'always'. -->
					<li>
						<PaperButton
							tone="action"
							tilt={-1.5}
							art={paint(ART_SLICES.modes[0])}
							href={resolve('play/rush/')}
						>
							<strong class="mode">{m.menu_rush()}</strong>
							<span class="hint">{m.menu_rush_hint()}</span>
						</PaperButton>
					</li>
					<li>
						<PaperButton
							tone="action"
							tilt={1.5}
							art={paint(ART_SLICES.modes[0] + 1)}
							href={resolve('play/infinita/')}
						>
							<strong class="mode">{m.menu_infinita()}</strong>
							<span class="hint">{m.menu_infinita_hint()}</span>
						</PaperButton>
					</li>
				</ul>
			</section>
			<!-- Versus: the same sheet, for two players on one phone. -->
			<section class="group" aria-labelledby="versus" style:--wash={wash(ART_SLICES.versus[0])}>
				<h2 id="versus" class="group-label" style:--wash={wash(ART_SLICES.buttons[0] + 1)}>
					{m.menu_play_local()}
				</h2>
				<ul class="pair">
					<li>
						<PaperButton
							tone="action"
							tilt={1.5}
							art={paint(ART_SLICES.levels[0])}
							href={resolve('versus/race/')}
						>
							<strong class="mode">{m.menu_race()}</strong>
							<span class="hint">
								{m.menu_race_hint({ points: VERSUS_END.race.points })}
							</span>
						</PaperButton>
					</li>
					<li>
						<PaperButton
							tone="action"
							tilt={-1.5}
							art={paint(ART_SLICES.levels[0] + 1)}
							href={resolve('versus/timed/')}
						>
							<strong class="mode">{m.menu_timed()}</strong>
							<span class="hint">
								{m.menu_timed_hint({ seconds: VERSUS_END.timed.durationMs / 1000 })}
							</span>
						</PaperButton>
					</li>
				</ul>
			</section>
			<ul class="others">
				<li>
					<PaperButton tilt={-0.5} art={paint(ART_SLICES.buttons[0] + 2)} soon={m.coming_soon()}>
						{m.menu_leaderboard()}
					</PaperButton>
				</li>
			</ul>
		</nav>
	</Screen>
{/if}

<style>
	/* The field on a strip of cardstock, a mint strip with the check under it, as wide. */
	.name {
		display: grid;
		gap: var(--space-3);
	}

	input {
		box-sizing: border-box;
		width: 100%;
		min-height: var(--touch-min);
		padding: var(--space-2) var(--space-4);
		border: 0;
		border-radius: var(--radius-1);
		background: var(--texture-grain), var(--color-card);
		box-shadow: inset 0 0 0 1px var(--color-ink-faint);
		color: var(--color-ink);
		font-family: var(--font-hand);
		font-size: 28px;
		text-align: center;
	}

	input::placeholder {
		color: var(--color-ink-soft);
	}

	.save {
		display: grid;
		place-items: center;
		min-height: var(--touch-min);
		padding: 0;
		border: 0;
		border-radius: var(--radius-1);
		background: var(--texture-grain), var(--color-success);
		box-shadow: var(--shadow-rest);
		color: var(--color-ink);
		cursor: pointer;
		transition:
			translate var(--duration-press) var(--ease-out),
			box-shadow var(--duration-press) var(--ease-out);
	}

	.save:active {
		translate: 0 2px;
		box-shadow: var(--shadow-pressed);
	}

	/* Not ready yet (an empty field): flat and faded, like the coming soon sheets. */
	.save:disabled {
		opacity: 0.5;
		translate: none;
		box-shadow: var(--shadow-pressed);
		cursor: default;
	}

	.save svg {
		width: 28px;
		height: 28px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	@media (prefers-reduced-motion: reduce) {
		.save {
			transition: none;
		}
	}

	/* "Hey name," handwritten just above the menu, small. */
	.greeting {
		justify-self: center;
		margin: 0 0 calc(var(--space-2) * -1);
		padding: 0;
		border: 0;
		background: none;
		color: var(--color-ink);
		font-family: var(--font-hand);
		font-size: 22px;
		line-height: 1.2;
		cursor: pointer;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	nav {
		display: grid;
		gap: var(--space-4);
	}

	ul {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* The Solo label overlaps the top edge of its sheet, like the inner pages' titles. */
	.group {
		display: grid;
		justify-items: center;
	}

	.group-label {
		position: relative;
		z-index: 1;
		margin: 0 0 calc(var(--space-6) * -1);
		padding: var(--space-2) var(--space-6);
		border-radius: var(--radius-1);
		background:
			var(--texture-grain),
			linear-gradient(var(--color-scrim), var(--color-scrim)),
			var(--wash) center / 140% auto no-repeat,
			var(--color-card);
		box-shadow: var(--shadow-rest);
		color: var(--color-ink-inverse);
		text-shadow: 0 1px 2px var(--color-ink);
		font-size: 32px;
		rotate: -2deg;
	}

	/* One sheet, a drawing showing faintly through it, holding Rush and Infinita half and half. */
	.pair {
		box-sizing: border-box;
		width: 100%;
		grid-template-columns: 1fr 1fr;
		padding: var(--space-8) var(--space-3) var(--space-3);
		border-radius: var(--radius-2);
		background:
			var(--texture-grain),
			linear-gradient(var(--color-veil), var(--color-veil)),
			var(--wash) center / cover no-repeat,
			var(--color-card);
		box-shadow: var(--shadow-rest);
		rotate: 0.5deg;
	}

	/* Both halves as tall as the taller one. */
	.pair li {
		display: grid;
	}

	.mode {
		font-family: var(--font-hand);
		font-size: 28px;
		font-weight: 400;
		line-height: 1;
	}

	.hint {
		font-size: 14px;
		font-weight: 400;
		line-height: 1.25;
	}

	/* Short screens (small phones in Safari): the menu fits without the hints, the names stay. */
	@media (max-height: 760px) {
		.hint {
			display: none;
		}
	}
</style>
