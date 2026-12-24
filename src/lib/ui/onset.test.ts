import { describe, expect, it } from 'vitest';
import { onsetSeconds } from './onset';

describe('onsetSeconds', () => {
	it('skips the leading silence, keeping a short lead-in', () => {
		const data = new Float32Array(1000);
		data[500] = 0.5;
		expect(onsetSeconds([data], 1000)).toBeCloseTo(0.495);
	});

	it('takes the earliest channel', () => {
		const left = new Float32Array(1000);
		const right = new Float32Array(1000);
		left[800] = 0.5;
		right[300] = -0.5;
		expect(onsetSeconds([left, right], 1000, 0)).toBeCloseTo(0.3);
	});

	it('ignores noise under -50 dBFS and never goes below zero', () => {
		const data = new Float32Array(1000).fill(0.001);
		data[2] = 0.5;
		expect(onsetSeconds([data], 1000)).toBe(0);
		expect(onsetSeconds([new Float32Array(10)], 1000)).toBe(0);
	});
});
