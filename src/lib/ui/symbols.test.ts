import { describe, expect, it } from 'vitest';
import { PRESETS } from '#lib/game/presets.ts';
import { SYMBOLS } from './symbols';

describe('SYMBOLS', () => {
	it('covers the largest pool of every preset', () => {
		const presets = Object.values(PRESETS).flatMap((levels) => Object.values(levels));
		const largest = Math.max(...presets.map((p) => p.poolSize));
		expect(SYMBOLS.length).toBeGreaterThanOrEqual(largest);
	});

	it('has one distinct image, sticker and name per symbol', () => {
		expect(new Set(SYMBOLS.map((s) => s.src)).size).toBe(SYMBOLS.length);
		expect(new Set(SYMBOLS.map((s) => s.sticker)).size).toBe(SYMBOLS.length);
		for (const symbol of SYMBOLS) expect(symbol.name()).not.toBe('');
	});
});
