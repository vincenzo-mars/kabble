import type { TransitionConfig } from 'svelte/transition';

/** Damped spring, 0 to 1 with a soft overshoot (about 15%). Same curve as --ease-spring in tokens.css. */
export function springOut(t: number): number {
	return t >= 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(9 * t);
}

interface PaperInParams {
	/** Start offsets as CSS lengths, e.g. '110%' of the element's own size. */
	x?: string;
	y?: string;
	/** Extra rotation at the start, in degrees: settles to 0, like a sheet tossed on a table. */
	rotate?: number;
	fade?: boolean;
	duration?: number;
	/** Wait before moving, in ms: cards dealt one after the other. */
	delay?: number;
}

/** A card landing on the table. Uses `transform`, so a resting tilt belongs on the CSS `rotate` property. */
export function paperIn(
	_node: Element,
	{ x = '0px', y = '0px', rotate = 0, fade = false, duration = 300, delay = 0 }: PaperInParams = {}
): TransitionConfig {
	return {
		duration,
		delay,
		easing: springOut,
		css: (t, u) =>
			`transform: translate(calc(${u} * ${x}), calc(${u} * ${y})) rotate(${u * rotate}deg);` +
			(fade ? `opacity: ${Math.min(1, t * 3)}` : '')
	};
}

interface DiscardParams {
	/** End offset as a CSS length, e.g. '130vw' to leave the screen to the right. */
	x: string;
	/** Rotation at the end, in degrees. */
	rotate: number;
	duration?: number;
}

/** A card thrown off the pile: accelerates away, spinning and lifting a little. */
export function discard(
	_node: Element,
	{ x, rotate, duration = 450 }: DiscardParams
): TransitionConfig {
	return {
		duration,
		// Outros run t from 1 to 0: this curve makes u = elapsed^3, a throw that speeds up.
		easing: (t) => 1 - (1 - t) ** 3,
		css: (_t, u) =>
			`transform: translate(calc(${u} * ${x}), calc(${u} * -12vh)) rotate(${u * rotate}deg)`
	};
}

/** A small random tilt, so no two cards sit perfectly straight. */
export function tilt(random: () => number = Math.random, max = 2): number {
	return (random() * 2 - 1) * max;
}

/** Countdown cards, top of the pile first: each second the top one is thrown away. */
export const COUNTDOWN_CARDS = [3, 2, 1];
