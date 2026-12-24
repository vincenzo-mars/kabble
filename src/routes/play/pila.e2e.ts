import { expect, test } from '@playwright/test';

test('rush: pick a level, count down, then play', async ({ page }) => {
	await page.goto('/play/rush/');
	// Matches both "Originale" (it) and "Original" (en): the locale follows the browser.
	await page.getByRole('button', { name: /^Original/ }).click();

	// 3 s countdown, then the hand card shows 8 tappable symbols.
	const hand = page.locator('[data-card="hand"] button');
	await expect(hand).toHaveCount(8, { timeout: 6000 });
	await expect(page.getByRole('timer')).toBeVisible();
	await expect(page.getByRole('group')).toHaveCount(2);
});

test('infinita: pick a level, count down, then play with a short clock', async ({ page }) => {
	await page.goto('/play/infinita/');
	await page.getByRole('button', { name: /^Original/ }).click();

	const hand = page.locator('[data-card="hand"] button');
	await expect(hand).toHaveCount(8, { timeout: 6000 });
	// Infinita starts at 5 s: without points the match is over within seconds.
	await expect(page.getByRole('timer')).toHaveText(/[1-5]/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Time's up/, { timeout: 7000 });
});

test('leaving a match throws it away and goes back to the levels', async ({ page }) => {
	await page.goto('/play/rush/');
	await page.getByRole('button', { name: /^Original/ }).click();
	await expect(page.locator('[data-card="hand"] button')).toHaveCount(8, { timeout: 6000 });

	await page.getByRole('button', { name: /Leave the match|Esci dalla partita/ }).click();
	await expect(page.getByRole('button', { name: /^Original/ })).toBeVisible();
	// No result screen and no record saved.
	await expect(page.getByText(/Record|Best/)).toHaveCount(0);
});
