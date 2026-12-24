<script lang="ts">
	import type { SymbolArt } from './symbols';

	interface Props {
		text: string;
		/** Drawings scattered behind the letters, one per spot; empty until the page picks them in the browser. */
		art: readonly SymbolArt[];
		/** Small, over the inner menus; the change is animated, drawings included (sized in em). */
		compact?: boolean;
		/** The page's level-1 heading (the home); elsewhere the page has its own. */
		heading?: boolean;
		/** While a match is on: the drawings fly up and out of the screen, the letters fade. */
		away?: boolean;
	}

	let { text, art, compact = false, heading = false, away = false }: Props = $props();

	/**
	 * Where the drawings land behind the letters (% of the wordmark box): close around the letters,
	 * so the low ones stay clear of the buttons under the title.
	 */
	const SPOTS = [
		{ x: 14, y: 32 },
		{ x: 31, y: 72 },
		{ x: 50, y: 20 },
		{ x: 69, y: 74 },
		{ x: 86, y: 34 }
	];
	/** Fixed letter tilts: random ones would differ between the prerendered page and the browser. */
	const TILTS = [-4, 3, -2, 5, -3, 2, -5];

	const letters = $derived(
		Array.from(text).map((char, i) => ({ char, tilt: TILTS[i % TILTS.length] }))
	);

	interface Drawing {
		src: string;
		x: number;
		y: number;
		/** Size in em of the wordmark. */
		size: number;
		rotate: number;
		/** Where it flies when away, in em: up, and sideways away from the middle. */
		outX: number;
	}

	// Random sizes are safe here: art only arrives in the browser, after the prerendered page.
	const drawings: Drawing[] = $derived(
		SPOTS.slice(0, art.length).map((spot, i) => ({
			src: art[i].src,
			...spot,
			size: 1.05 + Math.random() * 0.35,
			rotate: (Math.random() * 2 - 1) * 25,
			outX: ((spot.x - 50) / 50) * 4
		}))
	);
</script>

<div
	class={['wordmark', { compact, away }]}
	role={heading ? 'heading' : undefined}
	aria-level={heading ? 1 : undefined}
>
	<span class="visually-hidden">{text}</span>
	<span class="drawings" aria-hidden="true">
		{#each drawings as { src, x, y, size, rotate, outX }, i (src)}
			<img
				{src}
				alt=""
				style:left={`${x}%`}
				style:top={`${y}%`}
				style:--size={`${size}em`}
				style:--rotate={`${rotate}deg`}
				style:--out-x={`${outX}em`}
				style:--i={i}
			/>
		{/each}
	</span>
	<span class="letters" aria-hidden="true">
		{#each letters as { char, tilt }, i (i)}<span
				class="letter"
				style:--tilt={`${tilt}deg`}
				style:--i={i}
			>
				{char}
			</span>{/each}
	</span>
</div>

<style>
	/* Big and alone, like a search engine's home: the name is the page. */
	.wordmark {
		position: relative;
		margin-top: calc(var(--space-8) + env(safe-area-inset-top));
		padding: 0.65em 0.25em;
		font-family: var(--font-hand);
		font-size: var(--font-size-wordmark);
		line-height: 1;
		/* One line, even wider than the content column. */
		white-space: nowrap;
		transition:
			font-size var(--duration-stage) var(--ease-out),
			margin-top var(--duration-stage) var(--ease-out);
	}

	/* Over the inner menus: smaller and higher, still with its drawings. */
	.compact {
		margin-top: calc(var(--space-4) + env(safe-area-inset-top));
		font-size: var(--font-size-wordmark-compact);
	}

	.drawings img {
		position: absolute;
		width: var(--size);
		height: var(--size);
		object-fit: contain;
		translate: -50% -50%;
		rotate: var(--rotate);
		/* Same die-cut sticker edge as the symbols on the cards. */
		filter: drop-shadow(0.02em 0 0 var(--color-sticker))
			drop-shadow(-0.02em 0 0 var(--color-sticker)) drop-shadow(0 0.02em 0 var(--color-sticker))
			drop-shadow(0 -0.02em 0 var(--color-sticker))
			drop-shadow(0 0.02em 0.03em rgb(43 42 51 / 0.25));
		transition: translate var(--duration-stage) var(--ease-out);
		animation: drop var(--duration-pop) var(--ease-spring) both;
		animation-delay: calc(var(--i) * 90ms);
	}

	.away .drawings img {
		translate: calc(-50% + var(--out-x)) calc(-50% - 4em);
	}

	/* Letters cut out of paper: a white edge keeps them readable over the drawings. */
	.letters {
		position: relative;
		display: inline-block;
		filter: drop-shadow(0.03em 0 0 var(--color-sticker))
			drop-shadow(-0.03em 0 0 var(--color-sticker)) drop-shadow(0 0.03em 0 var(--color-sticker))
			drop-shadow(0 -0.03em 0 var(--color-sticker));
		transition: opacity var(--duration-stage) var(--ease-out);
	}

	.away .letters {
		opacity: 0;
	}

	.letter {
		display: inline-block;
		rotate: var(--tilt);
		animation: appear 650ms var(--ease-spring) both;
		/* After the drawings have landed, one letter at a time. */
		animation-delay: calc(450ms + var(--i) * 140ms);
	}

	@keyframes drop {
		from {
			opacity: 0;
			scale: 0.6;
			rotate: calc(var(--rotate) - 20deg);
		}
	}

	@keyframes appear {
		from {
			opacity: 0;
			translate: 0 0.3em;
			scale: 0.7;
			rotate: calc(var(--tilt) - 12deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.wordmark,
		.drawings img,
		.letters {
			transition: none;
		}

		.drawings img,
		.letter {
			animation: none;
		}
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
