import { browserStorage } from '#lib/storage/best.ts';
import { readMuted, saveMuted } from '#lib/storage/sound.ts';
import { playTake, setMusic, startAudio, type Sound } from './audio';

/** Starts on; the browser's saved choice is read by initSound, after hydration. */
export const sound = $state({ muted: false });

/** Called once by the layout: reads the saved choice and gets the audio ready. */
export function initSound(): () => void {
	const storage = browserStorage();
	if (storage) sound.muted = readMuted(storage);
	return startAudio();
}

export function setMuted(muted: boolean): void {
	sound.muted = muted;
	const storage = browserStorage();
	if (storage) saveMuted(storage, muted);
}

/**
 * The menu music, wanted on `screen` (the layout: every screen but a match) while the sound is on;
 * `afterMatch` fades it back in slowly. Called inside an effect, it follows the switch too: reading
 * `sound.muted` here subscribes to it.
 */
export function menuMusic(screen: boolean, afterMatch = false): void {
	setMusic(screen && !sound.muted, afterMatch);
}

/** Plays a sound, `delay` seconds from now. Silent when muted or before the first tap. */
export function play(name: Sound, delay = 0): void {
	if (!sound.muted) playTake(name, delay);
}

/** Seconds left at which a timed match starts ticking. */
const TICK_FROM = 5;

/**
 * The clock's last seconds: a tick from 5 down to 2, a different one on the last. Called once per
 * whole second left (a derived value), so each second ticks once.
 */
export function tickDown(seconds: number): void {
	if (seconds < 1 || seconds > TICK_FROM) return;
	play(seconds === 1 ? 'tick-last' : 'tick');
}
