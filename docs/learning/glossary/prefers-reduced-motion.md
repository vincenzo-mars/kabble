---
tags: [glossary]
---

# prefers-reduced-motion

A CSS media feature that tells whether the user asked the system to reduce motion (vestibular disorders, motion sickness). Apps should shorten or drop animations when it is on.

In the project: card landings and shakes are skipped (Svelte `prefersReducedMotion`), CSS animations and transitions are turned off in a `@media (prefers-reduced-motion: reduce)` block.

Sources:

- [MDN, prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)

## Related

- [requestAnimationFrame](request-animation-frame.md)
- [Container query](container-query.md)
- [Spring animation](spring-animation.md)
- [Svelte](../technologies/svelte.md)
