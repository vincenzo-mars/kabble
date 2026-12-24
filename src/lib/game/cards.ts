// Card dealing for the Pila mechanic (Rush, Infinita): see docs/game-design.md.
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

/** First target and hand of a match. */
export function dealFirst(
	pool: readonly number[],
	symbolsPerCard: number,
	random: Random
): { target: Card; hand: Card } {
	const target = shuffle(pool, random).slice(0, symbolsPerCard);
	return { target, hand: dealHand(target, pool, random) };
}
