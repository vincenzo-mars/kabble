import { describe, expect, it } from 'vitest';
import { readMuted, saveMuted } from './sound';

function memoryStorage() {
	const data = new Map<string, string>();
	return {
		getItem: (k: string) => data.get(k) ?? null,
		setItem: (k: string, v: string) => void data.set(k, v)
	};
}

describe('muted', () => {
	it('is off at first, then remembers the choice', () => {
		const storage = memoryStorage();
		expect(readMuted(storage)).toBe(false);
		saveMuted(storage, true);
		expect(readMuted(storage)).toBe(true);
		saveMuted(storage, false);
		expect(readMuted(storage)).toBe(false);
	});

	it('treats corrupted values as sound on', () => {
		const storage = memoryStorage();
		storage.setItem('kabble:muted', 'oops');
		expect(readMuted(storage)).toBe(false);
	});
});
