import { expect, test } from '@playwright/test';

test('home shows the menu', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('h1')).toBeVisible();
	await expect(page.getByRole('navigation').getByRole('link')).toHaveCount(5);
});

test('deep link to a dynamic route opens directly', async ({ page }) => {
	await page.goto('/play/TEST/');
	await expect(page.locator('h1')).toContainText('TEST');
});
