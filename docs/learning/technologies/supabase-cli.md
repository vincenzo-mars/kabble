---
tags: [technology, backend]
---

# Supabase CLI

Command-line tool to run the full Supabase stack locally in Docker, create and apply migrations, run database tests and deploy functions. Installed as a dev dependency so the version is pinned in the lockfile.
Local config: `supabase/config.jsonc` (CLI 3; older versions used `config.toml`). Anonymous sign-ins on, email provider off. `supabase start` / `supabase stop`; Studio (DB web UI) at `http://127.0.0.1:54323`. Local keys are public demo values, never valid in production.
Source: [Supabase CLI reference](https://supabase.com/docs/reference/cli/introduction), [Supabase docs, Anonymous sign-ins](https://supabase.com/docs/guides/auth/auth-anonymous)

## Related

- [CLI](../glossary/cli.md)
- [Seed data](../glossary/seed-data.md)
- [Supabase](supabase.md)
- [Docker Desktop](docker-desktop.md)
