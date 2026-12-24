import { describe, expect, it } from 'vitest';
import { readBest, saveBest } from './best';

function memoryStorage() {
	const data = new Map<string, string>();
	return {
		getItem: (k: string) => data.get(k) ?? null,
		setItem: (k: string, v: string) => void data.set(k, v)
	};
}

describe('best score', () => {
	it('is empty at first, then keeps only improvements', () => {
		const storage = memoryStorage();
		expect(readBest(storage, 'rush', 'normal')).toBeNull();
		expect(saveBest(storage, 'rush', 'normal', 5)).toBe(true);
		expect(saveBest(storage, 'rush', 'normal', 3)).toBe(false);
		expect(saveBest(storage, 'rush', 'normal', 5)).toBe(false);
		expect(saveBest(storage, 'rush', 'normal', 7)).toBe(true);
		expect(readBest(storage, 'rush', 'normal')).toBe(7);
	});

	it('never counts 0 as a record', () => {
		const storage = memoryStorage();
		expect(saveBest(storage, 'rush', 'easy', 0)).toBe(false);
		expect(readBest(storage, 'rush', 'easy')).toBeNull();
	});

	it('keeps levels apart and ignores corrupted values', () => {
		const storage = memoryStorage();
		saveBest(storage, 'rush', 'easy', 9);
		expect(readBest(storage, 'rush', 'hard')).toBeNull();
		storage.setItem('kabble:best:rush:hard', 'oops');
		expect(readBest(storage, 'rush', 'hard')).toBeNull();
	});
});
