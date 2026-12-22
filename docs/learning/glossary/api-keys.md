---
tags: [glossary]
---

# Publishable key / secret key

Supabase API keys. **Publishable** (`sb_publishable_…`, formerly "anon key"): safe in the browser, grants only what RLS allows. **Secret** (`sb_secret_…`, formerly "service_role"): bypasses RLS, server-side only, never in frontend code or git.

Sources:

- [Supabase docs, Understanding API keys](https://supabase.com/docs/guides/api/api-keys)

## Related

- [RLS (Row Level Security)](rls.md)
- [Environment variable](environment-variable.md)
- [Least privilege](least-privilege.md)
- [Supabase](../technologies/supabase.md)
- [SvelteKit env vars: public vs private](../concepts/sveltekit-env-vars.md)
