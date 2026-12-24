---
tags: [glossary]
---

# PWA

Progressive web app: a website the system can install like an app (home screen icon, own window, no browser bar) and that works offline. It needs HTTPS, a web app manifest and, for offline, a service worker.

In the project: the menus' footer offers the install. Chromium fires `beforeinstallprompt`, kept for the button; Safari on iPhone has no prompt, only Share → Add to Home Screen.

Sources:

- [MDN, Progressive web apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [web.dev, Patterns for promoting PWA installation](https://web.dev/articles/promote-install)

## Related

- [Web app manifest](web-app-manifest.md)
- [Service worker](service-worker.md)
