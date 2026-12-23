// Rush match state: fixed time, most points, a wrong tap freezes. Times are passed in (`now`, ms)
// so the logic stays pure and testable without real timers.
import { dealFirst, dealHand, sharedSymbols, type Card } from './cards';
import type { RushPreset } from './presets';
import { shuffle, type Random } from './random';

export interface RushState {
	readonly preset: RushPreset;
	readonly pool: readonly number[];
	readonly target: Card;
	readonly hand: Card;
	readonly score: number;
	readonly errors: number;
	readonly startedAt: number;
	readonly frozenUntil: number;
}

/** `point`: right symbol; `miss`: wrong symbol, freeze starts; `ignored`: frozen or time is over. */
export type TapResult = 'point' | 'miss' | 'ignored';

/** `symbolCount`: how many symbols exist (ids 0..symbolCount-1); the pool is drawn from them. */
export function startRush(
	preset: RushPreset,
	symbolCount: number,
	now: number,
	random: Random
): RushState {
	if (symbolCount < preset.poolSize) {
		throw new Error(`Only ${symbolCount} symbols for a pool of ${preset.poolSize}`);
	}
	const ids = Array.from({ length: symbolCount }, (_, id) => id);
	const pool = shuffle(ids, random).slice(0, preset.poolSize);
	const { target, hand } = dealFirst(pool, preset.symbolsPerCard, random);
	return { preset, pool, target, hand, score: 0, errors: 0, startedAt: now, frozenUntil: now };
}

export function timeLeft(state: RushState, now: number): number {
	return Math.max(0, state.startedAt + state.preset.durationMs - now);
}

export function isOver(state: RushState, now: number): boolean {
	return timeLeft(state, now) === 0;
}

export function isFrozen(state: RushState, now: number): boolean {
	return now < state.frozenUntil;
}

/** Tap a symbol of the hand. On a point the hand becomes the target and a new hand is dealt. */
export function tap(
	state: RushState,
	symbol: number,
	now: number,
	random: Random
): { state: RushState; result: TapResult } {
	if (isOver(state, now) || isFrozen(state, now)) return { state, result: 'ignored' };

	if (!sharedSymbols(state.hand, state.target).includes(symbol)) {
		const frozenUntil = now + state.preset.freezeMs;
		return { state: { ...state, errors: state.errors + 1, frozenUntil }, result: 'miss' };
	}

	const target = state.hand;
	const hand = dealHand(target, state.pool, random, symbol);
	return { state: { ...state, target, hand, score: state.score + 1 }, result: 'point' };
}
