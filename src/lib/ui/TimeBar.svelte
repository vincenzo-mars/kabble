<script lang="ts">
	interface Props {
		/** Time left as a fraction of the total, 0..1. */
		fraction: number;
		seconds: number;
		label: string;
	}

	let { fraction, seconds, label }: Props = $props();
</script>

<div class={['bar', { low: seconds <= 5 }]} role="timer" aria-label={label}>
	<div class="fill" style:transform={`scaleX(${fraction})`}></div>
	<span class="seconds">{seconds}</span>
</div>

<style>
	.bar {
		position: relative;
		height: var(--space-8);
		background: var(--color-shadow);
		overflow: hidden;
	}

	.fill {
		position: absolute;
		inset: 0;
		background: var(--color-text);
		transform-origin: left;
	}

	.low .fill {
		background: var(--color-accent);
	}

	.seconds {
		position: absolute;
		left: var(--space-2);
		top: 50%;
		transform: translateY(-50%);
		/* Inverts against the fill, so it stays readable on both the full and the empty part. */
		color: var(--color-text);
		mix-blend-mode: difference;
		font-weight: bold;
		font-variant-numeric: tabular-nums;
	}
</style>
