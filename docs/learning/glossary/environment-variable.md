---
tags: [glossary]
---

# Environment variable

A named value given to a program by its environment, not written in the code (`PUBLIC_SUPABASE_URL`). Same code, different config per environment (local, CI, production). Kept in `.env` (git-ignored); `.env.example` lists the names. In SvelteKit only `PUBLIC_*` variables reach the browser.

Sources:

- [The Twelve-Factor App, III Config](https://12factor.net/config)
- [SvelteKit docs, $env/static/public](https://svelte.dev/docs/kit/$env-static-public)

## Related

- [PATH](path.md)
- [Publishable key / secret key](api-keys.md)
- [SvelteKit env vars: public vs private](../concepts/sveltekit-env-vars.md)
