import { describe, expect, it } from 'vitest';
import { dealVersus, maxVersusRepeats, minVersusPool, sharedSymbols } from './cards';
import { VERSUS_LEVELS, VERSUS_MODES, VERSUS_PRESETS } from './presets';
import { seeded } from './random';
import {
	SIMULTANEOUS_MS,
	isFrozen,
	isGoldenPoint,
	isOver,
	startVersus,
	tap,
	timeLeft,
	winner,
	type Player,
	type VersusState
} from './versus';

const race = VERSUS_PRESETS.race.original;
const timed = VERSUS_PRESETS.timed.original;

function start(preset = race, seed = 1) {
	return startVersus(preset, 35, 0, seeded(seed));
}

function found(state: VersusState) {
	return sharedSymbols(state.cards[0], state.cards[1])[0];
}

function score(state: VersusState, player: Player, now: number) {
	return tap(state, player, found(state), now, seeded(now + 1)).state;
}

function wrong(state: VersusState, player: Player) {
	const right = found(state);
	return state.cards[player].find((symbol) => symbol !== right)!;
}

describe('dealVersus', () => {
	it.each([6, 8, 10])('keeps the Versus rules with the minimum pool, %i symbols', (n) => {
		const pool = Array.from({ length: minVersusPool(n) }, (_, id) => id);
		const random = seeded(n);
		let state = startVersus(
			{
				symbolsPerCard: n,
				poolSize: pool.length,
				freezeMs: 0,
				end: { kind: 'points', points: 99 }
			},
			pool.length,
			0,
			random
		);
		for (let i = 0; i < 200; i++) {
			const player = (i % 2) as Player;
			const opponent = state.cards[1 - player];
			const previous = state.cards[player];
			const symbol = found(state);
			const card = dealVersus(opponent, previous, state.pool, random, symbol);
			expect(new Set(card).size).toBe(n);
			expect(sharedSymbols(card, opponent)).toHaveLength(1);
			expect(card).not.toContain(symbol);
			const repeats = sharedSymbols(card, previous).filter((s) => !opponent.includes(s));
			expect(repeats.length).toBeLessThanOrEqual(maxVersusRepeats(n));
			state = tap(state, player, symbol, i, random).state;
		}
	});

	it('rejects a pool below the minimum', () => {
		const pool = Array.from({ length: minVersusPool(8) - 1 }, (_, id) => id);
		expect(() => dealVersus(pool.slice(0, 8), pool.slice(7, 15), pool, seeded(1), 7)).toThrow();
	});
});

describe('startVersus', () => {
	it.each(VERSUS_MODES.flatMap((mode) => VERSUS_LEVELS.map((level) => [mode, level] as const)))(
		'starts %s %s with a valid pool and two cards sharing one symbol',
		(mode, level) => {
			const preset = VERSUS_PRESETS[mode][level];
			const state = startVersus(preset, 35, 0, seeded(7));
			expect(state.pool).toHaveLength(preset.poolSize);
			expect(preset.poolSize).toBeGreaterThanOrEqual(minVersusPool(preset.symbolsPerCard));
			expect(sharedSymbols(state.cards[0], state.cards[1])).toHaveLength(1);
			expect(state.scores).toEqual([0, 0]);
		}
	);
});

describe('tap', () => {
	it('scores on the shared symbol: only the scorer gets a new card', () => {
		const state = start();
		const next = score(state, 1, 1000);
		expect(next.scores).toEqual([0, 1]);
		expect(next.cards[0]).toBe(state.cards[0]);
		expect(next.cards[1]).not.toEqual(state.cards[1]);
	});

	it('freezes only the player who missed', () => {
		const state = start();
		const { state: next, result } = tap(state, 0, wrong(state, 0), 1000, seeded(2));
		expect(result).toBe('miss');
		expect(isFrozen(next, 0, 1000 + race.freezeMs - 1)).toBe(true);
		expect(isFrozen(next, 1, 1000)).toBe(false);
		expect(tap(next, 0, found(next), 1500, seeded(3)).result).toBe('ignored');
		expect(tap(next, 1, found(next), 1500, seeded(3)).result).toBe('point');
	});

	it('forgives a near-simultaneous tap on the symbol just taken', () => {
		const state = start();
		const symbol = found(state);
		const next = score(state, 0, 1000);
		expect(next.cards[1]).toContain(symbol);
		expect(tap(next, 1, symbol, 1000 + SIMULTANEOUS_MS - 1, seeded(4)).result).toBe('ignored');
		expect(tap(next, 1, symbol, 1000 + SIMULTANEOUS_MS, seeded(4)).result).toBe('miss');
	});
});

describe('race', () => {
	it('ends at 10 points and ignores every tap after', () => {
		let state = start();
		for (let i = 1; i <= 9; i++) state = score(state, 0, i * 1000);
		expect(isOver(state, 9000)).toBe(false);
		state = score(state, 0, 10_000);
		expect(winner(state, 10_000)).toBe(0);
		expect(timeLeft(state, 10_000)).toBeNull();
		expect(tap(state, 1, found(state), 10_001, seeded(5)).result).toBe('ignored');
	});
});

describe('timed', () => {
	it('gives the match to the leader at time out', () => {
		const state = score(start(timed), 1, 1000);
		expect(isOver(state, 59_999)).toBe(false);
		expect(winner(state, 60_000)).toBe(1);
		expect(tap(state, 0, found(state), 60_001, seeded(6)).result).toBe('ignored');
	});

	it('goes to a golden point on a tie', () => {
		let state = score(score(start(timed), 0, 1000), 1, 2000);
		expect(isGoldenPoint(state, 60_000)).toBe(true);
		expect(isOver(state, 60_000)).toBe(false);
		state = score(state, 0, 61_000);
		expect(winner(state, 61_000)).toBe(0);
		expect(isGoldenPoint(state, 61_000)).toBe(false);
	});
});
