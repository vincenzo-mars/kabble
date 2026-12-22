---
tags: [glossary]
---

# Route ID

SvelteKit's name for a route, taken from its folder path under `src/routes` (e.g. `/play/[mode]`, brackets = dynamic parameter). Not a URL: `resolve('/play/[mode]', { mode: 'solo' })` turns it into one. A pathname (`resolve('play/solo/')`) is the actual URL path instead.

Sources:

- [SvelteKit docs, $app/paths: resolve](https://svelte.dev/docs/kit/$app-paths#resolve)

## Related

- [Deep link](deep-link.md)
- [Trailing slash](trailing-slash.md)
- [SvelteKit](../technologies/sveltekit.md)
