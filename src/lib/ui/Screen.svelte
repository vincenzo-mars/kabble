<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ART_SLICES, scene } from './scene.svelte';

	interface Props {
		/**
		 * Shown on a painted, taped label, the page's h1; the content then sits on a large card.
		 * The home has neither: its heading is the wordmark.
		 */
		title?: string;
		/** Main content, centered on the screen together with the title. */
		children?: Snippet;
		/** One IconButton (back): beside the title, just above the card; top right without a title. */
		corner?: Snippet;
	}

	let { title, children, corner }: Props = $props();

	const wash = (slice: readonly [number, number]) => {
		const src = scene.art[slice[0]]?.src;
		return src ? `url(${src})` : 'none';
	};
</script>

<main class="screen">
	{#if corner && !title}<div class="corner">{@render corner()}</div>{/if}
	<div class="content">
		{#if title}
			<header>
				<h1 class="label" style:--wash={wash(ART_SLICES.title)}>{title}</h1>
				{#if corner}<div class="beside">{@render corner()}</div>{/if}
			</header>
		{/if}
		<div class={['body', { card: title }]} style:--wash={title ? wash(ART_SLICES.card) : undefined}>
			{@render children?.()}
		</div>
	</div>
</main>

<style>
	/* Between the layout's wordmark and footer, filling the rest of the screen. */
	.screen {
		display: grid;
		/* minmax(0, ...): content wider than the column overflows instead of widening it. */
		grid-template-columns: minmax(0, 1fr);
		width: min(100%, var(--width-screen));
		margin: 0 auto;
		padding: var(--space-4);
		box-sizing: border-box;
		text-align: center;
	}

	/* A new page slides in under the wordmark, which stays put. */
	header,
	.content {
		animation: enter var(--duration-pop) var(--ease-out) both;
	}

	/* The title label overlaps the top edge of the card, as if taped onto it. */
	header {
		position: relative;
		z-index: 1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		margin-bottom: calc(var(--space-8) * -1);
	}

	/* A painted label: white text over a scrim, like the painted buttons. */
	.label {
		position: relative;
		margin: var(--space-3) 0 0;
		padding: var(--space-3) var(--space-6);
		border-radius: var(--radius-1);
		background:
			var(--texture-grain),
			linear-gradient(var(--color-scrim), var(--color-scrim)),
			var(--wash) center / 140% auto no-repeat,
			var(--color-card);
		box-shadow: var(--shadow-rest);
		color: var(--color-ink-inverse);
		text-shadow: 0 1px 2px var(--color-ink);
		font-size: var(--font-size-title);
		rotate: -2deg;
	}

	/* Right end of the title row, its bottom a little above the card's top edge. */
	.beside {
		position: absolute;
		right: var(--space-2);
		bottom: calc(var(--space-8) - var(--space-4) + var(--space-2));
	}

	/* Top right of the column, placed on the whole page (above the wordmark), not under it. */
	.corner {
		position: absolute;
		top: max(var(--space-4), env(safe-area-inset-top));
		right: max(var(--space-4), calc((100% - var(--width-screen)) / 2 + var(--space-4)));
	}

	.content {
		display: grid;
		align-content: center;
		gap: var(--space-4);
		/* Optical center: a little above the middle, as the title weighs on top; less on short screens. */
		padding-bottom: min(var(--space-8), 2dvh);
	}

	.body {
		display: grid;
		gap: var(--space-4);
	}

	/* Inner pages: one large sheet holding everything, a drawing showing faintly through it. */
	.card {
		/* Room on top for the part of the title label over the card. */
		padding: var(--space-8) var(--space-4) var(--space-4);
		border-radius: var(--radius-2);
		background:
			var(--texture-grain),
			linear-gradient(var(--color-veil), var(--color-veil)),
			var(--wash) center / cover no-repeat,
			var(--color-card);
		box-shadow: var(--shadow-rest);
		rotate: 0.5deg;
	}

	@keyframes enter {
		from {
			opacity: 0;
			translate: 0 var(--space-3);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		header,
		.content {
			animation: none;
		}
	}
</style>
