---
tags: [technology, styling]
---

# Fontsource

Open-source fonts packaged as npm modules. Importing `@fontsource/patrick-hand` lets Vite bundle the font files with the app, so they are served from our own domain: no request to Google Fonts, no visitor IP sent to a third party, works offline.

In the project: Patrick Hand (titles, handwritten) and Nunito Variable (text), imported in `src/routes/+layout.svelte`, used through `--font-hand` and `--font-body`. Both under the SIL Open Font License.

Sources:

- [Fontsource docs, Introduction](https://fontsource.org/docs/getting-started/introduction)
- [SIL Open Font License](https://openfontlicense.org/)

## Related

- [Design token](../glossary/design-token.md)
- [Vite](vite.md)
