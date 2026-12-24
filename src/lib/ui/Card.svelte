<script lang="ts">
	import { untrack } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { fade } from 'svelte/transition';
	import type { Card } from '#lib/game/cards.ts';
	import { glyphSide, type Slot } from './layout';
	import { reachOf, type SymbolArt } from './symbols';

	interface Props {
		symbols: Card;
		slots: Slot[];
		art: readonly SymbolArt[];
		label: string;
		/** Without it the card is display only (the target). */
		onTap?: (symbol: number) => void;
		/** The target gets a watercolor ring inside its edge, so it never reads as the player's card. */
		variant?: 'hand' | 'target';
		/** Resting tilt in degrees. */
		tilt?: number;
		frozen?: boolean;
		/** Freeze left, 1 at the wrong tap down to 0: the ring around the snowflake thaws with it. */
		frozenFraction?: number;
		found?: number | null;
		/** Increment to play the shake animation. */
		shake?: number;
	}

	let {
		symbols,
		slots,
		art,
		label,
		onTap,
		variant = 'hand',
		tilt = 0,
		frozen = false,
		frozenFraction = 0,
		found = null,
		shake = 0
	}: Props = $props();

	const items = $derived(
		symbols.map((symbol, i) => {
			const slot = slots[i];
			const { x, y, r, rotation } = slot;
			const side = glyphSide(slot, reachOf(symbol)) * 100;
			const style = `left:${(x + 1) * 50}%;top:${(y + 1) * 50}%;width:${r * 100}%;--size:${side}cqi;--rotation:${rotation}deg`;
			return { symbol, style };
		})
	);
	let card: HTMLElement;

	/** Unique per card: the ring's filter is looked up by id in the whole page. */
	const ringId = $props.id();
	/** A different brush stroke on every target. */
	const ringSeed = Math.floor(Math.random() * 1000);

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

	// Touch and mouse fire on press, not on release: faster in a timed game.
	function press(event: PointerEvent, symbol: number) {
		if (event.button !== 0) return;
		event.preventDefault();
		onTap?.(symbol);
	}

	// Keyboard (Enter, Space) still activates through click, which has detail 0.
	function key(event: MouseEvent, symbol: number) {
		if (event.detail === 0) onTap?.(symbol);
	}
</script>

<div
	class={['card', variant, { frozen }]}
	bind:this={card}
	style:--tilt={`${tilt}deg`}
	role="group"
	aria-label={label}
