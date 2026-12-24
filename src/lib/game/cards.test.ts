import { describe, expect, it } from 'vitest';
import { dealFirst, dealHand, minPilaPool, sharedSymbols } from './cards';
import { seeded } from './random';

const pool = Array.from({ length: 32 }, (_, id) => id);

describe('dealFirst', () => {
	it.each([6, 8, 10, 12])('deals two cards of %i distinct symbols sharing exactly one', (n) => {
		const random = seeded(n);
		for (let i = 0; i < 200; i++) {
			const { target, hand } = dealFirst(pool, n, random);
			expect(new Set(target).size).toBe(n);
			expect(new Set(hand).size).toBe(n);
			expect(sharedSymbols(target, hand)).toHaveLength(1);
		}
	});
});

describe('dealHand', () => {
	it('never reuses the excluded symbol', () => {
		const random = seeded(1);
		const target = [0, 1, 2, 3, 4, 5, 6, 7];
		for (let i = 0; i < 200; i++) {
			const hand = dealHand(target, pool, random, 3);
			expect(hand).not.toContain(3);
			expect(sharedSymbols(target, hand)).toHaveLength(1);
		}
	});

	it('works with the minimum pool', () => {
		const n = 8;
		const small = pool.slice(0, minPilaPool(n));
		const { target, hand } = dealFirst(small, n, seeded(2));
		expect(sharedSymbols(target, hand)).toHaveLength(1);
	});

	it('rejects a pool below the minimum', () => {
		const target = [0, 1, 2, 3, 4, 5, 6, 7];
		expect(() => dealHand(target, pool.slice(0, 14), seeded(3))).toThrow();
	});
});
