<script lang="ts">
	/** The score sits in a mint paper flower: eight round petals around a disc. */
	const PETALS = Array.from({ length: 8 }, (_, i) => {
		const angle = (i / 8) * 2 * Math.PI;
		return [28 + 17 * Math.cos(angle), 28 + 17 * Math.sin(angle)];
	});

	interface Props {
		value: number;
		label: string;
	}

	let { value, label }: Props = $props();
</script>

<span class="score" aria-label={label}>
	<svg viewBox="0 0 56 56" aria-hidden="true">
		{#each PETALS as [cx, cy], i (i)}<circle {cx} {cy} r="9.5" />{/each}
		<circle cx="28" cy="28" r="19" />
	</svg>
	<!-- Keyed: the number pops on every point. -->
	{#key value}<span class="score-value">{value}</span>{/key}
</span>

<style>
	/* A mint paper flower sticker with the score on it. */
	.score {
		display: grid;
		place-items: center;
		width: 56px;
		height: 56px;
		font-family: var(--font-hand);
		font-size: 26px;
		font-variant-numeric: tabular-nums;
		line-height: 1;
		rotate: 8deg;
	}

	.score svg,
	.score-value {
		grid-area: 1 / 1;
	}

	.score svg {
		width: 100%;
		height: 100%;
		overflow: visible;
		fill: var(--color-success);
		/* Die-cut white edge and a soft shadow, like the drawings. */
		filter: drop-shadow(1.5px 0 0 var(--color-sticker)) drop-shadow(-1.5px 0 0 var(--color-sticker))
			drop-shadow(0 1.5px 0 var(--color-sticker)) drop-shadow(0 -1.5px 0 var(--color-sticker))
			drop-shadow(0 2px 3px rgb(43 42 51 / 0.25));
	}

	.score-value {
		/* Positioned: above the flower, whose shadow filter paints it on its own layer. */
		position: relative;
		display: block;
		animation: pop var(--duration-pop) var(--ease-spring);
	}

	@keyframes pop {
		from {
			scale: 1.6;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.score-value {
			animation: none;
		}
	}
</style>
