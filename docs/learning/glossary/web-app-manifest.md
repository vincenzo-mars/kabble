---
tags: [glossary]
---

# Web app manifest

A JSON file, linked from the page's `<head>`, that describes the installed app: name, icons, start URL, colors, `display` (`standalone`: own window, no browser bar). A **maskable** icon fills the whole square and keeps its content in the central 80%, so each system can crop it to its own shape (circle, rounded square).

In the project: `static/manifest.webmanifest`, with relative URLs so it works under the `/kabble/` base path.

Sources:

- [MDN, Web app manifests](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest)
- [web.dev, Maskable icons](https://web.dev/articles/maskable-icon)

## Related

- [PWA](pwa.md)
- [Service worker](service-worker.md)
