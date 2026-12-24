# Architecture

Decisions and why. Update this file when a decision changes.

## Product

- Paper-collage "find the shared symbol" game: ivory paper, pastel fills, cut-out photos as symbols. Original name, symbols and art; the mechanic is inspired by Dobble (an Asmodee trademark), nothing of it is reused.
- Mobile first, touch, portrait; playable on desktop.
- Modes: Solo (Rush and Infinita against the clock first, then Classica against the CPU), then Versus with 2 players on one screen; online versus later, planned only structurally. Rules: `docs/game-design.md`.
- Global leaderboard per difficulty, one best score per player, visible to friends.
- Game mechanics, levels and rules are designed by the author (see `AGENTS.md`).

## Frontend

| Decision                                                                         | Why                                                                                                                       |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| SvelteKit 3 + Svelte 5 (runes), TypeScript                                       | Author's stack; file-based routing scales to more modes and pages.                                                        |
| `adapter-static`, `fallback: '404.html'`, `trailingSlash: 'always'`              | GitHub Pages serves static files only; the fallback serves dynamic routes (`/play/[mode]/`) as a SPA.                     |
| Pathname routing, base path from `BASE_PATH`                                     | Clean, shareable URLs; `BASE_PATH` (`/kabble`) comes from `actions/configure-pages`.                                      |
| Links via `resolve()` in pathname form (`resolve('settings/')`)                  | Adds the base path and keeps the trailing slash.                                                                          |
| Dynamic routes `prerender = false`                                               | Unbounded params cannot be prerendered.                                                                                   |
| Paraglide JS, it (base) + en, no locale in the URL                               | Typed, tree-shaken messages. Locale from `localStorage`, then browser language. Changing a translation needs a rebuild.   |
| Scoped CSS + tokens in `src/lib/styles/tokens.css`                               | No framework to learn; one place for palette and spacing (4px grid).                                                      |
| Pure game core in `src/lib/game/`, no framework imports (ESLint rule)            | Testable in isolation and reusable server-side (score checks, online arbitration).                                        |
| Two asset folders: `assets/` (sources) and `src/lib/assets/` (shipped)           | Source art and license files stay out of the bundle; imported files are optimized and hashed by Vite.                     |
| No `robots.txt`                                                                  | Crawlers read it only at the domain root (`vincenzo-mars.github.io/robots.txt`), so under `/kabble/` it has no effect.    |
| PWA with SvelteKit's own service worker (`src/service-worker/`), no plugin       | `@vite-pwa/sveltekit` v2 and its docs were not aligned with Kit 3; Kit already lists the build's files (`$app/manifest`). |
| Service worker: precache the whole build, one cache per `version`                | The game is small (art, sounds, pages): all of it works offline after the first visit; a new deploy replaces the cache.   |
| Pages network first, files cache first; `404.html` as offline shell              | Online players get the latest pages; hashed files never change; dynamic routes (`/play/[mode]/`) open offline too.        |
| Static `manifest.webmanifest`, relative URLs; icons from `scripts/make-icons.js` | Relative `start_url` and `scope` follow the base path (`/kabble/`) with no build step.                                    |
| Install button in the menus' footer; on iPhone a two-step sheet                  | Chromium hands over its install prompt (`beforeinstallprompt`); Safari has none, only Share → Add to Home Screen.         |

Scaffold generated with (re-run to compare against a fresh template):

```sh
pnpm dlx sv@1.11.0 create --template minimal --types ts --add prettier eslint vitest="usages:unit,component" playwright="demo:no" sveltekit-adapter="adapter:static" paraglide="languageTags:it,en+demo:no" --install pnpm phoebble
```

## Backend (Supabase, region Frankfurt EU)

| Decision                                                         | Why                                                                                                                                                                |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Anonymous auth + unique nickname (`unique(lower(nickname))`)     | No signup friction for friends; no personal data.                                                                                                                  |
| Email provider off; email linking deferred                       | Supabase built-in SMTP is not for production; needs custom SMTP and an owned domain. Then: OTP, not magic link (iOS opens magic links in Safari, outside the PWA). |
| Lost identity: nickname freed manually in the DB                 | Acceptable for a friends-only game until email linking exists.                                                                                                     |
| Scores written through an Edge Function with plausibility checks | Clients are untrusted; the browser never writes scores directly.                                                                                                   |
| Built-in rate limits only; captcha (Turnstile) deferred          | Enough for a small audience.                                                                                                                                       |
| Local stack via Docker (`supabase start`) + one cloud project    | Dev/prod parity without a staging project.                                                                                                                         |
| Schema, RLS and functions written in pair mode                   | Learning goal: see `docs/learning/README.md`.                                                                                                                      |

## Quality and delivery

| Decision                                                                   | Why                                                                                                    |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Vitest (unit, browser components), Playwright (Chromium only), pgTAP (RLS) | One runner per layer; Chromium only keeps CI fast.                                                     |
| `ci.yml` on every PR; `deploy.yml` on `main` (Pages)                       | `main` is always releasable (git-flow).                                                                |
| Backend deploy and pgTAP jobs added later                                  | Nothing to deploy or test yet; built together in the learning path (phase 1 tests, concept 10 deploy). |
| `pnpm/setup` reads `devEngines`                                            | CI uses the same pnpm and Node versions as local.                                                      |
| Dependabot weekly, grouped, against `develop`                              | Few PRs, git-flow friendly.                                                                            |
| No error monitoring; `handleError` logs unexpected errors to the console   | Privacy: no third-party tracking, no cookies.                                                          |

## Legal and privacy

- Code: MIT (`LICENSE`). Own art and audio: CC BY-NC 4.0 (`assets/LICENSE`, covers `assets/`, `src/lib/assets/` and the app icons in `static/`). Third-party assets: own licenses, listed in `assets/third-party/README.md`.
- `/privacy/` page, no tracking cookies, "delete account" (learning concept 12). Data in the EU.
- Hosting: GitHub Pages (`vincenzo-mars.github.io/kabble`), no other host.

## Deferred

- **Email linking**: needs an owned domain (SPF, DKIM, DMARC) and custom SMTP.
- **Online versus**: Supabase Realtime, learning phase 3. Planned shape, removed from the scaffold until then:
  - `src/lib/net/` for the transport, outside the game core (add `#lib/net/*` to the ESLint import ban on `src/lib/game/`);
  - `/room/[code]/` route (`prerender = false`), a shareable link to join a match.
