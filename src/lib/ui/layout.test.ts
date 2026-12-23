import { describe, expect, it } from 'vitest';
import { seeded } from '#lib/game/random.ts';
import { layoutCard, MIN_R } from './layout';

describe('layoutCard', () => {
	it.each([6, 8, 10, 12])('places %i symbols inside the card without overlaps', (n) => {
		const random = seeded(n);
		for (let run = 0; run < 100; run++) {
			const slots = layoutCard(n, random);
			expect(slots).toHaveLength(n);
			for (const [i, a] of slots.entries()) {
				expect(Math.hypot(a.x, a.y) + a.r).toBeLessThanOrEqual(0.9 + 1e-9);
				expect(a.r).toBeGreaterThanOrEqual(MIN_R - 1e-9);
				for (const b of slots.slice(i + 1)) {
					expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(a.r + b.r);
				}
			}
		}
	});
});
