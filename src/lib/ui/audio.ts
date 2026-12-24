// The sound files, the menu music and the Web Audio graph that plays them. Plain caches, not
// reactive state: the on/off switch lives in sound.svelte.ts.
import menuMusic from '../assets/music/menu.mp3?url';
import { onsetSeconds } from './onset';

export type Sound =
	'click' | 'correct' | 'deal' | 'wrong' | 'shuffle' | 'tick' | 'tick-last' | 'time-up' | 'record';

/** Volume per sound, 1 = as exported. The new card stays under the found one. */
const GAIN: Partial<Record<Sound, number>> = { deal: 0.25, shuffle: 0.5 };
/** Playback speed per sound, 1 = as exported (slower also lowers the pitch a little). */
const RATE: Partial<Record<Sound, number>> = { shuffle: 0.88 };

/**
 * The menu music, a 48 s loop. Quiet: the master sits at -14 dBFS, 0.25 brings it near -26,
 * under the sounds. The short fades only spare a click when it starts or stops.
 */
const MUSIC = {
	url: menuMusic,
	loopSeconds: 48,
	gain: 0.25,
	fadeIn: 0.15,
	/** Back from a match: the menus come back in slowly, after the time-up sound. */
	fadeBack: 3,
	fadeOut: 0.3
};

/** Every file by sound: `correct-2.mp3` is the second take of `correct`, picked at random. */
const FILES = import.meta.glob<string>('../assets/audio/*.mp3', {
	eager: true,
	query: '?url',
	import: 'default'
});
const TAKES = new Map<string, string[]>();
for (const [path, url] of Object.entries(FILES)) {
	const name = (path.split('/').pop() ?? '').replace(/(-\d+)?\.mp3$/, '');
	TAKES.set(name, [...(TAKES.get(name) ?? []), url]);
}

let context: AudioContext | null = null;
const bytes = new Map<string, Promise<ArrayBuffer>>();
const decoded = new Map<string, { buffer: AudioBuffer; onset: number }>();
const lastTake = new Map<Sound, number>();

/** The decoded loop, from its first sound; where it was left; whether it should play; what plays. */
let musicLoop: { buffer: AudioBuffer; start: number } | null = null;
let musicPosition = 0;
let musicWanted = false;
let musicFadeIn = MUSIC.fadeIn;
let musicPlaying: {
	source: AudioBufferSourceNode;
	gain: GainNode;
	startedAt: number;
	from: number;
} | null = null;

function fetchBytes(url: string): Promise<ArrayBuffer> {
	let pending = bytes.get(url);
	if (!pending) {
		pending = fetch(url).then((response) => {
			if (!response.ok) throw new Error(`${response.status} ${url}`);
			return response.arrayBuffer();
		});
		bytes.set(url, pending);
	}
	return pending;
}

function channelsOf(buffer: AudioBuffer): Float32Array[] {
	return Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
}

async function decodeAll(audio: AudioContext): Promise<void> {
	for (const url of [...TAKES.values()].flat()) {
		try {
			const buffer = await audio.decodeAudioData(await fetchBytes(url));
			decoded.set(url, { buffer, onset: onsetSeconds(channelsOf(buffer), buffer.sampleRate) });
		} catch (error) {
			console.error(`Sound ${url} failed to load, it stays silent`, error);
		}
	}
	// The music last: the sounds are small and needed at once.
	try {
		const buffer = await audio.decodeAudioData(await fetchBytes(MUSIC.url));
		// MP3 files open with the encoder's silence (46 ms here): the loop starts on the first sound.
		musicLoop = { buffer, start: onsetSeconds(channelsOf(buffer), buffer.sampleRate, 0) };
		syncMusic();
	} catch (error) {
		console.error('The menu music failed to load, the menus stay quiet', error);
	}
}

