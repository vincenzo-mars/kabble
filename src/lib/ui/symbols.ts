import { SvelteMap } from 'svelte/reactivity';
import { m } from '#lib/paraglide/messages.js';
import { alphaReach, SQUARE_REACH } from './layout';

export interface SymbolArt {
	/** The plain drawing: wordmark, corners and painted washes. */
	src: string;
	/** The same drawing with its sticker edge and shadow baked in: the cards. */
	sticker: string;
	name: () => string;
}

// Web copies of assets/symbols/<n>.png (320px AVIF), and the same with the sticker edge baked in
// (scripts/bake-stickers.js); symbol id n-1 is file n.
const files = import.meta.glob<string>('../assets/symbols/*.avif', {
	eager: true,
	import: 'default'
});
const stickers = import.meta.glob<string>('../assets/stickers/*.avif', {
	eager: true,
	import: 'default'
});

const names = [
	m.symbol_1,
	m.symbol_2,
	m.symbol_3,
	m.symbol_4,
	m.symbol_5,
	m.symbol_6,
	m.symbol_7,
	m.symbol_8,
	m.symbol_9,
	m.symbol_10,
	m.symbol_11,
	m.symbol_12,
	m.symbol_13,
	m.symbol_14,
	m.symbol_15,
	m.symbol_16,
	m.symbol_17,
	m.symbol_18,
	m.symbol_19,
	m.symbol_20,
	m.symbol_21,
	m.symbol_22,
	m.symbol_23,
	m.symbol_24,
	m.symbol_25,
	m.symbol_26,
	m.symbol_27,
	m.symbol_28,
	m.symbol_29,
	m.symbol_30,
	m.symbol_31,
	m.symbol_32,
	m.symbol_33,
	m.symbol_34,
	m.symbol_35
];

export const SYMBOLS: readonly SymbolArt[] = names.map((name, i) => {
	const src = files[`../assets/symbols/${i + 1}.avif`];
	const sticker = stickers[`../assets/stickers/${i + 1}.avif`];
	if (!src || !sticker) throw new Error(`Missing art for symbol ${i + 1}`);
	return { src, sticker, name };
});

/**
 * The images carry their sticker edge and shadow, baked in by scripts/bake-stickers.js: each one is
 * the drawing's 1em box plus this margin per side, in em.
 */
export const STICKER_MARGIN = 0.16;
/** Above the baked shadow (25% ink, alpha 64 at most), below the white edge: the edge counts, the shadow does not. */
const STICKER_OPAQUE = 96;

/** Measured reach of each drawing (see `glyphSide`), by symbol id. */
const reaches = new SvelteMap<number, number>();

/** Until a drawing is measured it counts as a full square: smaller, never overlapping. */
export function reachOf(id: number): number {
	return reaches.get(id) ?? SQUARE_REACH;
}

/**
 * Loads every sticker (the cards' images) and measures how far it reaches from its center. Browser only.
 * One drawing at a time, handing the main thread back in between: reading pixels is synchronous,
 * and all 35 at once would freeze the page's animations for a moment.
 */
export async function measureSymbols(): Promise<void> {
	for (const [id, { sticker }] of SYMBOLS.entries()) {
		if (reaches.has(id)) continue;
		const image = new Image();
		image.src = sticker;
		try {
			await image.decode();
		} catch (error) {
			console.error(`Symbol ${id + 1} failed to load, kept at square size`, error);
			continue;
		}
		const { naturalWidth: width, naturalHeight: height } = image;
		const context = new OffscreenCanvas(width, height).getContext('2d');
		if (!context) continue;
		context.drawImage(image, 0, 0);
		const rgba = context.getImageData(0, 0, width, height).data;
		const alpha = new Uint8Array(width * height);
		for (let i = 0; i < alpha.length; i++) alpha[i] = rgba[i * 4 + 3];
		// Measured on the whole image, then brought back to the drawing's 1em box.
		const reach = alphaReach(alpha, width, height, STICKER_OPAQUE) * (1 + 2 * STICKER_MARGIN);
		reaches.set(id, reach);
		await new Promise((done) => setTimeout(done));
	}
}
