// Versus match state: two players on one screen, each with their own pile. The symbol to find
// is the one shared by the two cards; on a point only the scorer's card changes. Times are passed
// in (`now`, ms) so the logic stays pure and testable without real timers.
import { dealHand, dealVersus, sharedSymbols, type Card } from './cards';
import type { VersusPreset } from './presets';
import { shuffle, type Random } from './random';

/** 0 holds the bottom half (the saved name), 1 the top half (the guest). */
export type Player = 0 | 1;

/** Two players, one value each. */
export type Pair<T> = readonly [T, T];

/**
 * A tap on the symbol just taken by the opponent, within this window, is a near-simultaneous
 * right tap: ignored, no freeze (placeholder value).
 */
export const SIMULTANEOUS_MS = 300;

export interface VersusState {
	readonly preset: VersusPreset;
	readonly pool: readonly number[];
	readonly cards: Pair<Card>;
	readonly scores: Pair<number>;
	readonly frozenUntil: Pair<number>;
	readonly startedAt: number;
	/** The last point, to forgive the opponent's near-simultaneous tap on the same symbol. */
	readonly lastPoint: { readonly symbol: number; readonly at: number } | null;
	/** Set by the winning point; a timed match with a leader at time out is over without it. */
	readonly winner: Player | null;
}

/** `point`: right symbol; `miss`: wrong symbol, freeze starts; `ignored`: frozen, late or over. */
export type VersusTapResult = 'point' | 'miss' | 'ignored';

/** `symbolCount`: how many symbols exist (ids 0..symbolCount-1); the pool is drawn from them. */
export function startVersus(
	preset: VersusPreset,
	symbolCount: number,
	now: number,
	random: Random
): VersusState {
	if (symbolCount < preset.poolSize) {
		throw new Error(`Only ${symbolCount} symbols for a pool of ${preset.poolSize}`);
	}
	const ids = Array.from({ length: symbolCount }, (_, id) => id);
	const pool = shuffle(ids, random).slice(0, preset.poolSize);
	const top = shuffle(pool, random).slice(0, preset.symbolsPerCard);
	const bottom = dealHand(top, pool, random);
	return {
		preset,
		pool,
		cards: [bottom, top],
		scores: [0, 0],
		frozenUntil: [now, now],
		startedAt: now,
		lastPoint: null,
		winner: null
	};
}

/** Time left in a timed match (0 in overtime); null in a race. */
export function timeLeft(state: VersusState, now: number): number | null {
	const { end } = state.preset;
	if (end.kind !== 'time') return null;
	return Math.max(0, state.startedAt + end.durationMs - now);
}

/** Time is up with a tie: the next point wins. */
export function isGoldenPoint(state: VersusState, now: number): boolean {
	const [a, b] = state.scores;
	return state.winner === null && timeLeft(state, now) === 0 && a === b;
}

export function winner(state: VersusState, now: number): Player | null {
	if (state.winner !== null) return state.winner;
	const [a, b] = state.scores;
	if (timeLeft(state, now) !== 0 || a === b) return null;
	return a > b ? 0 : 1;
}

export function isOver(state: VersusState, now: number): boolean {
	return winner(state, now) !== null;
}

export function opponentOf(player: Player): Player {
	return player === 0 ? 1 : 0;
}

export function isFrozen(state: VersusState, player: Player, now: number): boolean {
	return now < state.frozenUntil[player];
}

/** The pair with `player`'s value changed. */
export function setPair<T>(pair: Pair<T>, player: Player, value: T): Pair<T> {
	return player === 0 ? [value, pair[1]] : [pair[0], value];
}

/** Tap a symbol of `player`'s card. On a point the scorer gets a new card; the opponent's stays. */
export function tap(
	state: VersusState,
	player: Player,
	symbol: number,
	now: number,
	random: Random
): { state: VersusState; result: VersusTapResult } {
	if (isOver(state, now) || isFrozen(state, player, now)) return { state, result: 'ignored' };

	const opponent = opponentOf(player);
	const mine = state.cards[player];
	const theirs = state.cards[opponent];

	if (!sharedSymbols(mine, theirs).includes(symbol)) {
		const late = state.lastPoint;
		if (late && late.symbol === symbol && now - late.at < SIMULTANEOUS_MS) {
			return { state, result: 'ignored' };
		}
		const frozenUntil = setPair(state.frozenUntil, player, now + state.preset.freezeMs);
		return { state: { ...state, frozenUntil }, result: 'miss' };
	}

	const score = state.scores[player] + 1;
	const scores = setPair(state.scores, player, score);
	const { end } = state.preset;
	const wins =
		(end.kind === 'points' && score >= end.points) ||
		(end.kind === 'time' && timeLeft(state, now) === 0);
	// The winner's pile is over: no new card.
	const cards = wins
		? state.cards
		: setPair(state.cards, player, dealVersus(theirs, mine, state.pool, random, symbol));
	return {
		state: {
			...state,
			cards,
			scores,
			lastPoint: { symbol, at: now },
			winner: wins ? player : null
		},
		result: 'point'
	};
}