>
	{#if variant === 'target'}
		<!-- A round brush stroke: layered strokes for the wash and its darker edges, made uneven by noise. -->
		<svg class="ring" viewBox="0 0 100 100" aria-hidden="true">
			<filter id={ringId} x="-5%" y="-5%" width="110%" height="110%">
				<feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed={ringSeed} />
				<feDisplacementMap
					in="SourceGraphic"
					scale="3.5"
					xChannelSelector="R"
					yChannelSelector="G"
				/>
			</filter>
			<g filter={`url(#${ringId})`}>
				<circle class="wash" cx="50" cy="50" r="48.6" />
				<circle class="edge inner" cx="50" cy="50" r="46.9" />
			</g>
		</svg>
	{/if}
	{#each items as { symbol, style } (symbol)}
		{#if onTap}
			<button
				type="button"
				class={['symbol', { found: found === symbol }]}
				{style}
				disabled={frozen}
				onpointerdown={(e) => press(e, symbol)}
				onclick={(e) => key(e, symbol)}
			>
				<img src={art[symbol].sticker} alt={art[symbol].name()} draggable="false" />
			</button>
		{:else}
			<span class={['symbol', { found: found === symbol }]} {style}>
				<img src={art[symbol].sticker} alt={art[symbol].name()} draggable="false" />
			</span>
		{/if}
	{/each}
	{#if frozen}
		<div class="freeze" out:fade={{ duration: prefersReducedMotion.current ? 0 : 200 }}>
			<span class="thaw" style:--left={frozenFraction}>
				<svg class="flake" viewBox="0 0 24 24" aria-hidden="true">
					<path
						d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5"
					/>
				</svg>
			</span>
		</div>
	{/if}
</div>

<style>
	/* A disc of cardstock resting on the sheet. */
	.card {
		position: relative;
		width: 100%;
		aspect-ratio: 1;
		container-type: inline-size;
		border-radius: 50%;
		background:
			radial-gradient(circle at 35% 30%, rgb(255 255 255 / 0.6), transparent 60%),
			var(--texture-grain), var(--color-card);
		box-shadow:
			var(--shadow-lift),
			inset 0 0 0 1px var(--color-ink-faint);
		rotate: var(--tilt);
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
		-webkit-touch-callout: none;
	}

	/*
	 * Watercolor ring hugging the edge of the target, under the symbols (they stay inside 0.94 of the
	 * radius). The brush runs past the edge and is cut by the card's round outline.
	 */
	.ring {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		clip-path: circle(50%);
		fill: none;
		pointer-events: none;
	}

	/* A light wash, with the pigment gathered at its two edges as it dries. */
	.wash {
		stroke: var(--color-coral);
		stroke-width: 3.6;
		opacity: 0.75;
	}

	.edge {
		stroke: color-mix(in srgb, var(--color-coral) 70%, var(--color-ink));
		stroke-width: 0.6;
		opacity: 0.45;
	}

	.edge.inner {
		stroke-width: 0.45;
		opacity: 0.35;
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
		/* 1em is the glyph box: the layout sizes it, the sticker edge scales with it. */
		font-size: var(--size);
		cursor: pointer;
		transition: background-color var(--duration-press) var(--ease-out);
	}

	/* Die-cut sticker: the white edge and the soft shadow are baked into the images
	   (scripts/bake-stickers.js), with STICKER_MARGIN (symbols.ts) of room per side: the image
	   overflows the 1em square by that much, so the drawing itself fills the square. No CSS
	   filter here: filters were most of the raster work during a match. */
	.symbol img {
		--margin: 0.16em;
		display: block;
		width: calc(1em + 2 * var(--margin));
		height: calc(1em + 2 * var(--margin));
		margin: calc(var(--margin) * -1);
		object-fit: contain;
		pointer-events: none;
		transform: rotate(var(--rotation));
	}

	.symbol:disabled {
		cursor: default;
	}

	.found {
		animation: found var(--duration-pop) var(--ease-out);
	}

	@keyframes found {
		from {
			background: var(--color-success);
			box-shadow: 0 0 0 3px var(--color-mint-deep);
		}
		to {
			background: transparent;
			box-shadow: 0 0 0 12px transparent;
		}
	}

	/*
	 * Frozen: a sheet of frosted ice over the card. The symbols blur behind it, light catches its
	 * top left, and its rim is frosted white with a blue glow inside.
	 */
	.freeze {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background:
			linear-gradient(
				135deg,
				color-mix(in srgb, var(--color-sticker) 60%, transparent),
				transparent 45%
			),
			var(--texture-grain), color-mix(in srgb, var(--color-freeze) 60%, transparent);
		box-shadow:
			inset 0 0 0 4px color-mix(in srgb, var(--color-sticker) 75%, transparent),
			inset 0 0 8cqi color-mix(in srgb, var(--color-ice-deep) 40%, transparent);
		backdrop-filter: blur(3px) saturate(0.6);
		pointer-events: none;
		animation: frost 350ms var(--ease-spring);
	}

	/* A disc of card with a snowflake, circled by a blue ring that thaws away clockwise. */
	.thaw {
		display: grid;
		place-items: center;
		width: 26cqi;
		aspect-ratio: 1;
		border-radius: 50%;
		background:
			radial-gradient(closest-side, var(--color-card) 82%, transparent 83%),
			conic-gradient(
				var(--color-ice-deep) calc(var(--left) * 1turn),
				color-mix(in srgb, var(--color-ice-deep) 15%, transparent) 0
			);
		box-shadow: var(--shadow-lift);
	}

	/* Smaller than the disc and a lighter blue than the ring: decoration, the ring tells the time. */
	.flake {
		width: 44%;
		height: 44%;
		fill: none;
		stroke: color-mix(in srgb, var(--color-ice-deep) 50%, var(--color-ice));
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* The ice snaps on: a quick frost from slightly larger. */
	@keyframes frost {
		from {
			opacity: 0;
			scale: 1.06;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.found,
		.freeze {
			animation: none;
		}
	}
</style>
