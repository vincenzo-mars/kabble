import type { SymbolArt } from './symbols';

/**
 * What the layout keeps on screen across pages: the wordmark and the corner drawings.
 * `art` is shuffled once per page load, in the browser, so the drawings stay the same while navigating.
 * `playing` is set by a match (countdown and cards), which hides the wordmark and the corners.
 * `intro` is the home's first look: the wordmark alone in the middle of the screen (`center`), until
 * the home moves it up, at once for a known player (`off`) or slowly on the first visit (`rise`).
 */
export const scene = $state<{
	art: readonly SymbolArt[];
	playing: boolean;
	intro: 'center' | 'rise' | 'off';
}>({
	art: [],
	playing: false,
	intro: 'center'
});

/** Where each part of the page takes its drawings from `scene.art`: no drawing shows up twice. */
export const ART_SLICES = {
	wordmark: [0, 5],
	corners: [5, 15],
	/** Home: the Solo label, Versus, Leaderboard. */
	buttons: [15, 18],
	/** Home, inside Solo: Rush, Infinita. */
	modes: [18, 20],
	levels: [20, 24],
	/** The taped title and the card of every inner page. */
	title: [24, 25],
	card: [25, 26],
	/** The match: the three countdown cards and the time tape. */
	countdown: [26, 29],
	tape: [29, 30],
	/** The end of a match: the score card, the two buttons, the new record tape. */
	result: [30, 34]
} as const;
