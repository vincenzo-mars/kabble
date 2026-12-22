---
tags: [glossary]
---

# Trailing slash

The final `/` of a URL path (`/settings/` vs `/settings`). Static hosts store pages as `settings/index.html`, so we use `trailingSlash: 'always'` and write links with the slash to avoid redirects and broken relative paths.

Sources:

- [SvelteKit docs, Page options: trailingSlash](https://svelte.dev/docs/kit/page-options#trailingSlash)

## Related

- [Deep link](deep-link.md)
- [Route ID](route-id.md)
