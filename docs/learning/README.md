# Backend learning path

Backend concepts explored through Phoebble, in the order the project makes you meet them.
Stack: Supabase (Postgres, Auth, Edge Functions on Deno, Realtime), GitHub Actions.

## How we work

- Pair programming: infrastructure (CLI, Docker, CI workflows, secrets) is prepared upfront; schema, policies and functions are written together, step by step, with the author at the keyboard.
- Each concept gets its own file in [`concepts/`](./concepts), created during the session that covers it, following [`_template.md`](./_template.md). Side topics that come up get a `deep-dive` note there too.
- A concept is done only when its deliverable exists in the repo, not when it has been read about.
- Every jargon term that comes up (e.g. stub, fallback) gets a note in [`glossary/`](./glossary) with a short explanation and an authoritative source.
- Every technology installed or integrated gets a note in [`technologies/`](./technologies): what it is, what it does here, an authoritative source.

## Notes as a graph (Obsidian)

- One note per file, so each one is a node: `concepts/`, `glossary/`, `technologies/`.
- Frontmatter `tags`: `concept`, `deep-dive`, `glossary`, `technology` (plus a category).
- Every note ends with `## Related`: relative Markdown links (`../glossary/rls.md`), so they work both on GitHub and in Obsidian's graph. No orphan notes.
- Open `docs/learning/` as an Obsidian vault; in Settings → Files and links turn off "Use [[Wikilinks]]" and set "New link format" to "Relative path to file". `.obsidian/` is git-ignored.

## Deep dives

- [SvelteKit env vars: public vs private](concepts/sveltekit-env-vars.md)
- [CI job permissions](concepts/ci-job-permissions.md)
- [Docker daemon on macOS](concepts/docker-daemon.md)
- [Jobs: CI, background, cron](concepts/jobs.md)
- Each session opens with 3 review questions on past concepts; when stuck, hints come in steps (concept, specific, skeleton) before any solution; meaningful commands are predicted before being run; security mechanisms are first seen failing, then fixed.
- Sources are primary: official docs (PostgreSQL, Supabase, Deno, SvelteKit), standards (RFCs, WHATWG), OWASP Cheat Sheet Series, MDN. Blogs and tutorials only as a complement.

Status legend: `[ ]` todo, `[~]` in progress, `[x]` done.

## Phase 1: identity (independent from game rules)

| Status | #   | Concept                                                        | Deliverable                                              | Notes                                              |
| ------ | --- | -------------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------- |
| [ ]    | 0   | HTTP & REST basics (methods, status codes, headers, PostgREST) | Leaderboard read via `curl` against the local REST API   |                                                    |
| [ ]    | 1   | Relational modeling + versioned migrations                     | First migration: `profiles` with constraints and indexes | Use `timestamptz`, never `timestamp`               |
| [ ]    | 2   | Triggers                                                       | Trigger that creates the profile on signup               | `SECURITY DEFINER` requires a pinned `search_path` |
| [ ]    | 3   | Authentication & JWT                                           | Decoded anonymous-session JWT, claims explained          |                                                    |
| [ ]    | 4   | Postgres roles & GRANTs                                        | Explicit grants for `anon` / `authenticated`             |                                                    |
| [ ]    | 5   | Row Level Security + pgTAP (test first)                        | Failing pgTAP test, then the policy that makes it pass   |                                                    |

## Phase 2: scores (after the first game mechanics are defined)

| Status | #   | Concept                                 | Deliverable                                              | Notes                                                        |
| ------ | --- | --------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------ |
| [ ]    | 6   | Upsert, transactions & concurrency      | Best-score upsert, tested with concurrent writes         |                                                              |
| [ ]    | 7   | Views, SQL functions & window functions | Ranked leaderboard view with pagination                  |                                                              |
| [ ]    | 8   | Edge Functions + CORS                   | `submit-score` with validation and CORS headers          | Validate the payload against a schema before touching the DB |
| [ ]    | 9   | Performance & observability             | `EXPLAIN ANALYZE` on the leaderboard query, index tuning |                                                              |
| [ ]    | 10  | Environments, secrets & CI/CD           | Migration applied to prod by the pipeline                |                                                              |
| [ ]    | 11  | Abuse, rate limiting & idempotency      | Duplicate offline submission ignored                     | Supabase built-in rate limit only; CAPTCHA if abuse appears  |
| [ ]    | 12  | Applied GDPR                            | `delete-account` with cascade, privacy page aligned      |                                                              |

## Phase 3: online

| Status | #   | Concept  | Deliverable                      | Notes |
| ------ | --- | -------- | -------------------------------- | ----- |
| [ ]    | 13  | Realtime | Room with presence and broadcast |       |

## Deferred

- Email account linking: Supabase's built-in SMTP only sends to project team members (2 emails/hour, "not meant for production use", see [Auth SMTP docs](https://supabase.com/docs/guides/auth/auth-smtp)). It needs a custom SMTP provider and an owned sending domain (SPF, DKIM, DMARC). When added, use email OTP codes, not magic links: on iOS a magic link opens in Safari, outside the installed PWA's storage.
