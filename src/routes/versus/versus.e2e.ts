import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('kabble:name', 'Karen'));
});

test('race: pick a level, count down, then two cards face each other', async ({ page }) => {
	await page.goto('/versus/race/');
	// No Passeggiata in Versus: three levels.
	await expect(page.getByRole('button', { name: /^Stroll|^Passeggiata/ })).toHaveCount(0);
	await page.getByRole('button', { name: /^Original/ }).click();

	// 3 s countdown, then one card of 8 tappable symbols per player, and no clock in a race.
	await expect(page.locator('[data-card="bottom"] button')).toHaveCount(8, { timeout: 6000 });
	await expect(page.locator('[data-card="top"] button')).toHaveCount(8);
	await expect(page.getByRole('group', { name: "Karen's card" })).toBeVisible();
	await expect(page.getByRole('group', { name: "Guest's card" })).toBeVisible();
	await expect(page.getByRole('timer')).toHaveCount(0);
});

test('timed: the shared clock sits on the tape', async ({ page }) => {
	await page.goto('/versus/timed/');
	await page.getByRole('button', { name: /^Easy/ }).click();
	await expect(page.locator('[data-card="bottom"] button')).toHaveCount(6, { timeout: 6000 });
	await expect(page.getByRole('timer')).toBeVisible();
});

test('a point changes only the scorer card', async ({ page }) => {
	await page.goto('/versus/race/');
	await page.getByRole('button', { name: /^Original/ }).click();
	const bottom = page.locator('[data-card="bottom"]');
	const top = page.locator('[data-card="top"]');
	await expect(bottom.locator('button')).toHaveCount(8, { timeout: 6000 });

	const names = (card: typeof top) =>
		card.locator('img').evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).alt));
	const before = await names(top);
	const mine = await names(bottom);
	const shared = mine.find((name) => before.includes(name))!;
	await bottom.getByRole('button', { name: shared, exact: true }).click();

	await expect(page.getByLabel("Karen's points")).toHaveText('1');
	expect(await names(top)).toEqual(before);
});
