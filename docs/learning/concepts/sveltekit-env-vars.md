---
tags: [concept, deep-dive]
---

# SvelteKit env vars: public vs private

## Concept

SvelteKit splits environment variables by name prefix (`publicPrefix`, default `PUBLIC_`):

- `$env/static/public`, `$env/dynamic/public`: only `PUBLIC_*` variables; usable anywhere, they end up in the browser bundle.
- `$env/static/private`, `$env/dynamic/private`: everything else; importable only from server-only modules. Importing them into client code fails the build.

## Why it exists

A static site has no secrets: every byte of the bundle is readable with "View source". The prefix makes exposure an explicit, reviewable choice instead of an accident.

## In the project

- `.env.example`: `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Both are meant to be public.
- The Supabase **secret** key bypasses RLS: it must never get a `PUBLIC_` name or reach the frontend. The publishable key is safe only because RLS protects the tables (concept 5).

## Related

- [Environment variable](../glossary/environment-variable.md)
- [Publishable key / secret key](../glossary/api-keys.md)
- [RLS (Row Level Security)](../glossary/rls.md)
- [SvelteKit](../technologies/sveltekit.md)
- [Supabase](../technologies/supabase.md)

## Sources

- [SvelteKit docs, $env/static/public](https://svelte.dev/docs/kit/$env-static-public)
- [SvelteKit docs, $env/static/private](https://svelte.dev/docs/kit/$env-static-private)
- [Supabase docs, Understanding API keys](https://supabase.com/docs/guides/api/api-keys)
