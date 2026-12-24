<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import { COUNTDOWN_CARDS, discard } from './motion';

	const DISCARD_MS = 450;

	interface Props {
		/** The number on top of the pile: 3, 2, 1. */
		value: number;
	}

	let { value }: Props = $props();
</script>

<!--
	A pile of three plain cards, like the ones dealt right after: each second the top one is thrown
	away. Sized by --deck-size, which the match sets to its cards' size.
-->
<div class="deck" aria-hidden="true">
	{#each COUNTDOWN_CARDS.filter((n) => n <= value) as n (n)}
		<span
			class="count-card"
			style:z-index={n}
			style:--depth={value - n}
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

<style>
	.deck {
		display: grid;
		width: var(--deck-size, min(80vw, 60vh));
		aspect-ratio: 1;
		container-type: inline-size;
	}

	/* The same cardstock as the playing cards (Card.svelte), the number in ink. */
	.count-card {
		grid-area: 1 / 1;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background:
			radial-gradient(circle at 35% 30%, rgb(255 255 255 / 0.6), transparent 60%),
			var(--texture-grain), var(--color-card);
		box-shadow:
			var(--shadow-lift),
			inset 0 0 0 1px var(--color-ink-faint);
		color: var(--color-ink);
		font-family: var(--font-hand);
		font-size: 60cqi;
		line-height: 1;
		/* Cards lower in the pile sit a little lower and askew. */
		translate: 0 calc(var(--depth) * 10px);
		rotate: calc(var(--depth) * 4deg - 2deg);
		transition:
			translate var(--duration-pop) var(--ease-spring),
			rotate var(--duration-pop) var(--ease-spring);
	}

	@media (prefers-reduced-motion: reduce) {
		.count-card {
			transition: none;
		}
	}
</style>
