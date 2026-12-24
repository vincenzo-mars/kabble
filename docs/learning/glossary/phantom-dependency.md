---
tags: [glossary]
---

# Phantom dependency

A package your code imports without declaring it in `package.json`, working only because another dependency happened to install it. It breaks silently when that dependency changes. pnpm's strict `node_modules` layout prevents it.

Sources:

- [pnpm docs, Motivation](https://pnpm.io/motivation)

## Related

- [Lockfile](lockfile.md)
- [pnpm](../technologies/pnpm.md)
