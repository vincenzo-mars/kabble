<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { shuffle } from '#lib/game/random.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import doodles from '#lib/assets/doodles.jpg';
	import '@fontsource-variable/nunito';
	import '@fontsource/patrick-hand';
	import '#lib/styles/tokens.css';
	import CornerBushes from '#lib/ui/CornerBushes.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import InstallHelp from '#lib/ui/InstallHelp.svelte';
	import { initInstall, install, promptInstall } from '#lib/ui/install.svelte.ts';
	import { ART_SLICES, scene } from '#lib/ui/scene.svelte.ts';
	import { initSound, menuMusic, setMuted, sound } from '#lib/ui/sound.svelte.ts';
	import { SYMBOLS } from '#lib/ui/symbols.ts';
	import Wordmark from '#lib/ui/Wordmark.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	/** Big wordmark on the home, small over every other menu, none during a match. */
	const stage = $derived(page.route.id === '/' ? 'home' : scene.playing ? 'game' : 'menu');

	// Once per page load, after the prerendered page is live: the same drawings follow every page.
	onMount(() => {
		scene.art = shuffle(SYMBOLS, Math.random);
		const stopSound = initSound();
		const stopInstall = initInstall();
		return () => {
			stopSound();
			stopInstall();
		};
	});

	let installHelp = $state(false);

	// The music plays under the menus, leaves for the match and comes back slowly after it.
	let lastStage: typeof stage | null = null;
	$effect(() => {
		menuMusic(stage !== 'game', lastStage === 'game');
		lastStage = stage;
	});

	// Prerendered HTML ships with the base locale; sync <html lang> with the locale resolved on the client.
	$effect(() => {
		document.documentElement.lang = getLocale();
	});
</script>

<div class="backdrop" aria-hidden="true" style:background-image={`url(${doodles})`}></div>

<!-- Mounted once for every page, so moving between pages animates instead of starting over. -->
<div class="app">
	<CornerBushes art={scene.art.slice(...ART_SLICES.corners)} away={stage === 'game'} />
	<div
		class={[
			'masthead',
			{
				away: stage === 'game',
				intro: stage === 'home' && scene.intro === 'center',
				rise: scene.intro === 'rise'
			}
		]}
	>
		<Wordmark
			text={m.app_title()}
			art={scene.art.slice(...ART_SLICES.wordmark)}
			compact={stage !== 'home'}
			heading={stage === 'home'}
			away={stage === 'game'}
		/>
	</div>
	{@render children()}
	<!-- The install button and the dedication under every menu; the sound switch everywhere, matches included. -->
	<footer class={['foot', { away: stage === 'game' }]}>
		{#if stage !== 'game' && install.mode !== 'none'}
			<span class="install">
				<IconButton
					icon="install"
					label={m.install()}
					bare
					onclick={() => (install.mode === 'prompt' ? promptInstall() : (installHelp = true))}
				/>
			</span>
		{/if}
		{#if stage !== 'game'}<p class="dedication">{m.dedication()}</p>{/if}
		<span class="sound">
			<IconButton
				icon={sound.muted ? 'sound-off' : 'sound-on'}
				label={m.sound()}
				pressed={!sound.muted}
				bare
				onclick={() => setMuted(!sound.muted)}
			/>
		</span>
	</footer>
</div>

<InstallHelp open={installHelp} onclose={() => (installHelp = false)} />

<style>
	/* The wordmark on top, the page under it filling the rest of the screen, the footer at the bottom. */
	.app {
		position: relative;
		display: grid;
		grid-template-rows: auto 1fr auto;
		min-height: 100dvh;
		/* The wordmark's drawings peek past the screen edges: clipped here, so the page never scrolls sideways. */
		overflow-x: clip;
	}

	.masthead {
		display: grid;
		justify-items: center;
		/* Its drawings may reach over the page below: never in the way of a tap. */
		pointer-events: none;
	}

	/*
	 * First visit: the wordmark in the middle of the screen (50% is its own height), alone, until the
	 * home asks it to rise; a known player gets it at the top at once, without the transition.
	 */
	.masthead.intro {
		translate: 0 calc(50dvh - 50%);
	}

	.masthead.rise {
		transition: translate var(--duration-intro) var(--ease-out);
	}

	/*
	 * During a match the cards need the whole screen: the wordmark leaves the flow at once, stays
	 * where it was while its drawings fly out, then hides.
	 */
	.masthead.away {
		position: absolute;
		inset: 0 0 auto;
		visibility: hidden;
		transition: visibility var(--duration-stage);
	}

	/* The install button at the bottom left, the dedication centered, the sound switch at the bottom right. */
	.foot {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		box-sizing: border-box;
		width: min(100%, var(--width-screen));
		margin: 0 auto;
		padding: 0 var(--space-4) max(var(--space-2), env(safe-area-inset-bottom));
	}

	/* During a match: out of the flow, the switch in the same corner, over the countdown too. */
	.foot.away {
		position: fixed;
		inset: auto 0 0;
		z-index: 5;
		pointer-events: none;
	}

	.foot.away .sound {
		pointer-events: auto;
	}

	/* Barely there, for whoever looks closely. */
	.dedication {
		grid-column: 2;
		margin: 0;
		color: var(--color-ink-soft);
		font-family: var(--font-hand);
		font-size: 18px;
		opacity: 0.7;
	}

	.install {
		grid-column: 1;
		justify-self: start;
	}

	.sound {
		grid-column: 3;
		justify-self: end;
	}

	/*
	 * Doodle wallpaper drifting slowly left and a little down, forever.
	 * The layer is larger than the screen by whole tiles and moves by exactly 3 tiles left
	 * and 1 down per cycle, so the loop is seamless; moving a layer (transform) is cheap for the GPU,
	 * unlike animating background-position. Multiply drops the image's white into the paper color.
	 */
	.backdrop {
		--tile: 420px; /* the 840px image shown at 2x: sharp on phone screens */
		position: fixed;
		z-index: -1;
		top: calc(var(--tile) * -1);
		left: 0;
		width: calc(100vw + var(--tile) * 3);
		height: calc(100vh + var(--tile));
		background-repeat: repeat;
		background-size: var(--tile);
		mix-blend-mode: multiply;
		opacity: 0.4;
		pointer-events: none;
		animation: drift 118s linear infinite;
		will-change: translate;
	}

	@keyframes drift {
		to {
			translate: calc(var(--tile) * -3) var(--tile);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.backdrop {
			animation: none;
		}
	}
</style>
