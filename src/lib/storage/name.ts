// The player's name, kept in the browser (localStorage) next to the best scores.

type KeyValue = Pick<Storage, 'getItem' | 'setItem'>;

const KEY = 'kabble:name';
export const NAME_MAX = 20;

/** Trimmed, 1 to NAME_MAX characters; null otherwise. */
export function cleanName(raw: string): string | null {
	const name = raw.trim();
	return name.length >= 1 && name.length <= NAME_MAX ? name : null;
}

/** Null on the first visit, or when the saved value was edited into something invalid. */
export function readName(storage: KeyValue): string | null {
	const raw = storage.getItem(KEY);
	return raw === null ? null : cleanName(raw);
}

/** Saves the cleaned name and returns it; an invalid one is not saved and returns null. */
export function saveName(storage: KeyValue, raw: string): string | null {
	const name = cleanName(raw);
	if (name !== null) storage.setItem(KEY, name);
	return name;
}
