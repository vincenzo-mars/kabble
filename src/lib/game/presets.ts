// Rush levels from docs/game-design.md (placeholder values, tuned by playing).

export const RUSH_LEVELS = ['easy', 'normal', 'hard', 'kareniano'] as const;
export type RushLevel = (typeof RUSH_LEVELS)[number];

export interface RushPreset {
	symbolsPerCard: number;
	poolSize: number;
	durationMs: number;
	freezeMs: number;
}

export const RUSH_PRESETS: Record<RushLevel, RushPreset> = {
	easy: { symbolsPerCard: 6, poolSize: 16, durationMs: 120_000, freezeMs: 1_500 },
	normal: { symbolsPerCard: 8, poolSize: 24, durationMs: 60_000, freezeMs: 2_000 },
	hard: { symbolsPerCard: 10, poolSize: 28, durationMs: 60_000, freezeMs: 2_000 },
	kareniano: { symbolsPerCard: 12, poolSize: 32, durationMs: 30_000, freezeMs: 3_000 }
};

export function isRushLevel(value: string): value is RushLevel {
	return (RUSH_LEVELS as readonly string[]).includes(value);
}
