// Draws the app icons (home screen, favicon): a round cardstock card on paper, a handwritten Ka' and
// two sticker symbols, like the game's cards. Rendered by the browser, so it uses the game's font.
// Usage: node scripts/make-icons.js (writes static/icons/ and static/favicon.png)
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'static');
/** @param {string} file @param {string} type */
const dataUrl = (file, type) =>
	`data:${type};base64,${readFileSync(join(root, file)).toString('base64')}`;

const font = dataUrl(
	'node_modules/@fontsource/patrick-hand/files/patrick-hand-latin-400-normal.woff2',
	'font/woff2'
);
/** Lips and green apple: symbols 13 and 14, with their baked sticker edge. @param {number} n */
const sticker = (n) => dataUrl(`src/lib/assets/stickers/${n}.avif`, 'image/avif');

/** `card`: the card's diameter as a share of the icon; maskable icons keep it in the 80% safe zone. */
const ICONS = [
	{ file: 'icons/icon-192.png', size: 192, card: 0.92 },
	{ file: 'icons/icon-512.png', size: 512, card: 0.92 },
	{ file: 'icons/maskable-512.png', size: 512, card: 0.76 },
	{ file: 'icons/apple-touch-icon.png', size: 180, card: 0.8 },
	{ file: 'favicon.png', size: 64, card: 0.96 }
];

/** @param {number} size @param {number} card */
const page = (size, card) => `
	<style>
		@font-face { font-family: hand; src: url(${font}); }
		html, body { margin: 0; }
		/* --color-paper, --color-card, --color-ink from tokens.css. */
		.icon { position: relative; display: grid; place-items: center; width: ${size}px; height: ${size}px; background: #f5efe2; }
		.card {
			position: relative; display: grid; place-items: center; width: ${card * 100}%; aspect-ratio: 1; border-radius: 50%;
			background: radial-gradient(circle at 35% 30%, rgb(255 255 255 / 0.6), transparent 60%), #fffcf5;
			box-shadow: 0 ${size * 0.012}px ${size * 0.03}px rgb(43 42 51 / 0.25), inset 0 0 0 ${Math.max(1, size / 256)}px rgb(43 42 51 / 0.12);
			container-type: inline-size;
		}
		.k { font-family: hand; font-size: 44cqi; line-height: 1; color: #2b2a33; translate: 0 -15cqi; }
		img { position: absolute; }
		.apple { bottom: 12cqi; right: 12cqi; width: 32cqi; height: 32cqi; rotate: 12deg; }
		.lips { bottom: 6cqi; left: 6cqi; width: 50cqi; height: 50cqi; rotate: -10deg; }
	</style>
	<div class="icon"><div class="card">
		<span class="k">Ka'</span>
		<img class="apple" src="${sticker(14)}"><img class="lips" src="${sticker(13)}">
	</div></div>`;

mkdirSync(join(out, 'icons'), { recursive: true });
const browser = await chromium.launch();
const tab = await browser.newPage();
for (const { file, size, card } of ICONS) {
	await tab.setViewportSize({ width: size, height: size });
	await tab.setContent(page(size, card));
	await tab.evaluate(async () => {
		await document.fonts.ready;
		await Promise.all([...document.images].map((img) => img.decode()));
	});
	await tab.locator('.icon').screenshot({ path: join(out, file) });
	console.log(file);
}
await browser.close();
