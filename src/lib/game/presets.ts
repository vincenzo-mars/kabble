// Pila presets (Rush and Infinita) from docs/game-design.md (placeholder values, tuned by playing).

export const LEVELS = ['stroll', 'easy', 'original', 'kareniano'] as const;
export type Level = (typeof LEVELS)[number];

export const PILA_MODES = ['rush', 'infinita'] as const;
export type PilaMode = (typeof PILA_MODES)[number];

/**
 * One clock for both modes: the match starts with `startMs`, each point adds `bonusMs`, and the
 * time left never goes above `capMs`. Rush is the case with no bonus.
 */
export interface PilaPreset {
	symbolsPerCard: number;
	poolSize: number;
	freezeMs: number;
	startMs: number;
	bonusMs: number;
	capMs: number;
}

function rush(symbolsPerCard: number, poolSize: number, durationMs: number, freezeMs: number) {
	return { symbolsPerCard, poolSize, freezeMs, startMs: durationMs, bonusMs: 0, capMs: durationMs };
}

/**
 * Infinita: every level starts at 5 s, gives back 2 s a point (Kareniano 3 s), never holds more
 * than 10 s, and freezes a wrong tap for 1 s.
 */
function infinita(symbolsPerCard: number, poolSize: number, bonusMs = 2_000) {
	return {
		symbolsPerCard,
		poolSize,
		freezeMs: 1_000,
		startMs: 5_000,
		bonusMs,
		capMs: 10_000
	};
}

export const PRESETS: Record<PilaMode, Record<Level, PilaPreset>> = {
	rush: {
		stroll: rush(4, 12, 90_000, 1_500),
		easy: rush(6, 16, 120_000, 1_500),
		original: rush(8, 24, 60_000, 2_000),
		kareniano: rush(10, 32, 30_000, 3_000)
	},
	infinita: {
		stroll: infinita(4, 12),
		easy: infinita(6, 16),
		original: infinita(8, 24),
		kareniano: infinita(10, 32, 3_000)
	}
};

export function isPilaMode(value: string): value is PilaMode {
	return (PILA_MODES as readonly string[]).includes(value);
}

/** Versus has no Passeggiata: the `k` rule has no value for 4 symbols. */
export const VERSUS_LEVELS = ['easy', 'original', 'kareniano'] as const;
export type VersusLevel = (typeof VERSUS_LEVELS)[number];

/** Corsa (`race`): first to `points`. A tempo (`timed`): most points in `durationMs`. */
export const VERSUS_MODES = ['race', 'timed'] as const;
export type VersusMode = (typeof VERSUS_MODES)[number];

export type VersusEnd = { kind: 'points'; points: number } | { kind: 'time'; durationMs: number };

export interface VersusPreset {
	symbolsPerCard: number;
	poolSize: number;
	freezeMs: number;
	end: VersusEnd;
}

/** The same goal for every level. */
export const VERSUS_END = {
	race: { kind: 'points', points: 10 },
	timed: { kind: 'time', durationMs: 60_000 }
} as const satisfies Record<VersusMode, VersusEnd>;

function versus(mode: VersusMode, symbolsPerCard: number, poolSize: number): VersusPreset {
	return { symbolsPerCard, poolSize, freezeMs: 2_000, end: VERSUS_END[mode] };
}

export const VERSUS_PRESETS: Record<VersusMode, Record<VersusLevel, VersusPreset>> = {
	race: {
		easy: versus('race', 6, 16),
		original: versus('race', 8, 24),
		kareniano: versus('race', 10, 32)
	},
	timed: {
		easy: versus('timed', 6, 16),
		original: versus('timed', 8, 24),
		kareniano: versus('timed', 10, 32)
	}
};

export function isVersusMode(value: string): value is VersusMode {
	return (VERSUS_MODES as readonly string[]).includes(value);
}
