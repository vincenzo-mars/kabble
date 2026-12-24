// Symbol placement inside a round card. Units: the card radius is 1, the center is (0, 0).

export interface Slot {
	x: number;
	y: number;
	/** Radius of the touch area. Diameter in px = r * card diameter in px. */
	r: number;
	/** Glyph size within the touch area, 0.95..1: the variety comes from the radii (docs/game-design.md). */
	scale: number;
	rotation: number;
}

/** Touch area of at least 44 px on a card of about 300 px (small phones): 0.17 * 300 = 51. */
export const MIN_R = 0.17;
/**
 * Reach of a drawing that fills its whole square box, with its sticker edge (0.04em per side,
 * baked into the images): half the diagonal, 8% wider.
 */
export const SQUARE_REACH = Math.SQRT1_2 * 1.08;
/** Alpha above this counts as drawing: fainter pixels give a sticker edge too faint to matter. */
const OPAQUE = 24;

/**
 * Side of a drawing's square box, as a fraction of the card width. `reach` is how far the drawing
 * gets from the box center, sticker edge included, as a fraction of the side: turned at any angle
 * it sweeps a circle of radius side * reach = r * scale, inside its own slot. Slots never overlap,
 * so drawings never overlap, and round drawings (small reach) get a bigger box than square ones.
 */
export function glyphSide(slot: Pick<Slot, 'r' | 'scale'>, reach: number): number {
	return (slot.r * slot.scale) / (2 * reach);
}

/**
 * Farthest opaque pixel corner from the image center, as a fraction of the image's longer side
 * (the side `object-fit: contain` stretches to the box). `alpha` holds one byte per pixel; pixels
 * up to `opaque` do not count.
 */
export function alphaReach(
	alpha: ArrayLike<number>,
	width: number,
	height: number,
	opaque = OPAQUE
): number {
	const cx = width / 2;
	const cy = height / 2;
	let reach = 0;
	for (let y = 0; y < height; y++) {
		const dy = Math.max(Math.abs(y - cy), Math.abs(y + 1 - cy));
		for (let x = 0; x < width; x++) {
			if (alpha[y * width + x] <= opaque) continue;
			const dx = Math.max(Math.abs(x - cx), Math.abs(x + 1 - cx));
			reach = Math.max(reach, Math.hypot(dx, dy));
		}
	}
	return reach / Math.max(width, height);
}

/** Keep symbols inside the card's edge. */
const EDGE = 0.94;
const GAP = 0.015;
const TRIES = 400;
const RESTARTS = 60;
/** Size tiers, as multiples of the base radius: a couple of big symbols, a few medium, the rest small. */
const BIG = { count: 2, factor: 1.6, max: 0.4 };
const MEDIUM = { share: 0.3, factor: 1 };
const SMALL_FACTOR = 0.75;

/** Base radius: n equal discs of this size fill about FILL of the card. */
const FILL = 0.44;
function baseR(n: number): number {
	return Math.sqrt(FILL / n);
}

/** Radii from largest to smallest, each tier jittered down by up to 10%; big ones capped so they always fit. */
function radii(n: number, random: () => number): number[] {
	const b = baseR(n);
	const medium = Math.round(n * MEDIUM.share);
	return Array.from({ length: n }, (_, i) => {
		const factor =
			i < BIG.count ? BIG.factor : i < BIG.count + medium ? MEDIUM.factor : SMALL_FACTOR;
		return Math.min(BIG.max, Math.max(MIN_R, b * factor * (0.9 + random() * 0.1)));
	}).sort((a, c) => c - a);
}

function fits(slot: Slot, placed: Slot[]): boolean {
	if (Math.hypot(slot.x, slot.y) + slot.r > EDGE) return false;
	return placed.every((p) => Math.hypot(p.x - slot.x, p.y - slot.y) >= p.r + slot.r + GAP);
}

function attempt(n: number, random: () => number): Slot[] | null {
	const placed: Slot[] = [];
	for (const r of radii(n, random)) {
		let slot: Slot | null = null;
		for (let i = 0; i < TRIES && !slot; i++) {
			const angle = random() * 2 * Math.PI;
			const distance = Math.sqrt(random()) * (EDGE - r);
			const candidate = {
				x: Math.cos(angle) * distance,
				y: Math.sin(angle) * distance,
				r,
				scale: 0.95 + random() * 0.05,
				rotation: random() * 360
			};
			if (fits(candidate, placed)) slot = candidate;
		}
		if (!slot) return null;
		placed.push(slot);
	}
	return placed;
}

/** Fallback when random placement keeps failing: one ring plus the center, as large as fits. */
function ring(n: number, random: () => number): Slot[] {
	const outer = n - 1;
	const sin = Math.sin(Math.PI / outer);
	// Neighbours on the ring and the center disc both keep GAP.
	const r = Math.min((EDGE * sin - GAP / 2) / (1 + sin), (EDGE - GAP) / 3);
	const slots: Slot[] = [{ x: 0, y: 0, r, scale: 1, rotation: random() * 360 }];
	for (let i = 0; i < outer; i++) {
		const angle = (i / outer) * 2 * Math.PI;
		const d = EDGE - r;
		slots.push({
			x: Math.cos(angle) * d,
			y: Math.sin(angle) * d,
			r,
			scale: 1,
			rotation: random() * 360
		});
	}
	return slots;
}

export function layoutCard(n: number, random: () => number = Math.random): Slot[] {
	for (let i = 0; i < RESTARTS; i++) {
		const slots = attempt(n, random);
		if (slots) return slots;
	}
	return ring(n, random);
}
