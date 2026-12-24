// Bakes the die-cut sticker edge and its soft shadow into the symbol images, so the cards draw
// them without a CSS filter (filters were most of the raster work during a match).
// Input: plain web copies (see src/lib/assets/README.md), never already baked ones: baking twice
// doubles the edge. Output: square AVIFs, the drawing's 1em box plus MARGIN em per side.
// Usage: node scripts/bake-stickers.js <out-dir> <plain.avif>...
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { chromium } from 'playwright';

/** The drawing's box in px: the web copies' longest side. */
const EM = 320;
/** Room per side for the edge and the shadow, in em: kept in sync with STICKER_MARGIN (symbols.ts). */
const MARGIN = 0.16;
/** The edge Card.svelte used to draw: --color-sticker, then a shadow in --color-ink at 25%. */
const FILTER = [
	'drop-shadow(0.04em 0 0 #ffffff)',
	'drop-shadow(-0.04em 0 0 #ffffff)',
	'drop-shadow(0 0.04em 0 #ffffff)',
	'drop-shadow(0 -0.04em 0 #ffffff)',
	'drop-shadow(0 0.04em 0.05em rgb(43 42 51 / 0.25))'
].join(' ');

const [outDir, ...inputs] = process.argv.slice(2);
if (!outDir || inputs.length === 0) {
	console.error('Usage: node scripts/bake-stickers.js <out-dir> <plain.avif>...');
	process.exit(1);
}

const side = Math.round(EM * (1 + 2 * MARGIN));
const work = mkdtempSync(join(tmpdir(), 'bake-stickers-'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: side, height: side } });

for (const input of inputs) {
	const data = readFileSync(input).toString('base64');
	await page.setContent(`
		<style>
			html, body { margin: 0; background: transparent; }
			#box { display: grid; place-items: center; width: ${side}px; height: ${side}px; font-size: ${EM}px; }
			img { display: block; width: 1em; height: 1em; object-fit: contain; filter: ${FILTER}; }
		</style>
		<div id="box"><img src="data:image/avif;base64,${data}"></div>`);
	await page.locator('img').evaluate((img) => /** @type {HTMLImageElement} */ (img).decode());
	const png = join(work, basename(input, '.avif') + '.png');
	await page.locator('#box').screenshot({ path: png, omitBackground: true });
	execFileSync('sips', ['-s', 'format', 'avif', png, '--out', join(outDir, basename(input))], {
		stdio: 'ignore'
	});
	console.log(basename(input));
}

await browser.close();
