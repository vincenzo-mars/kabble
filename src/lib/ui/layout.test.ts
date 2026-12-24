import { describe, expect, it } from 'vitest';
import { seeded } from '#lib/game/random.ts';
import { alphaReach, glyphSide, layoutCard, MIN_R, SQUARE_REACH, type Slot } from './layout';

/** Radius (card radius = 1) of the circle a drawing sweeps at any rotation, sticker edge included. */
function sweep(slot: Slot, reach: number): number {
	const side = 2 * glyphSide(slot, reach);
	return side * reach;
}

describe('layoutCard', () => {
	it.each([4, 6, 8, 10])('places %i symbols inside the card without overlaps', (n) => {
		const random = seeded(n);
		for (let run = 0; run < 100; run++) {
			const slots = layoutCard(n, random);
			expect(slots).toHaveLength(n);
			for (const [i, a] of slots.entries()) {
				expect(Math.hypot(a.x, a.y) + a.r).toBeLessThanOrEqual(0.94 + 1e-9);
				expect(a.r).toBeGreaterThanOrEqual(MIN_R - 1e-9);
				for (const b of slots.slice(i + 1)) {
					expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(a.r + b.r);
				}
			}
		}
	});

	// From a round drawing (reach 0.5 of its box) to one that fills the whole square.
	it.each([4, 6, 8, 10])('never lets two rotated drawings touch on a %i-symbol card', (n) => {
		const random = seeded(n + 50);
		for (let run = 0; run < 100; run++) {
			const slots = layoutCard(n, random);
			for (const [i, a] of slots.entries()) {
				for (const reach of [0.5, 0.6, SQUARE_REACH]) {
					expect(sweep(a, reach)).toBeLessThanOrEqual(a.r + 1e-9);
				}
				for (const b of slots.slice(i + 1)) {
					expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(
						sweep(a, SQUARE_REACH) + sweep(b, 0.5)
					);
				}
			}
		}
	});

	it.each([4, 6, 8, 10])('mixes big and small symbols on a %i-symbol card', (n) => {
		const random = seeded(n + 100);
		for (let run = 0; run < 100; run++) {
			const radii = layoutCard(n, random).map((s) => s.r);
			expect(Math.max(...radii) / Math.min(...radii)).toBeGreaterThanOrEqual(1.6);
		}
	});
});

describe('glyphSide', () => {
	it('gives a round drawing a bigger box than a square one', () => {
		const slot = { r: 0.3, scale: 1 };
		expect(glyphSide(slot, 0.5)).toBeCloseTo(glyphSide(slot, Math.SQRT1_2) * Math.SQRT2);
	});
});

describe('alphaReach', () => {
	it('reaches the corners of a fully opaque image', () => {
		const alpha = new Array<number>(4 * 2).fill(255);
		expect(alphaReach(alpha, 4, 2)).toBeCloseTo(Math.hypot(2, 1) / 4);
	});

	it('ignores transparent and faint pixels', () => {
		const alpha = new Array<number>(10 * 10).fill(0);
		alpha[5 * 10 + 5] = 255;
		alpha[0] = 10;
		expect(alphaReach(alpha, 10, 10)).toBeCloseTo(Math.SQRT2 / 10);
	});

	it('skips a soft shadow under a higher threshold', () => {
		const alpha = new Array<number>(10 * 10).fill(0);
		alpha[5 * 10 + 5] = 255;
		alpha[9 * 10 + 5] = 64;
		expect(alphaReach(alpha, 10, 10, 96)).toBeCloseTo(Math.SQRT2 / 10);
		expect(alphaReach(alpha, 10, 10)).toBeGreaterThan(Math.SQRT2 / 10);
	});
});
