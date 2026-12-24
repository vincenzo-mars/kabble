# Ka'bble: agent instructions

Paper-collage "find the shared symbol" game (SvelteKit 3 static site on GitHub Pages + Supabase). Two goals: ship the game to friends, and let the author learn backend basics. Decisions and why: `docs/architecture.md`. Learning path: `docs/learning/README.md`.

## Ownership

- **Game rules belong to the author; code is written together.** Rules, levels and scoring are the author's decisions (`docs/game-design.md`): ask, never decide them. The code in `src/lib/game/` implements them and may be written by the agent.
- **Backend is pair work, author at the keyboard.** Schema, RLS, SQL functions and Edge Functions are written together, following `docs/learning/README.md`. Infrastructure and config may be prepared upfront.

## Learning rules

- **Session-start review:** before resuming work, ask 3 quick questions on concepts already covered.
- **Hint ladder:** when the author is stuck: conceptual hint, then specific hint, then code skeleton; full solution only on request.
- **Predict before running:** before a meaningful command or query, ask what the author expects to happen.
- **Break it on purpose:** show every security mechanism failing first (e.g. a table without RLS read by another user), then fix it.
- Show every command run and every code change in chat.
- Explain every jargon term on first use and add a note to `docs/learning/glossary/` (short, with an authoritative source).
- Every technology installed or integrated gets a note in `docs/learning/technologies/`: what, why, source.
- Learning notes in English, extremely concise. One file per concept in `docs/learning/concepts/` from `docs/learning/_template.md`; side topics as `deep-dive` notes.
- Notes form an Obsidian graph: frontmatter `tags`, a `## Related` section with relative Markdown links, no orphans (see `docs/learning/README.md`).

## Structure

```
src/lib/game/      pure game core (rules in docs/game-design.md): ESLint forbids Svelte, $app, Supabase, i18n imports
src/lib/ui/        game components (cards, time bar, countdown, score flower, PilaGame for Rush and Infinita, VersusGame for the split screen), Wordmark and CornerBushes (mounted once by the layout, shared state in scene.svelte.ts), shared Screen, PaperButton and IconButton, symbols (art, names, measured reach), symbol layout, motion, sound and menu music (audio.ts plays, sound.svelte.ts holds the on/off switch)
src/lib/storage/   browser storage (local best scores, player name, sound on/off)
src/lib/styles/    tokens.css: paper palette, pastels by meaning, spacing (4px grid), shadows, motion, type
src/lib/assets/    app images and audio (CC BY-NC, see assets/LICENSE); symbols/ holds 320px AVIF copies of assets/symbols/
src/routes/        pages; dynamic routes have prerender = false (served by the 404.html fallback)
messages/          i18n texts it/en (Paraglide); never hardcode UI strings
supabase/          local config (config.jsonc), later migrations, tests, functions
assets/            source art, never edited (symbols/ are the drawn symbols); third-party/ lists external assets and their licenses
docs/              architecture.md, game-design.md (rules), upgrades.md (deferred ideas), resume.md (scaffold progress), learning/
```

## Conventions

- Imports: `#lib/...` paths need the file extension (`#lib/game/pila.ts`, `#lib/paraglide/messages.js`).
- Links: `resolve()` from `$app/paths` in pathname form (`resolve('settings/')`) to keep base path and trailing slash.
- Styles: scoped CSS using `var(--...)` tokens only (`src/lib/styles/tokens.css`). Text is always ink; pastels are fills under it, never text color. Only exceptions: painted PaperButtons (`art`), the page title label in `Screen.svelte` and the home's group labels (Solo, Versus), white text over `--color-scrim`; the white number on the gold record trophy (`PilaGame.svelte`). Shared screen pieces: `Screen.svelte`, `PaperButton.svelte`, `IconButton.svelte`.
- Errors: no monitoring service; `src/hooks.client.ts` logs unexpected errors to the console.
- Never commit secrets; only `PUBLIC_*` env vars reach the browser (see `.env.example`).

## Commands

```sh
pnpm dev                         # dev server, http://localhost:5173
pnpm run build                   # also regenerates Paraglide types needed by lint and check
pnpm run lint                    # prettier --check + eslint
pnpm run check                   # svelte-check (types)
pnpm exec vitest run             # unit + component tests
pnpm exec playwright test        # E2E, Chromium only (avoid `pnpm test:e2e`: installs every browser)
pnpm exec supabase start | stop  # local backend, needs Docker Desktop running
```

## Git

git-flow: work branches from `develop`, PRs to `develop`, `main` deploys to Pages. Conventional commits in English.

## Commit

The runner is pnpm, not npm. Format and lint with the project scripts on the whole repo: `pnpm run format`, then `pnpm run lint` and `pnpm run check` (run `pnpm run build` first on a fresh clone: it generates the Paraglide types).
