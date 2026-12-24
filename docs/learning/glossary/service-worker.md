---
tags: [glossary]
---

# Service worker

A script the browser runs in the background, between the page and the network. It can intercept requests and answer from a cache, which is what makes a PWA work offline.

Lifecycle: `install` (download and cache files), `activate` (clean old caches), then `fetch` for every request in its scope. Common strategies: cache first (fast, for files that never change) and network first (fresh, falls back to the cache offline).

In the project: `src/service-worker/index.ts`, bundled by SvelteKit. It caches the whole build on install, one cache per app version.

Sources:

- [MDN, Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [SvelteKit, Service workers](https://svelte.dev/docs/kit/service-workers)

## Related

- [PWA](pwa.md)
- [Web app manifest](web-app-manifest.md)
- [@vite-pwa/sveltekit](../technologies/vite-pwa.md)
