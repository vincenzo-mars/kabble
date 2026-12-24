/** Returns a number in [0, 1), like Math.random. Injected so tests can be repeatable. */
export type Random = () => number;

/** Seeded PRNG (mulberry32): the same seed always gives the same sequence. */
export function seeded(seed: number): Random {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Fisher-Yates shuffle into a new array. */
export function shuffle<T>(items: readonly T[], random: Random): T[] {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

export function pick<T>(items: readonly T[], random: Random): T {
	if (items.length === 0) throw new Error('pick: empty list');
	return items[Math.floor(random() * items.length)];
}
