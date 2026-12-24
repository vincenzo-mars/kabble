# assets

Images and audio imported by the app (bundled by Vite). Licensed CC BY-NC 4.0, not MIT: see `assets/LICENSE`.

`symbols/<n>.avif`: web copies of `assets/symbols/<n>.png` (never edited), longest side 320px:
`sips -Z 320 -s format avif assets/symbols/<n>.png --out src/lib/assets/symbols/<n>.avif`. Names in `messages/*.json` (`symbol_<n>`).

Cleaned copies: `27` loses the scan specks around the drawing (every detached piece under 500 px of the original), removed on a temporary copy of the PNG before the same `sips` command. The source PNG stays as drawn.

`stickers/<n>.avif`: the same copies with the die-cut white edge and soft shadow baked in, for the cards only (a CSS filter on every symbol was most of the raster work during a match). Square, the drawing's box plus 0.16 of it per side (`STICKER_MARGIN` in `src/lib/ui/symbols.ts`). Made from the plain copies, never from baked ones (baking twice doubles the edge):
`node scripts/bake-stickers.js src/lib/assets/stickers src/lib/assets/symbols/*.avif`.

`audio/<sound>[-<take>].mp3`: game sounds made by the author in Ableton, played by `src/lib/ui/audio.ts`. Takes of the same sound (`correct-1..3`, `click-1..3`) are picked at random; the silence before each sound is skipped when it loads, so the files need no trimming.

`music/menu.mp3`: the menu music by the author, a 48 s loop played under every screen but a match. The loop starts on the first sound (skipping the MP3 encoder's silence) and lasts 48 s (`MUSIC.loopSeconds` in `audio.ts`). An MP3 loses the last ~46 ms of the loop to that silence, so the wrap skips a beat by that much: exported with one extra bar after the loop, the file loops exactly, with no code change.
