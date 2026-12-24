---
tags: [technology, framework]
---

# Paraglide JS (inlang)

Internationalization (i18n) library. Messages live in `messages/{locale}.json` and are compiled into typed functions, so a missing or misspelled key is a type error and unused messages are tree-shaken. Project settings live in `project.inlang/`.

- **Flow:** JSON → Vite plugin → `src/lib/paraglide/` (generated, git-ignored) → `m.key({ params })` in components.
- **Locale:** `getLocale()` walks the strategy: `localStorage` → `preferredLanguage` → `baseLocale` (`it`). `setLocale()` saves and reloads.
- **Pros:** type safety, plurals included, official `sv` add-on. **Cons:** generated code to understand, build fetches inlang plugins from a CDN.
- **Changing a translation** needs a rebuild and deploy (true of any static site; only DB-stored texts avoid it).
- **Adoption:** niche, official choice for SvelteKit; i18next is the market standard. Self-reported users: Disney, Bose, Michelin, Brave; BuiltWith counts ~82 live sites.

Sources: [Paraglide JS docs](https://inlang.com/m/gerre34r/library-inlang-paraglideJs), [GitHub README](https://github.com/opral/paraglide-js), [BuiltWith](https://trends.builtwith.com/javascript/Paraglide-JS)

## Related

- [i18n](../glossary/i18n.md)
- [Locale](../glossary/locale.md)
- [Strategy (Paraglide)](../glossary/strategy-paraglide.md)
- [Tree-shaking](../glossary/tree-shaking.md)
