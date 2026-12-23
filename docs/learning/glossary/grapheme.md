---
tags: [glossary]
---

# Grapheme

What a user perceives as one character on screen. It can be made of several code points: 👨‍👩‍👧 is one grapheme, five code points. In JS, `Intl.Segmenter` splits a string into graphemes; `.length` counts UTF-16 units instead.

In the project: a test checks that every mock symbol is exactly one grapheme.

Sources:

- [Unicode UAX #29, Grapheme Cluster Boundaries](https://www.unicode.org/reports/tr29/#Grapheme_Cluster_Boundaries)
- [MDN, Intl.Segmenter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter)

## Related

- [Code point](code-point.md)
