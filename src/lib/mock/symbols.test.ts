import { describe, expect, it } from 'vitest';
import { RUSH_PRESETS } from '#lib/game/presets.ts';
import { MOCK_SYMBOLS } from './symbols';

describe('MOCK_SYMBOLS', () => {
	it('covers the largest pool of every preset', () => {
		const largest = Math.max(...Object.values(RUSH_PRESETS).map((p) => p.poolSize));
		expect(MOCK_SYMBOLS.length).toBeGreaterThanOrEqual(largest);
	});

	it('has no duplicates', () => {
		expect(new Set(MOCK_SYMBOLS).size).toBe(MOCK_SYMBOLS.length);
	});

	it('has one visible character per symbol', () => {
		const segmenter = new Intl.Segmenter();
		for (const symbol of MOCK_SYMBOLS) {
			expect([...segmenter.segment(symbol)]).toHaveLength(1);
		}
	});
});
