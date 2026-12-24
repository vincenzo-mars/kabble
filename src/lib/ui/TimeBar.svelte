<script lang="ts">
	interface Props {
		/** Time left as a fraction of the total, 0..1. */
		fraction: number;
		seconds: number;
		label: string;
		/** Seconds left at which the stopwatch turns yellow, then red. */
		warnAt?: number;
		lowAt?: number;
		/** Watercolor drawing the strip is painted with; empty until the browser picks it. */
		art?: string;
		/** Just the stopwatch with the seconds, without the strip. */
		bare?: boolean;
	}

	let {
		fraction,
		seconds,
		label,
		warnAt = 10,
		lowAt = 5,
		art = '',
		bare = false
	}: Props = $props();

	const tone = $derived(seconds <= lowAt ? 'low' : seconds <= warnAt ? 'warn' : 'ok');
	const wash = $derived(art ? `url(${art})` : 'none');
</script>

<div class={['bar', tone, { bare }]} role="timer" aria-label={label}>
	{#if !bare}
		<div class="track">
			<div class="strip" style:--left={`${fraction * 100}%`} style:--wash={wash}></div>
		</div>
	{/if}
	<span class="clock">
		<svg viewBox="0 0 48 52" aria-hidden="true">
			<rect x="19" y="1" width="10" height="7" rx="2" />
			<rect x="37" y="9" width="6" height="8" rx="2" transform="rotate(45 40 13)" />
			<circle cx="24" cy="29" r="21" />
		</svg>
		<span class="seconds">{seconds}</span>
	</span>
</div>

<style>
	.bar {
		position: relative;
		display: flex;
		align-items: center;
		height: var(--touch-min);
	}

	.track {
		flex: 1;
		height: var(--space-6);
		margin-left: var(--space-6);
		border-radius: var(--radius-1);
		background: var(--color-ink-faint);
	}

	/*
	 * A strip of watercolor: a drawing zoomed in on its brush strokes, over the stopwatch's color
	 * where the drawing is transparent. Painted once across the whole track and cut shorter as
	 * time runs out (the drawing stays still), with a torn right end.
	 */
	.strip {
		height: 100%;
		background:
			var(--wash) center / 260% auto no-repeat,
			var(--fill);
		/* Softened like wet paint; the torn clip-path is applied after, so the ends stay crisp. */
		filter: blur(2px);
		transition: background-color var(--duration-pop) var(--ease-out);
		clip-path: polygon(
			0 0,
			var(--left) 0,
			calc(var(--left) - 3px) 20%,
			var(--left) 40%,
			calc(var(--left) - 3px) 60%,
			var(--left) 80%,
			calc(var(--left) - 2px) 100%,
			0 100%
		);
	}

	/* The stopwatch alone, in the flow. */
	.bare .clock {
		position: static;
	}

	/* A filled stopwatch with the seconds inside, over the start of the strip. */
	.clock {
		position: absolute;
		left: 0;
		display: grid;
		place-items: center;
		width: 48px;
		height: 52px;
		rotate: -6deg;
	}

	svg {
		grid-area: 1 / 1;
		width: 100%;
		height: 100%;
		overflow: visible;
		fill: var(--fill);
		filter: drop-shadow(0 1px 1px rgb(43 42 51 / 0.2)) drop-shadow(0 3px 6px rgb(43 42 51 / 0.2));
		transition: fill var(--duration-pop) var(--ease-out);
	}

	.seconds {
		/* Positioned: above the dial, whose shadow filter paints it on its own layer. */
		position: relative;
		grid-area: 1 / 1;
		/* In the middle of the dial, under the crown. */
		padding-top: 6px;
		color: var(--color-ink);
		font-family: var(--font-hand);
		font-size: 22px;
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}

	.ok {
		--fill: var(--color-card);
	}

	.warn {
		--fill: var(--color-warning);
	}

	.low {
		--fill: var(--color-error);
	}

	/* The last seconds: the stopwatch rings. */
	.low .clock {
		animation: ring 900ms var(--ease-out) infinite;
	}

	@keyframes ring {
		0%,
		40%,
		100% {
			rotate: -6deg;
		}
		10%,
		30% {
			rotate: -14deg;
		}
		20% {
			rotate: 2deg;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		svg {
			transition: none;
		}

		.low .clock {
			animation: none;
		}
	}
</style>
