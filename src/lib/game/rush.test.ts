import { describe, expect, it } from 'vitest';
import { sharedSymbols } from './cards';
import { RUSH_LEVELS, RUSH_PRESETS } from './presets';
import { seeded } from './random';
import { isFrozen, isOver, startRush, tap, timeLeft } from './rush';

const preset = RUSH_PRESETS.normal;

function start(seed = 1) {
	return startRush(preset, 32, 0, seeded(seed));
}

describe('startRush', () => {
	it.each(RUSH_LEVELS)('starts %s with a valid pool and cards', (level) => {
		const state = startRush(RUSH_PRESETS[level], 32, 0, seeded(7));
		expect(state.pool).toHaveLength(RUSH_PRESETS[level].poolSize);
		expect(sharedSymbols(state.target, state.hand)).toHaveLength(1);
		expect(state.score).toBe(0);
	});

	it('rejects fewer symbols than the pool', () => {
		expect(() => startRush(preset, 20, 0, seeded(1))).toThrow();
	});
});

describe('tap', () => {
	it('scores on the shared symbol: the hand becomes the target', () => {
		const random = seeded(2);
		const state = start();
		const [found] = sharedSymbols(state.hand, state.target);
		const { state: next, result } = tap(state, found, 1000, random);
		expect(result).toBe('point');
		expect(next.score).toBe(1);
		expect(next.target).toEqual(state.hand);
		expect(next.hand).not.toContain(found);
		expect(sharedSymbols(next.hand, next.target)).toHaveLength(1);
	});

	it('freezes on a wrong symbol and ignores taps while frozen', () => {
		const random = seeded(3);
		const state = start();
		const wrong = state.hand.find((s) => !state.target.includes(s))!;
		const missed = tap(state, wrong, 1000, random);
		expect(missed.result).toBe('miss');
		expect(missed.state.errors).toBe(1);
		expect(isFrozen(missed.state, 1000 + preset.freezeMs - 1)).toBe(true);

		const [found] = sharedSymbols(state.hand, state.target);
		expect(tap(missed.state, found, 1500, random).result).toBe('ignored');
		expect(tap(missed.state, found, 1000 + preset.freezeMs, random).result).toBe('point');
	});

	it('ignores taps after the time is over', () => {
		const state = start();
		const [found] = sharedSymbols(state.hand, state.target);
		expect(isOver(state, preset.durationMs)).toBe(true);
		expect(tap(state, found, preset.durationMs, seeded(4)).result).toBe('ignored');
	});
});

describe('timeLeft', () => {
	it('counts down from the preset duration and stops at zero', () => {
		const state = start();
		expect(timeLeft(state, 0)).toBe(preset.durationMs);
		expect(timeLeft(state, 10_000)).toBe(preset.durationMs - 10_000);
		expect(timeLeft(state, preset.durationMs + 5)).toBe(0);
	});
});
