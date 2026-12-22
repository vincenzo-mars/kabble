---
tags: [glossary]
---

# Fallback

A backup option used when the primary one is not available.
In the project: GitHub Pages serves `404.html` for any URL it does not know; SvelteKit's `adapter-static` generates that file as a single-page-app entry point, so deep links like `/play/solo/` still load the app.

Sources:

- [SvelteKit, adapter-static: fallback](https://svelte.dev/docs/kit/adapter-static)
- [GitHub Docs, Creating a custom 404 page for your GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site)

## Related

- [Deep link](deep-link.md)
- [@sveltejs/adapter-static](../technologies/adapter-static.md)
