---
tags: [glossary]
---

# SVG filter

An image effect described in SVG markup and computed by the browser. `feTurbulence` generates noise, `feColorMatrix` recolors it.

In the project: the paper grain is a tiny SVG noise tile inlined as a data URI in `--texture-grain` (`tokens.css`), layered under backgrounds. No image file to ship, and it scales without blur.

Sources:

- [MDN, feTurbulence](https://developer.mozilla.org/en-US/docs/Web/SVG/Element/feTurbulence)
- [MDN, feColorMatrix](https://developer.mozilla.org/en-US/docs/Web/SVG/Element/feColorMatrix)

## Related

- [Design token](design-token.md)
