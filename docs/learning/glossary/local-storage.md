---
tags: [glossary]
---

# localStorage

Browser key-value storage (strings only) that survives reloads, per site and per device. Not shared across devices, can be wiped by the user or blocked in privacy modes.

Safari deletes it after 7 days of Safari use without any interaction with the site; a web app added to the home screen keeps its own counter (WebKit, 2020).

In the project: the personal best per level (`src/lib/storage/best.ts`), until the online leaderboard, the player's name (`src/lib/storage/name.ts`) and the sound on/off switch (`src/lib/storage/sound.ts`).

Sources:

- [MDN, Window.localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [WebKit, Full Third-Party Cookie Blocking and More](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)

## Related

- [Supabase](../technologies/supabase.md)
- [Web Audio API](../technologies/web-audio-api.md)
