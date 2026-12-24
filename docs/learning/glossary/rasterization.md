---
tags: [glossary]
---

# Rasterization

Turning the page's shapes, text and images into pixels. The browser does it in tiles, off the main thread (raster tasks), then composites the layers on screen. CSS filters such as `drop-shadow` are raster work: every frame an animated element changes, they are computed again.

In the project: each card symbol had five chained `drop-shadow`s for its sticker edge; baked into the images instead (`scripts/bake-stickers.js`), raster time during a match went down by about 60%.

Sources:

- [Chrome for Developers, Inside look at modern web browser (part 3)](https://developer.chrome.com/blog/inside-browser-part3)
- [MDN, filter](https://developer.mozilla.org/en-US/docs/Web/CSS/filter)

## Related

- [requestAnimationFrame](request-animation-frame.md)
- [AVIF](avif.md)
