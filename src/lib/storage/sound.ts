// Sound on or off, kept in the browser (localStorage) next to the best scores.

type KeyValue = Pick<Storage, 'getItem' | 'setItem'>;

const KEY = 'kabble:muted';

/** Sound is on unless the player turned it off. */
export function readMuted(storage: KeyValue): boolean {
	return storage.getItem(KEY) === 'true';
}

export function saveMuted(storage: KeyValue, muted: boolean): void {
	storage.setItem(KEY, String(muted));
}
