---
tags: [glossary]
---

# AVIF

An image format (from the AV1 video codec) with transparency and much better compression than PNG or JPEG. Supported by all current major browsers.

In the project: the symbols are kept as PNG in `assets/symbols/` and shipped as 320px AVIF copies (`src/lib/assets/symbols/`): about 15 kB each instead of 100 kB for a PNG of the same size. Vite's `import.meta.glob` imports them all in `src/lib/ui/symbols.ts`.

Sources:

- [MDN, Image file type and format guide: AVIF](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types#avif_image)
- [Vite, Glob import](https://vite.dev/guide/features.html#glob-import)

## Related

- [Vite](../technologies/vite.md)
- [SVG filter](svg-filter.md)
- [Alpha channel](alpha-channel.md)
- [Rasterization](rasterization.md)
