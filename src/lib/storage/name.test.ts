import { describe, expect, it } from 'vitest';
import { cleanName, NAME_MAX, readName, saveName } from './name';

function memoryStorage() {
	const data = new Map<string, string>();
	return {
		getItem: (k: string) => data.get(k) ?? null,
		setItem: (k: string, v: string) => void data.set(k, v)
	};
}

describe('name', () => {
	it('trims and keeps 1 to NAME_MAX characters', () => {
		expect(cleanName('  Karen ')).toBe('Karen');
		expect(cleanName('   ')).toBeNull();
		expect(cleanName('x'.repeat(NAME_MAX))).toHaveLength(NAME_MAX);
		expect(cleanName('x'.repeat(NAME_MAX + 1))).toBeNull();
	});

	it('is missing at first, then remembers the saved name', () => {
		const storage = memoryStorage();
		expect(readName(storage)).toBeNull();
		expect(saveName(storage, ' Karen ')).toBe('Karen');
		expect(readName(storage)).toBe('Karen');
	});

	it('never saves an empty name over a good one', () => {
		const storage = memoryStorage();
		saveName(storage, 'Karen');
		expect(saveName(storage, '  ')).toBeNull();
		expect(readName(storage)).toBe('Karen');
	});
});
