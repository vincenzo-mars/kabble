// Card dealing for Pila (Rush, Infinita) and Versus: see docs/game-design.md.
import { pick, shuffle, type Random } from './random';

/** A card is a list of symbol ids. */
export type Card = readonly number[];

/** Pila needs the target plus n - 1 symbols outside it. */
export function minPilaPool(symbolsPerCard: number): number {
	return 2 * symbolsPerCard - 1;
}

export function sharedSymbols(a: Card, b: Card): number[] {
	return a.filter((symbol) => b.includes(symbol));
}

/**
 * A new hand for the given target: exactly one symbol in common with it, never `excluded`
 * (the symbol just found).
 */
export function dealHand(
	target: Card,
	pool: readonly number[],
	random: Random,
	excluded?: number
): Card {
	const n = target.length;
	if (pool.length < minPilaPool(n)) {
		throw new Error(`Pool of ${pool.length} too small for ${n} symbols per card`);
	}
	const shared = pick(
		target.filter((symbol) => symbol !== excluded),
		random
	);
	const outside = shuffle(
		pool.filter((symbol) => !target.includes(symbol)),
		random
	);
	return shuffle([shared, ...outside.slice(0, n - 1)], random);
}

/** Versus: how many symbols the scorer's new card may repeat from their previous card. */
export function maxVersusRepeats(symbolsPerCard: number): number {
	return symbolsPerCard >= 10 ? 1 : 0;
}

/** Versus needs the opponent's card, the scorer's previous card and the fresh symbols. */
export function minVersusPool(symbolsPerCard: number): number {
	return 3 * symbolsPerCard - 2 - maxVersusRepeats(symbolsPerCard);
}

/**
 * Versus: the scorer's new card. Exactly one symbol in common with the opponent's card, never
 * `found`, and at most `maxVersusRepeats` symbols from the scorer's previous card.
 */
export function dealVersus(
	opponent: Card,
	previous: Card,
	pool: readonly number[],
	random: Random,
	found: number
): Card {
	const n = opponent.length;
	if (pool.length < minVersusPool(n)) {
		throw new Error(`Pool of ${pool.length} too small for ${n} symbols per card`);
	}
	const shared = pick(
		opponent.filter((symbol) => symbol !== found),
		random
	);
	const outside = shuffle(
		pool.filter((symbol) => !opponent.includes(symbol)),
		random
	);
	const rest: number[] = [];
	let repeats = 0;
	for (const symbol of outside) {
		if (rest.length === n - 1) break;
		if (previous.includes(symbol)) {
			if (repeats === maxVersusRepeats(n)) continue;
			repeats++;
		}
		rest.push(symbol);
	}
	return shuffle([shared, ...rest], random);
}

/** First target and hand of a match. */
export function dealFirst(
	pool: readonly number[],
	symbolsPerCard: number,
	random: Random
): { target: Card; hand: Card } {
	const target = shuffle(pool, random).slice(0, symbolsPerCard);
	return { target, hand: dealHand(target, pool, random) };
}
