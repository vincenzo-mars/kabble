import { describe, expect, it } from 'vitest';
import { MOCK_SYMBOLS } from './symbols';

describe('MOCK_SYMBOLS', () => {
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
