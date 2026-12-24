import { describe, expect, it } from 'vitest';
import { sharedSymbols } from './cards';
import { LEVELS, PILA_MODES, PRESETS } from './presets';
import { seeded } from './random';
import { isFrozen, isOver, startPila, tap, timeLeft, type PilaState } from './pila';

const rush = PRESETS.rush.original;
const infinita = PRESETS.infinita.original;

function start(preset = rush, seed = 1) {
	return startPila(preset, 32, 0, seeded(seed));
}

function score(state: PilaState, now: number) {
	const [found] = sharedSymbols(state.hand, state.target);
	return tap(state, found, now, seeded(now));
}

describe('startPila', () => {
	it.each(PILA_MODES.flatMap((mode) => LEVELS.map((level) => [mode, level] as const)))(
		'starts %s %s with a valid pool and cards',
		(mode, level) => {
			const state = startPila(PRESETS[mode][level], 32, 0, seeded(7));
			expect(state.pool).toHaveLength(PRESETS[mode][level].poolSize);
			expect(sharedSymbols(state.target, state.hand)).toHaveLength(1);
			expect(state.score).toBe(0);
		}
	);

	it('rejects fewer symbols than the pool', () => {
		expect(() => startPila(rush, 20, 0, seeded(1))).toThrow();
	});
});

describe('tap', () => {
	it('scores on the shared symbol: the hand becomes the target', () => {
		const state = start();
		const [found] = sharedSymbols(state.hand, state.target);
		const { state: next, result } = tap(state, found, 1000, seeded(2));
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
		expect(isFrozen(missed.state, 1000 + rush.freezeMs - 1)).toBe(true);

		const [found] = sharedSymbols(state.hand, state.target);
		expect(tap(missed.state, found, 1500, random).result).toBe('ignored');
		expect(tap(missed.state, found, 1000 + rush.freezeMs, random).result).toBe('point');
	});

	it('ignores taps after the time is over', () => {
		const state = start();
		const [found] = sharedSymbols(state.hand, state.target);
		expect(isOver(state, rush.startMs)).toBe(true);
		expect(tap(state, found, rush.startMs, seeded(4)).result).toBe('ignored');
	});
});

describe('timeLeft', () => {
	it('counts down a Rush match from its duration, points add nothing', () => {
		const state = start();
		expect(timeLeft(state, 0)).toBe(rush.startMs);
		expect(timeLeft(state, 10_000)).toBe(rush.startMs - 10_000);
		expect(timeLeft(state, rush.startMs + 5)).toBe(0);
		expect(timeLeft(score(state, 10_000).state, 10_000)).toBe(rush.startMs - 10_000);
	});

	it('adds the bonus on every Infinita point', () => {
		const state = start(infinita);
		expect(timeLeft(state, 0)).toBe(infinita.startMs);
		const next = score(state, 1_000).state;
		expect(timeLeft(next, 1_000)).toBe(infinita.startMs - 1_000 + infinita.bonusMs);
	});

	it('gives back 3 s a point in Infinita Kareniano, 2 s elsewhere', () => {
		expect(PRESETS.infinita.kareniano.bonusMs).toBe(3_000);
		expect(PRESETS.infinita.original.bonusMs).toBe(2_000);
	});

	it('never holds more than the Infinita cap', () => {
		let state = start(infinita);
		for (let i = 0; i < 10; i++) state = score(state, 100).state;
		expect(timeLeft(state, 100)).toBe(infinita.capMs);
	});
});
