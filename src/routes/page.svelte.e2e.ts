import { expect, test } from '@playwright/test';

test('home asks the name first, then greets with it', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1, name: "What's your name?" })).toBeVisible();
	const done = page.getByRole('button', { name: 'Done' });
	await expect(done).toBeDisabled();
	await page.getByRole('textbox', { name: "What's your name?" }).fill('  Karen ');
	await done.click();
	await expect(page.getByRole('button', { name: /^Hey Karen,/ })).toBeVisible();
	await page.reload();
	await expect(page.getByRole('button', { name: /^Hey Karen,/ })).toBeVisible();
});

test.describe('with a name', () => {
	test.beforeEach(async ({ page }) => {
		await page.addInitScript(() => localStorage.setItem('kabble:name', 'Karen'));
	});

	test('home shows the menu', async ({ page }) => {
		await page.goto('/');
		// The wordmark's letters are decorative; the name is read once from hidden text.
		await expect(page.getByRole('heading', { level: 1, name: "Ka'bble" })).toBeVisible();
		// Solo holds Rush and Endless, Versus holds Race and Timed; Leaderboard is coming soon.
		await expect(page.getByRole('heading', { level: 2, name: 'Solo' })).toBeVisible();
		await expect(page.getByRole('heading', { level: 2, name: 'Versus' })).toBeVisible();
		await expect(page.getByRole('navigation').getByRole('link')).toHaveCount(4);
		await expect(page.locator('[aria-disabled="true"]')).toHaveCount(1);
		// Settings are hidden for now: the language follows the browser.
		await expect(page.getByRole('link', { name: 'Settings' })).toHaveCount(0);
		await page.getByRole('link', { name: /^Endless/ }).click();
		await expect(page.getByRole('heading', { level: 1, name: 'Endless' })).toBeVisible();
	});

	test('tapping the greeting changes the name', async ({ page }) => {
		await page.goto('/');
		await page.getByRole('button', { name: /^Hey Karen,/ }).click();
		await expect(page.getByRole('textbox')).toHaveValue('Karen');
		await page.getByRole('textbox').fill('K');
		await page.getByRole('textbox').press('Enter');
		await expect(page.getByRole('button', { name: /^Hey K,/ })).toBeVisible();
	});
});

test('the sound switch remembers the choice', async ({ page }) => {
	await page.goto('/');
	const toggle = page.getByRole('button', { name: 'Sound' });
	await expect(toggle).toHaveAttribute('aria-pressed', 'true');
	await toggle.click();
	await expect(toggle).toHaveAttribute('aria-pressed', 'false');
	await page.reload();
	await expect(page.getByRole('button', { name: 'Sound' })).toHaveAttribute(
		'aria-pressed',
		'false'
	);
});

test('deep link to a dynamic route opens directly', async ({ page }) => {
	await page.goto('/play/TEST/');
	await expect(page.locator('h1')).toContainText('TEST');
});
