---
tags: [glossary]
---

# Design token

A named design value (color, spacing, font, easing) defined once and reused everywhere, here as CSS custom properties in `src/lib/styles/tokens.css` (`var(--color-paper)`). Change the token, the whole UI follows.

Two layers: raw values (`--color-mint`) and meanings (`--color-success: var(--color-mint)`). Components use the meaning, so a palette change does not touch them.

Sources:

- [W3C Design Tokens Community Group, Format spec](https://www.designtokens.org/tr/drafts/format/)
- [MDN, Using CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)

## Related

- [Contrast ratio](contrast-ratio.md)
- [SVG filter](svg-filter.md)
- [Fontsource](../technologies/fontsource.md)
