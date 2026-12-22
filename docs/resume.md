# Resume point

Where to pick up the scaffolding work. Delete this file once the scaffold is merged.

## State

- Branch: `chore/scaffold` (from `develop`, from `main`). Local only, nothing committed, nothing pushed.
- Verified green after step 10: `pnpm run lint`, `pnpm run check`, `pnpm exec vitest run`, `BASE_PATH=/phoebble pnpm run build`, `pnpm exec playwright test` (Chromium only).

## Done: step 6, placeholder routes

`/` menu, `/play/[mode]/`, `/leaderboard/[difficulty]/` (both `prerender = false`, served by the `404.html` fallback), `/privacy/`, `/settings/` (language switcher). Text in `messages/{it,en}.json`. Links via `resolve()` in pathname form (`'settings/'`) to keep the trailing slash. E2E: menu + deep link `/play/TEST/`.

## Done: step 12, structure cleanup

Removed until the online phase: `src/lib/net/`, `/room/[code]/` (planned shape in `architecture.md`, Deferred). Removed `static/robots.txt` (no effect under `/phoebble/`). `resume.md` moved to `docs/`. README rewritten as the technical overview; template scaffold command kept in `architecture.md`.

Placeholders to revisit: mode slugs `solo` / `local`, difficulty `normal` in the menu link.

## Done: step 7, styles and assets

`src/lib/styles/tokens.css` (palette sampled from a reference image, 4px grid, base body/img rules), imported in `+layout.svelte`. `assets/third-party/README.md` (attribution table). `src/lib/assets/` already existed.

## Done: step 8, Supabase local config

`supabase init` (CLI 3 writes `supabase/config.jsonc`). Changed: `enable_anonymous_sign_ins: true`, email provider off, `site_url` `http://localhost:5173`, redirect `http://localhost:4173`. Rate limits left at defaults (anonymous sign-ins 30/hour/IP). Standard local stack (the CLI also offers an experimental one: not adopted). `supabase start` verified: Docker daemon works. Anonymous sign-in not tested yet: do it together in learning phase 1, concept 3. Schema, RLS and functions are written together in learning phase 1.

## Done: step 9, CI/CD (web only)

`.github/workflows/ci.yml` (on PR: build, lint, check, Vitest, Playwright Chromium), `.github/workflows/deploy.yml` (on `main`: Pages via `configure-pages` `base_path` → `BASE_PATH`), `.github/dependabot.yml` (weekly, grouped, target `develop`). Setup via `pnpm/setup@v3` (reads `devEngines`). Not run yet: first real check on the first PR. Decided: backend deploy job and pgTAP job added in the learning path (phase 1 tests, concept 10 deploy), once migrations and tests exist.

## Done: step 10, licenses, env, error hook

`assets/LICENSE`: CC BY-NC 4.0 notice + link to the legal code (full text not included: download was denied), scope `assets/**` and `src/lib/assets/**`, excluding `assets/third-party/**` and the placeholder favicon. `src/lib/assets/README.md` points to it. `.env.example` (`PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_PUBLISHABLE_KEY`). `src/hooks.client.ts`: `handleError` logs only `kind === 'unknown'` errors (types from `@sveltejs/kit/hooks` in Kit 3).

## Done: step 11, architecture and agent instructions

`docs/architecture.md` (decisions and why). `AGENTS.md`: single source for agent rules (ownership, learning rules, structure, conventions, commands). `CLAUDE.md` = `@AGENTS.md` (Claude Code reads `AGENTS.md` natively only when no `CLAUDE.md` exists: the import makes it explicit).

## Next: commit and PR

Set the repo git identity first, then commit via `/commit` and open a PR to `develop` via `/pr`. `develop` must exist on GitHub (push it) before the PR and for Dependabot.

## Open items

- Git identity in this repo does not match the expected context: set `user.name` / `user.email` before the first commit (git-guard blocks it otherwise).
- Docker Desktop installed (CLI 29.10.2), daemon verified by `supabase start` (step 8).
- Supabase cloud project to create: region Frankfurt, anonymous auth enabled. GitHub secrets and Pages source "GitHub Actions" to configure.
- PWA deferred: blocking before the first release to friends. Reinstall `@vite-pwa/sveltekit` and re-check its docs then.
- Email account linking deferred until an owned domain exists (custom SMTP, email OTP not magic link).
- `test:e2e` script runs `playwright install` (all browsers) every time. CI avoids it (installs Chromium only); locally use `pnpm exec playwright test`.
- Glossary and technologies source links written from memory, not all verified (link check via `curl` was denied).
- Walk through `supabase/config.jsonc` together (enabled services, rate limits, local vs cloud): in learning phase 1.
- Game mechanics and the deck module are open, designed by the author.
- Favicon is the Svelte logo from the template: replace with own pixel art.
- Optional: add the full CC BY-NC 4.0 legal code text to `assets/LICENSE`.
