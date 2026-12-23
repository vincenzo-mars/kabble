<script lang="ts">
	import { untrack } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import type { Card } from '#lib/game/cards.ts';
	import type { Slot } from './layout';
	import { pixelCircle } from './pixel-circle';

	interface Props {
		symbols: Card;
		slots: Slot[];
		glyphs: readonly string[];
		label: string;
		/** Without it the card is display only (the target). */
		onTap?: (symbol: number) => void;
		frozen?: boolean;
		/** Shown over a frozen card (seconds left). */
		frozenText?: string;
		wrong?: number | null;
		found?: number | null;
		/** Increment to play the shake animation. */
		shake?: number;
	}

	let {
		symbols,
		slots,
		glyphs,
		label,
		onTap,
		frozen = false,
		frozenText = '',
		wrong = null,
		found = null,
		shake = 0
	}: Props = $props();

	const shape = pixelCircle();
	const items = $derived(
		symbols.map((symbol, i) => {
			const { x, y, r, scale, rotation } = slots[i];
			const style = `left:${(x + 1) * 50}%;top:${(y + 1) * 50}%;width:${r * 100}%;--size:${r * scale * 72}cqi;--rotation:${rotation}deg`;
			return { symbol, style };
		})
	);
	let card: HTMLElement;

	// Shake only when the counter changes, not when a new card mounts with an old value.
	let shaken = untrack(() => shake);
	$effect(() => {
		if (shake === shaken) return;
		shaken = shake;
		if (prefersReducedMotion.current) return;
		card.animate(
			[0, -8, 8, -6, 6, 0].map((x) => ({ transform: `translateX(${x}px)` })),
			{ duration: 300 }
		);
	});
</script>

<div class={['card', { frozen }]} bind:this={card} role="group" aria-label={label}>
	<div class="border" style:clip-path={shape}></div>
	<div class="face" style:clip-path={shape}></div>
	{#each items as { symbol, style } (symbol)}
		{#if onTap}
			<button
				type="button"
				class={['symbol', { wrong: wrong === symbol, found: found === symbol }]}
				{style}
				disabled={frozen}
				onclick={() => onTap(symbol)}
			>
				<span>{glyphs[symbol]}</span>
			</button>
		{:else}
			<span class={['symbol', { found: found === symbol }]} {style}>
				<span>{glyphs[symbol]}</span>
			</span>
		{/if}
	{/each}
	{#if frozen}
		<div class="freeze" aria-live="polite">{frozenText}</div>
	{/if}
</div>

<style>
	.card {
		position: relative;
		width: 100%;
		aspect-ratio: 1;
		container-type: inline-size;
	}

	.border,
	.face {
		position: absolute;
	}

	.border {
		inset: 0;
		background: var(--color-accent);
	}

	.face {
		inset: 3.5%;
		background: var(--color-text);
	}

	.frozen .face,
	.frozen .symbol {
		filter: grayscale(1) brightness(0.7);
	}

	.symbol {
		position: absolute;
		display: grid;
		place-items: center;
		aspect-ratio: 1;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: transparent;
		transform: translate(-50%, -50%);
		font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
		font-size: var(--size);
		line-height: 1;
		cursor: pointer;
		user-select: none;
		-webkit-tap-highlight-color: transparent;
	}

	.symbol span {
		display: block;
		transform: rotate(var(--rotation));
	}

	.symbol:disabled {
		cursor: default;
	}

	.wrong,
	.frozen .wrong {
		box-shadow: 0 0 0 4px var(--color-accent);
		filter: none;
	}

	.found {
		animation: found 400ms ease-out;
	}

	@keyframes found {
		from {
			box-shadow: 0 0 0 12px var(--color-accent);
		}
		to {
			box-shadow: 0 0 0 0 transparent;
		}
	}

	.freeze {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		color: var(--color-text);
		font-size: 16cqi;
		font-weight: bold;
		text-shadow: 0 0 8px var(--color-shadow);
		pointer-events: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.found {
			animation: none;
		}
	}
</style>
