import { describe, expect, it } from 'vitest';
import { isAppleMobile } from './install';

describe('isAppleMobile', () => {
	it('knows iPhone and iPad Safari, iPadOS included', () => {
		expect(isAppleMobile('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 5)).toBe(true);
		expect(isAppleMobile('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe(true);
	});

	it('leaves out a Mac and Android', () => {
		expect(isAppleMobile('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe(false);
		expect(isAppleMobile('Mozilla/5.0 (Linux; Android 15; Pixel 9)', 5)).toBe(false);
	});
});
