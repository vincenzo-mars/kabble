<script lang="ts" module>
	export type Tone = 'plain' | 'action' | 'stroll' | 'easy' | 'original' | 'kareniano';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { play } from './sound.svelte';

	interface Props {
		/** Already resolved with resolve() from $app/paths. Renders a link instead of a button. */
		href?: string;
		onclick?: () => void;
		tone?: Tone;
		/** Resting tilt in degrees, so a column of sheets does not look machine-cut. */
		tilt?: number;
		/** Not available yet: the sheet is crossed out and taped over with this text. */
		soon?: string;
		/**
		 * Paints the sheet with a drawing, zoomed in like a watercolor wash, under a white label.
		 * An empty string paints it already, with the image still to come (picked in the browser).
		 */
		art?: string;
		children: Snippet;
	}

	let { href, onclick, tone = 'plain', tilt = 0, soon, art, children }: Props = $props();

	const painted = $derived(art !== undefined);
	const wash = $derived(art ? `url(${art})` : 'none');

	const fill = {
		plain: 'var(--color-card)',
		action: 'var(--color-action)',
		stroll: 'var(--color-level-stroll)',
		easy: 'var(--color-level-easy)',
		original: 'var(--color-level-original)',
		kareniano: 'var(--color-level-kareniano)'
	};
</script>

{#if soon}
	<div
		class={['sheet', tone, 'soon', { painted }]}
		aria-disabled="true"
		style:--fill={fill[tone]}
		style:--tilt={`${tilt}deg`}
		style:--wash={wash}
	>
		<s class="crossed">{@render children()}</s>
		<span class="stamp">{soon}</span>
	</div>
{:else if href}
	<!-- eslint-disable svelte/no-navigation-without-resolve -- callers pass a resolve() result -->
	<a
		class={['sheet', tone, { painted }]}
		{href}
		onclick={() => play('click')}
		style:--fill={fill[tone]}
		style:--tilt={`${tilt}deg`}
		style:--wash={wash}
	>
		{@render children()}
	</a>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{:else}
	<button
		type="button"
		class={['sheet', tone, { painted }]}
		onclick={() => {
			play('click');
			onclick?.();
		}}
		style:--fill={fill[tone]}
		style:--tilt={`${tilt}deg`}
		style:--wash={wash}
	>
		{@render children()}
	</button>
{/if}

<style>
	.sheet {
		/* Holds what sticks out of it (the record trophy, the coming soon stamp). */
		position: relative;
		display: grid;
		align-content: center;
		gap: var(--space-1);
		box-sizing: border-box;
		width: 100%;
		min-height: calc(var(--touch-min) + var(--space-2));
		padding: var(--space-3) var(--space-4);
		border: 0;
		border-radius: var(--radius-2);
		background: var(--texture-grain), var(--fill);
		box-shadow: var(--shadow-rest);
		color: var(--color-ink);
		font: inherit;
		font-weight: 600;
		text-align: center;
		text-decoration: none;
		cursor: pointer;
		user-select: none;
		rotate: var(--tilt);
		transition:
			translate var(--duration-press) var(--ease-out),
			box-shadow var(--duration-press) var(--ease-out),
			rotate var(--duration-pop) var(--ease-spring);
	}

	/* Hovered with a mouse: the sheet lifts a little off the table. */
	@media (hover: hover) {
		.sheet:where(:not(.soon)):hover {
			translate: 0 -3px;
			box-shadow: var(--shadow-lift);
		}
	}

	/* Pressed: the sheet is pushed flat against the table. */
	.sheet:active {
		translate: 0 2px;
		box-shadow: var(--shadow-pressed);
		rotate: 0deg;
	}

	/*
	 * Painted: a drawing zoomed in a little, over the tone's
	 * pastel (seen where the drawing is transparent). The scrim keeps the white label readable
	 * whatever the colors underneath.
	 */
	.painted {
		background:
			var(--texture-grain),
			linear-gradient(var(--color-scrim), var(--color-scrim)),
			var(--wash) center / 140% auto no-repeat,
			var(--fill);
		color: var(--color-ink-inverse);
		text-shadow: 0 1px 2px var(--color-ink);
	}

	/* Coming soon: flat, faded, crossed out by hand and taped over. */
	.soon {
		cursor: default;
		box-shadow: var(--shadow-pressed);
	}

	.soon:active {
		translate: none;
		rotate: var(--tilt);
	}

	.crossed {
		--strike: var(--color-ink-soft);
		justify-self: center;
		color: var(--strike);
		text-decoration: none;
		background: linear-gradient(var(--strike), var(--strike)) no-repeat 0 55% / 100% 2px;
	}

	/*
	 * Painted but not available yet: the wash in black and white, on its own layer so the
	 * grayscale filter leaves the stamp in color.
	 */
	.soon.painted {
		background: var(--color-card);
	}

	.soon.painted::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background:
			var(--texture-grain),
			linear-gradient(var(--color-scrim), var(--color-scrim)),
			var(--wash) center / 140% auto no-repeat,
			var(--fill);
		filter: grayscale(1);
	}

	.soon.painted .crossed {
		--strike: var(--color-ink-inverse);
		position: relative;
	}

	/* A painted tape: the same drawing in color, under a scrim, with white text. */
	.stamp {
		position: absolute;
		top: 50%;
		right: var(--space-3);
		padding: var(--space-1) var(--space-3);
		border-radius: var(--radius-2);
		background:
			var(--texture-grain),
			linear-gradient(var(--color-scrim), var(--color-scrim)),
			var(--wash) center / 300% auto no-repeat,
			var(--color-warning);
		box-shadow: var(--shadow-rest);
		color: var(--color-ink-inverse);
		text-shadow: 0 1px 2px var(--color-ink);
		font-family: var(--font-hand);
		font-size: 18px;
		font-weight: 400;
		translate: 0 -50%;
		rotate: -6deg;
	}

	@media (prefers-reduced-motion: reduce) {
		.sheet {
			transition: none;
		}
	}
</style>
