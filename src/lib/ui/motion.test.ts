import { describe, expect, it } from 'vitest';
import { seeded } from '#lib/game/random.ts';
import { springOut, tilt } from './motion';

describe('springOut', () => {
	it('starts at 0 and ends exactly at 1', () => {
		expect(springOut(0)).toBe(0);
		expect(springOut(1)).toBe(1);
	});

	it('overshoots softly before settling', () => {
		const peak = Math.max(...Array.from({ length: 101 }, (_, i) => springOut(i / 100)));
		expect(peak).toBeGreaterThan(1.05);
		expect(peak).toBeLessThan(1.2);
	});
});

describe('tilt', () => {
	it('stays within the given angle', () => {
		const random = seeded(7);
		for (let i = 0; i < 200; i++) expect(Math.abs(tilt(random, 2))).toBeLessThanOrEqual(2);
	});
});
