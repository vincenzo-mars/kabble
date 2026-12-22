---
tags: [glossary]
---

# RLS (Row Level Security)

Row Level Security: a Postgres feature that attaches policies to a table, deciding which rows each user may read or change. The database enforces them on every query. In Supabase the browser queries the database directly with the publishable key, so RLS is what actually protects the data.

Sources:

- [PostgreSQL docs, Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [Supabase docs, Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)

## Related

- [Publishable key / secret key](api-keys.md)
- [Least privilege](least-privilege.md)
- [Supabase](../technologies/supabase.md)
- [SvelteKit env vars: public vs private](../concepts/sveltekit-env-vars.md)
