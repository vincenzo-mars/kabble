<script lang="ts">
	import type { SymbolArt } from './symbols';

	interface Props {
		/** One drawing per spot; empty until the page picks them in the browser. */
		art: readonly SymbolArt[];
		/** Pushed out of the screen, each toward its own corner, while a match is on; back afterwards. */
		away?: boolean;
	}

	let { art, away = false }: Props = $props();

	type Side = 'left' | 'right';
	type End = 'top' | 'bottom';

	/** Only two sizes, in em of the bush size: small drawings in a corner read as noise. */
	const LARGE = 1.05;
	const MEDIUM = 0.85;

	/**
	 * Drawings partly past the screen edge like bushes at the border of a garden: a large one in each
	 * corner, a medium one beside it, and at the bottom a third medium one along the other edge.
	 * Offsets in em: negative ones push past the edge.
	 */
	const SPOTS: { side: Side; end: End; across: number; along: number; size: number }[] = [
		{ side: 'left', end: 'top', across: -0.3, along: -0.3, size: LARGE },
		{ side: 'left', end: 'top', across: 0.6, along: -0.45, size: MEDIUM },
		{ side: 'right', end: 'top', across: -0.35, along: -0.25, size: LARGE },
		{ side: 'right', end: 'top', across: -0.45, along: 0.6, size: MEDIUM },
		{ side: 'left', end: 'bottom', across: -0.25, along: -0.3, size: LARGE },
		{ side: 'left', end: 'bottom', across: -0.4, along: 0.7, size: MEDIUM },
		{ side: 'left', end: 'bottom', across: 0.65, along: -0.45, size: MEDIUM },
		{ side: 'right', end: 'bottom', across: -0.3, along: -0.35, size: LARGE },
		{ side: 'right', end: 'bottom', across: 0.65, along: -0.45, size: MEDIUM },
		{ side: 'right', end: 'bottom', across: -0.4, along: 0.7, size: MEDIUM }
	];

	// Random tilts are safe here: art only arrives in the browser, after the prerendered page.
	const bushes = $derived(
		SPOTS.slice(0, art.length).map((spot, i) => ({
			...spot,
			src: art[i].src,
			rotate: (Math.random() * 2 - 1) * 30
		}))
	);
</script>

<div class={['bushes', { away }]} aria-hidden="true">
	{#each bushes as { src, side, end, across, along, size, rotate }, i (src)}
		<img
			{src}
			alt=""
			class={[side, end]}
			style:--across={`${across}em`}
			style:--along={`${along}em`}
			style:--size={`${size}em`}
			style:--rotate={`${rotate}deg`}
			style:--i={i}
		/>
	{/each}
</div>

<style>
	/* Under the page content (painted before it) and clipped to the screen. */
	.bushes {
		position: fixed;
		inset: 0;
		overflow: hidden;
		font-size: clamp(88px, 26vw, 170px);
		pointer-events: none;
		/* Hidden only once the drawings are out of sight. */
		transition: visibility var(--duration-stage);
	}

	.away {
		visibility: hidden;
	}

	img {
		position: absolute;
		width: var(--size);
		height: var(--size);
		object-fit: contain;
		rotate: var(--rotate);
		/* Same die-cut sticker edge as the drawings behind the title. */
		filter: drop-shadow(0.02em 0 0 var(--color-sticker))
			drop-shadow(-0.02em 0 0 var(--color-sticker)) drop-shadow(0 0.02em 0 var(--color-sticker))
			drop-shadow(0 -0.02em 0 var(--color-sticker))
			drop-shadow(0 0.02em 0.03em rgb(43 42 51 / 0.25));
		transition: translate var(--duration-stage) var(--ease-out);
		animation: sprout 600ms var(--ease-spring) both;
		/* Shortly after the title starts spelling itself out. */
		animation-delay: calc(700ms + var(--i) * 110ms);
	}

	.left {
		--out-x: -1.6em;
		left: var(--across);
	}
	.right {
		--out-x: 1.6em;
		right: var(--across);
	}
	.top {
		--out-y: -1.6em;
		top: var(--along);
	}
	.bottom {
		--out-y: 1.6em;
		bottom: var(--along);
	}

	/* Away: out past the two edges of its corner. */
	.away img {
		translate: var(--out-x) var(--out-y);
	}

	/* Each bush grows out of its own corner. */
	.left.top {
		transform-origin: left top;
	}
	.right.top {
		transform-origin: right top;
	}
	.left.bottom {
		transform-origin: left bottom;
	}
	.right.bottom {
		transform-origin: right bottom;
	}

	@keyframes sprout {
		from {
			opacity: 0;
			scale: 0.2;
			rotate: calc(var(--rotate) - 25deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.bushes,
		img {
			transition: none;
		}

		img {
			animation: none;
		}
	}
</style>
