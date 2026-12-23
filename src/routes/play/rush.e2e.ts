import { expect, test } from '@playwright/test';

test('rush: pick a level, count down, then play', async ({ page }) => {
	await page.goto('/play/rush/');
	// Matches both "Normale" (it) and "Normal" (en): the locale follows the browser.
	await page.getByRole('button', { name: /^Normal/ }).click();

	// 3 s countdown, then the hand card shows 8 tappable symbols.
	const hand = page.locator('[data-card="hand"] button');
	await expect(hand).toHaveCount(8, { timeout: 6000 });
	await expect(page.getByRole('timer')).toBeVisible();
	await expect(page.getByRole('group')).toHaveCount(2);
});
