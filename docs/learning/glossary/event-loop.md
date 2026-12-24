---
tags: [glossary]
---

# Event loop

The JavaScript mechanism that runs queued tasks (taps, timers, network replies) one at a time, in order. Two "simultaneous" taps never run together: one is always handled first.

In the project: on near-simultaneous correct taps, the first event handled gets the point.

Sources:

- [MDN, The event loop](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop)
- [Node.js, The Node.js event loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)

## Related

- [Node.js](../technologies/nodejs.md)
- [requestAnimationFrame](request-animation-frame.md)
- [Multi-touch](multi-touch.md)