/** Starts or stops the loop to match `musicWanted`, picking up where it was left. */
function syncMusic(): void {
	if (!context || context.state !== 'running') return;
	const now = context.currentTime;
	if (musicWanted && !musicPlaying && musicLoop) {
		const { buffer, start } = musicLoop;
		const source = context.createBufferSource();
		source.buffer = buffer;
		source.loop = true;
		source.loopStart = start;
		// The exported file may run past the loop (a safety tail) or, as MP3, stop a little short of it.
		source.loopEnd = Math.min(start + MUSIC.loopSeconds, buffer.duration);
		const gain = context.createGain();
		gain.gain.setValueAtTime(0, now);
		gain.gain.linearRampToValueAtTime(MUSIC.gain, now + musicFadeIn);
		source.connect(gain).connect(context.destination);
		source.start(now, start + musicPosition);
		musicPlaying = { source, gain, startedAt: now, from: musicPosition };
	} else if (!musicWanted && musicPlaying) {
		const { source, gain, startedAt, from } = musicPlaying;
		const length = source.loopEnd - source.loopStart;
		musicPosition = (from + now - startedAt) % length;
		gain.gain.cancelScheduledValues(now);
		gain.gain.setValueAtTime(gain.gain.value, now);
		gain.gain.linearRampToValueAtTime(0, now + MUSIC.fadeOut);
		source.stop(now + MUSIC.fadeOut);
		musicPlaying = null;
	}
}

/**
 * The menus want their music: on until a match starts or the sound is switched off.
 * `afterMatch` brings it back in slowly instead of at once.
 */
export function setMusic(on: boolean, afterMatch = false): void {
	musicWanted = on;
	musicFadeIn = afterMatch ? MUSIC.fadeBack : MUSIC.fadeIn;
	syncMusic();
}

function resume(audio: AudioContext): void {
	audio
		.resume()
		.then(syncMusic)
		.catch((error: unknown) => console.error('Audio could not resume', error));
}

/**
 * Browsers only let a page make sound after a tap or a key (autoplay policy): the first one
 * creates the audio context and decodes the files; later ones resume it if the system paused it.
 */
function wake(): void {
	if (!context) {
		// iPhone: follow the silent switch and leave the player's music playing.
		const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
		if (session) session.type = 'ambient';
		context = new AudioContext();
		void decodeAll(context);
	}
	if (context.state === 'suspended') resume(context);
}

/** Silent while the page is hidden (another tab, the phone's home screen); back on return. */
function onVisibility(): void {
	if (!context) return;
	if (document.hidden) {
		context.suspend().catch((error: unknown) => console.error('Audio could not pause', error));
	} else {
		resume(context);
	}
}

/** Preloads the files once the page has settled, and waits for a first tap or key to wake the audio. */
export function startAudio(): () => void {
	// After the title has spelled itself out: the first paint and its animations come first.
	const prefetch = setTimeout(() => {
		for (const url of [...[...TAKES.values()].flat(), MUSIC.url]) {
			fetchBytes(url).catch((error: unknown) => console.error(`Sound ${url} failed`, error));
		}
	}, 2500);
	const options = { capture: true };
	window.addEventListener('pointerdown', wake, options);
	window.addEventListener('keydown', wake, options);
	document.addEventListener('visibilitychange', onVisibility);
	return () => {
		clearTimeout(prefetch);
		window.removeEventListener('pointerdown', wake, options);
		window.removeEventListener('keydown', wake, options);
		document.removeEventListener('visibilitychange', onVisibility);
	};
}

/** A random take, never the same one twice in a row: repeated sounds tire quickly. */
function pickTake(name: Sound, count: number): number {
	const last = lastTake.get(name);
	let take = Math.floor(Math.random() * count);
	if (count > 1 && take === last) take = (take + 1) % count;
	lastTake.set(name, take);
	return take;
}

/** Plays a take of a sound, `delay` seconds from now. Silent before the first tap. */
export function playTake(name: Sound, delay = 0): void {
	if (!context || context.state !== 'running') return;
	const urls = TAKES.get(name);
	if (!urls) return;
	const take = decoded.get(urls[pickTake(name, urls.length)]);
	if (!take) return;
	const source = context.createBufferSource();
	source.buffer = take.buffer;
	source.playbackRate.value = RATE[name] ?? 1;
	const gain = context.createGain();
	gain.gain.value = GAIN[name] ?? 1;
	source.connect(gain).connect(context.destination);
	source.start(context.currentTime + delay, take.onset);
}
