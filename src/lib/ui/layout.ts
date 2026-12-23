// Symbol placement inside a round card. Units: the card radius is 1, the center is (0, 0).

export interface Slot {
	x: number;
	y: number;
	/** Radius of the touch area. Diameter in px = r * card diameter in px. */
	r: number;
	/** Glyph size as a fraction of the touch area: sizes vary a lot (docs/game-design.md). */
	scale: number;
	rotation: number;
}

/** Touch area of at least 44 px on a card of about 300 px (small phones): 0.15 * 300 = 45. */
export const MIN_R = 0.15;
/** Keep symbols inside the stepped border. */
const EDGE = 0.9;
const GAP = 0.015;
const TRIES = 400;
const RESTARTS = 60;

function maxR(n: number): number {
	return Math.max(MIN_R, Math.sqrt(0.36 / n));
}

function fits(slot: Slot, placed: Slot[]): boolean {
	if (Math.hypot(slot.x, slot.y) + slot.r > EDGE) return false;
	return placed.every((p) => Math.hypot(p.x - slot.x, p.y - slot.y) >= p.r + slot.r + GAP);
}

function attempt(n: number, random: () => number): Slot[] | null {
	const radii = Array.from({ length: n }, () => MIN_R + random() * (maxR(n) - MIN_R)).sort(
		(a, b) => b - a
	);
	const placed: Slot[] = [];
	for (const r of radii) {
		let slot: Slot | null = null;
		for (let i = 0; i < TRIES && !slot; i++) {
			const angle = random() * 2 * Math.PI;
			const distance = Math.sqrt(random()) * (EDGE - r);
			const candidate = {
				x: Math.cos(angle) * distance,
				y: Math.sin(angle) * distance,
				r,
				scale: 0.55 + random() * 0.45,
				rotation: random() * 360
			};
			if (fits(candidate, placed)) slot = candidate;
		}
		if (!slot) return null;
		placed.push(slot);
	}
	return placed;
}

/** Fallback when random placement keeps failing: one ring plus the center. */
function ring(n: number, random: () => number): Slot[] {
	const outer = n - 1;
	const r = Math.min(MIN_R, (EDGE * Math.sin(Math.PI / outer)) / (1 + Math.sin(Math.PI / outer)));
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
