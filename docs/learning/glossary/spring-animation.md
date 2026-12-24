---
tags: [glossary]
---

# Spring animation

Motion that follows a damped spring: it passes the target slightly, then settles. Feels physical, unlike a plain ease-out.

In the project: one curve, `1 - e^(-6t) cos(9t)`, in two forms. `springOut()` in `src/lib/ui/motion.ts` for Svelte transitions (cards landing), and `--ease-spring` in `tokens.css`, the same curve sampled into CSS `linear()` for CSS animations (countdown, score, tilts).

Sources:

- [MDN, linear() easing function](https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear)
- [Svelte docs, transition:](https://svelte.dev/docs/svelte/transition)

## Related

- [prefers-reduced-motion](prefers-reduced-motion.md)
- [requestAnimationFrame](request-animation-frame.md)
- [Svelte](../technologies/svelte.md)
