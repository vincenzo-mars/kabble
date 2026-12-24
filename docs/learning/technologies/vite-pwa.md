---
tags: [technology, framework]
---

# @vite-pwa/sveltekit

Not adopted: v2 was rewritten for SvelteKit 3 and its docs were not aligned. The PWA uses SvelteKit's own service worker and a static manifest instead (see `docs/architecture.md`).

Vite PWA integration for SvelteKit. Generates the web app manifest (name, icons, orientation) and a service worker (a script that intercepts network requests and serves cached files), making the game installable and playable offline.
Sources:

- [Vite PWA docs, SvelteKit](https://vite-pwa-org.netlify.app/frameworks/sveltekit)
- [MDN, Progressive web apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)

## Related

- [Service worker](../glossary/service-worker.md)
- [PWA](../glossary/pwa.md)
