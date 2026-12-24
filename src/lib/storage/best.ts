// Personal best per mode and level, kept in the browser (localStorage) until the online leaderboard.

type KeyValue = Pick<Storage, 'getItem' | 'setItem'>;

const key = (mode: string, level: string) => `kabble:best:${mode}:${level}`;

export function readBest(storage: KeyValue, mode: string, level: string): number | null {
	const raw = storage.getItem(key(mode, level));
	const value = raw === null ? NaN : Number(raw);
	return Number.isFinite(value) ? value : null;
}

/** Saves the score if it beats the best; returns true on a new best. A 0 is never a record. */
export function saveBest(storage: KeyValue, mode: string, level: string, score: number): boolean {
	if (score <= 0) return false;
	const best = readBest(storage, mode, level);
	if (best !== null && score <= best) return false;
	storage.setItem(key(mode, level), String(score));
	return true;
}

/** localStorage can be missing or throw (privacy modes, disabled storage). */
export function browserStorage(): KeyValue | null {
	try {
		return window.localStorage;
	} catch (error) {
		console.warn('localStorage unavailable, best scores are not kept', error);
		return null;
	}
}
