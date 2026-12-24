/** -50 dBFS: anything quieter is the silence before a take starts. */
const SILENCE = 10 ** (-50 / 20);

/**
 * Seconds of silence before the first audible sample of any channel, minus a short lead-in so
 * the attack stays whole. Playing from there makes a sound start right on the tap.
 */
export function onsetSeconds(
	channels: readonly Float32Array[],
	sampleRate: number,
	leadIn = 0.005
): number {
	let first = Infinity;
	for (const data of channels) {
		const i = data.findIndex((v) => Math.abs(v) > SILENCE);
		if (i !== -1 && i < first) first = i;
	}
	return first === Infinity ? 0 : Math.max(0, first / sampleRate - leadIn);
}
