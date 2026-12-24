---
tags: [glossary]
---

# Alpha channel

The fourth value of each pixel (after red, green, blue): its opacity, 0 transparent to 255 opaque. Cut-out images keep it, so the background shows around the drawing.

In the project: `measureSymbols()` (`src/lib/ui/symbols.ts`) draws each symbol on a canvas, reads the alpha with `getImageData` and finds the farthest opaque pixel from the center (`alphaReach`, `src/lib/ui/layout.ts`). Round drawings reach less far than square ones, so they get a bigger box without ever overlapping.

Sources:

- [MDN, Alpha (alpha channel)](https://developer.mozilla.org/en-US/docs/Glossary/Alpha)
- [MDN, CanvasRenderingContext2D: getImageData()](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData)

## Related

- [AVIF](avif.md)
