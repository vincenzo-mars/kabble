<script lang="ts">
	import { play } from './sound.svelte';

	interface Props {
		/** Already resolved with resolve() from $app/paths. Renders a link instead of a button. */
		href?: string;
		onclick?: () => void;
		icon: 'back' | 'settings' | 'close' | 'sound-on' | 'sound-off' | 'install';
		/** Accessible name: the icon has no text. */
		label: string;
		/** A toggle (button only): on or off, announced to screen readers. */
		pressed?: boolean;
		/** Just the drawn icon, without the paper disc. */
		bare?: boolean;
		/** A smaller disc, for secondary controls like back. */
		small?: boolean;
	}

	let { href, onclick, icon, label, pressed, bare = false, small = false }: Props = $props();
</script>

{#snippet drawing()}
	<svg viewBox="0 0 24 24" aria-hidden="true">
		{#if icon === 'back'}
			<path d="M10 5 3.5 12 10 19" />
			<path d="M4 12h16.5" />
		{:else if icon === 'close'}
			<path d="M6 6l12 12M18 6 6 18" />
		{:else if icon === 'install'}
			<!-- An arrow down into a tray: get the app. -->
			<path d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5" />
			<path d="M4.5 15v3.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V15" />
		{:else if icon === 'sound-on' || icon === 'sound-off'}
			<path d="M3.5 9.5h3.5l5-4v13l-5-4H3.5z" />
			{#if icon === 'sound-on'}
				<path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />
			{:else}
				<path d="M15.5 9.5l5 5M20.5 9.5l-5 5" />
			{/if}
		{:else}
			<circle cx="12" cy="12" r="3" />
			<circle cx="12" cy="12" r="6.5" />
			<path
				d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"
			/>
		{/if}
	</svg>
{/snippet}

{#if href}
	<!-- eslint-disable svelte/no-navigation-without-resolve -- callers pass a resolve() result -->
	<a
		class={['icon-button', { bare, small }]}
		{href}
		aria-label={label}
		onclick={() => play('click')}
	>
		{@render drawing()}
	</a>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{:else}
	<button
		type="button"
		class={['icon-button', { bare, small }]}
		aria-label={label}
		aria-pressed={pressed}
		onclick={() => {
			play('click');
			onclick?.();
		}}
	>
		{@render drawing()}
	</button>
{/if}

<style>
	/* A paper disc with a pen-drawn icon. */
	.icon-button {
		display: grid;
		place-items: center;
		width: var(--touch-min);
		height: var(--touch-min);
		border-radius: 50%;
		background: var(--texture-grain), var(--color-card);
		border: 0;
		padding: 0;
		box-shadow: var(--shadow-rest);
		color: var(--color-ink);
		cursor: pointer;
		rotate: 3deg;
		transition:
			translate var(--duration-press) var(--ease-out),
			box-shadow var(--duration-press) var(--ease-out);
	}

	.icon-button:active {
		translate: 0 2px;
		box-shadow: var(--shadow-pressed);
	}

	.small {
		width: var(--touch-small);
		height: var(--touch-small);
	}

	.small svg {
		width: 20px;
		height: 20px;
	}

	/* Bare: the ink icon alone, with a white cut-out edge to stay readable over the drawings. */
	.bare {
		background: none;
		box-shadow: none;
		rotate: 0deg;
		filter: drop-shadow(1.5px 0 0 var(--color-sticker)) drop-shadow(-1.5px 0 0 var(--color-sticker))
			drop-shadow(0 1.5px 0 var(--color-sticker)) drop-shadow(0 -1.5px 0 var(--color-sticker));
	}

	.bare:active {
		box-shadow: none;
	}

	svg {
		width: 24px;
		height: 24px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	@media (prefers-reduced-motion: reduce) {
		.icon-button {
			transition: none;
		}
	}
</style>
