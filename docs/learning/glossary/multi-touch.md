---
tags: [glossary]
---

# Multi-touch

Several fingers on the screen at once. With Pointer Events each finger is its own pointer (`pointerId`) and fires its own `pointerdown`, so two players can tap two halves of the screen together. `touch-action` tells the browser which gestures (scroll, zoom) to skip on an element, so taps arrive at once.

In the project: Versus, two players on one phone. Their taps reach the event loop one after the other, so the first right tap wins and the other is ignored.

Sources:

- [MDN, Pointer events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)
- [MDN, touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action)

## Related

- [Event loop](event-loop.md)
