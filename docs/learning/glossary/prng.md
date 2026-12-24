---
tags: [glossary]
---

# PRNG (pseudo-random number generator)

An algorithm that produces numbers that look random from a starting value, the seed. Same seed, same sequence: tests become repeatable. `Math.random` is a PRNG with a hidden seed.

In the project: the game core takes a `Random` function; tests pass `seeded(n)` (mulberry32), the app passes `Math.random`.

Sources:

- [MDN, Math.random](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random)

## Related

- [Vitest](../technologies/vitest.md)
