---
tags: [glossary]
---

# requestAnimationFrame

Asks the browser to call a function right before the next repaint (about 60 times per second), with a precise timestamp. The standard way to drive timers and animations on screen; paused in background tabs.

In the project: the Rush loop updates the time bar and ends the match.

Sources:

- [MDN, Window.requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)

## Related

- [Event loop](event-loop.md)
- [prefers-reduced-motion](prefers-reduced-motion.md)
