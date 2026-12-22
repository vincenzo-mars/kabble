# Technologies

Every technology installed or integrated in Phoebble: what it is, what it does here, and an authoritative source.

## Runtime and tooling

### Node.js

JavaScript runtime outside the browser. Here it runs the dev server, the build and the tests; the app itself runs in the browser.
Source: [Node.js docs](https://nodejs.org/docs/latest/api/)

### pnpm

Package manager. Installs dependencies into a global content-addressable store and links them, so installs are fast and a package can only import what it declares (no phantom dependencies). Node and pnpm versions are pinned in `package.json` under `devEngines`.
Source: [pnpm docs, Motivation](https://pnpm.io/motivation)

### TypeScript

JavaScript with static types, checked at build time. Catches type errors before the code runs.
Source: [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

### Vite

Build tool and dev server. Serves source files on demand in development, bundles and optimizes them for production.
Source: [Vite docs, Why Vite](https://vite.dev/guide/why)

## Framework

### Svelte

UI framework that compiles components to plain JavaScript at build time, instead of shipping a runtime that diffs a virtual DOM. Reactivity is expressed with runes (`$state`, `$derived`, `$effect`).
Source: [Svelte docs](https://svelte.dev/docs/svelte/overview)

### SvelteKit

Application framework on top of Svelte: file-based routing, layouts, data loading, build adapters. Here it runs as a static single-page app.
Source: [SvelteKit docs](https://svelte.dev/docs/kit/introduction)

### @sveltejs/adapter-static

SvelteKit adapter that outputs plain static files (HTML, JS, CSS), deployable on any static host such as GitHub Pages. Its `fallback` option produces the `404.html` entry point for deep links.
Source: [SvelteKit docs, Static site generation](https://svelte.dev/docs/kit/adapter-static)

### Paraglide JS (inlang)

Internationalization (i18n) library. Messages live in `messages/{locale}.json` and are compiled into typed functions, so a missing or misspelled key is a type error and unused messages are tree-shaken. Project settings live in `project.inlang/`.

- **Flow:** JSON → Vite plugin → `src/lib/paraglide/` (generated, git-ignored) → `m.key({ params })` in components.
- **Locale:** `getLocale()` walks the strategy: `localStorage` → `preferredLanguage` → `baseLocale` (`it`). `setLocale()` saves and reloads.
- **Pros:** type safety, plurals included, official `sv` add-on. **Cons:** generated code to understand, build fetches inlang plugins from a CDN.
- **Changing a translation** needs a rebuild and deploy (true of any static site; only DB-stored texts avoid it).
- **Adoption:** niche, official choice for SvelteKit; i18next is the market standard. Self-reported users: Disney, Bose, Michelin, Brave; BuiltWith counts ~82 live sites.

Sources: [Paraglide JS docs](https://inlang.com/m/gerre34r/library-inlang-paraglideJs), [GitHub README](https://github.com/opral/paraglide-js), [BuiltWith](https://trends.builtwith.com/javascript/Paraglide-JS)

### @vite-pwa/sveltekit (deferred, not installed)

Removed until the PWA step: v2 was rewritten for SvelteKit 3 and its docs were still being updated. Reinstall at the current version before the first release.

Vite PWA integration for SvelteKit. Generates the web app manifest (name, icons, orientation) and a service worker (a script that intercepts network requests and serves cached files), making the game installable and playable offline.
Sources:

- [Vite PWA docs, SvelteKit](https://vite-pwa-org.netlify.app/frameworks/sveltekit)
- [MDN, Progressive web apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)

## Code quality

### Prettier

Opinionated code formatter. Rewrites code to a single consistent style, so formatting is never discussed in review.
Source: [Prettier docs, Rationale](https://prettier.io/docs/rationale)

### ESLint

Static analyzer (linter). Finds likely bugs and enforces rules on the code, e.g. which modules a folder may import.
Source: [ESLint docs](https://eslint.org/docs/latest/use/core-concepts/)

### svelte-check

Type checker and diagnostics for `.svelte` files, run by `pnpm run check`.
Source: [svelte-check on npm](https://www.npmjs.com/package/svelte-check)

## Testing

### Vitest

Test runner built on Vite. Runs unit tests in Node and component tests in a real browser (via `vitest-browser-svelte` and Playwright).
Source: [Vitest docs](https://vitest.dev/guide/)

### Playwright

Browser automation for end-to-end (E2E) tests: drives real Chromium, Firefox and WebKit, with mobile viewport and touch emulation.
Source: [Playwright docs](https://playwright.dev/docs/intro)

## Backend

### Supabase

Backend-as-a-Service built on Postgres: database, authentication, auto-generated REST API (PostgREST), Edge Functions (Deno) and Realtime.
Source: [Supabase docs, Architecture](https://supabase.com/docs/guides/getting-started/architecture)

### @supabase/supabase-js

JavaScript client for Supabase. Wraps the REST, Auth and Realtime APIs; used from the browser with the public (anon) key, while security is enforced in the database by Row Level Security.
Source: [Supabase JS reference](https://supabase.com/docs/reference/javascript/introduction)

### Supabase CLI

Command-line tool to run the full Supabase stack locally in Docker, create and apply migrations, run database tests and deploy functions. Installed as a dev dependency so the version is pinned in the lockfile.
Local config: `supabase/config.jsonc` (CLI 3; older versions used `config.toml`). Anonymous sign-ins on, email provider off. `supabase start` / `supabase stop`; Studio (DB web UI) at `http://127.0.0.1:54323`. Local keys are public demo values, never valid in production.
Source: [Supabase CLI reference](https://supabase.com/docs/reference/cli/introduction), [Supabase docs, Anonymous sign-ins](https://supabase.com/docs/guides/auth/auth-anonymous)

### Docker Desktop

Runs the Docker daemon in a hidden Linux VM on macOS; must be open for `supabase start`. Installed on the author's machine (CLI 29.10.2).
Source: [Docker docs, Docker Desktop](https://docs.docker.com/desktop/)

#### Containers in production (general vs Phoebble)

- **General:** CI builds the image once, pushes it to a registry, an orchestrator pulls it by digest and runs replicas on Linux servers behind a load balancer; rolling updates with health checks; containers stateless, config and secrets injected via env.
- **Phoebble:** containers only locally (`supabase start`) and in CI (GitHub Actions runner VM, for pgTAP). Production is Supabase (BaaS, infrastructure not ours) + GitHub Pages (static files on a CDN). We ship only SQL migrations and Edge Function code.

Source: [The Twelve-Factor App](https://12factor.net/) (III Config, VI Processes, X Dev/prod parity)

## CI/CD

### GitHub Actions

GitHub's automation service: YAML workflows in `.github/workflows/` run jobs on hosted VMs (runners) on events like a pull request or a push. `ci.yml` checks every PR; `deploy.yml` publishes the site on push to `main`. Each job gets only the permissions it declares (`permissions:`).
Source: [GitHub docs, Understanding GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions)

### pnpm/setup

Official pnpm action: installs pnpm and Node from `devEngines` in `package.json`, then `pnpm install --frozen-lockfile`, in one step. CI uses exactly the local versions.
Source: [pnpm/setup README](https://github.com/pnpm/setup)

### GitHub Pages actions

`configure-pages` (gives `base_path`, e.g. `/phoebble`), `upload-pages-artifact` (packs `build/`), `deploy-pages` (publishes it). Requires Pages source set to "GitHub Actions" in the repo settings.
Source: [GitHub docs, Using custom workflows with GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

### Dependabot

GitHub bot that opens PRs to update dependencies and actions. Configured in `.github/dependabot.yml`: weekly, one grouped PR per ecosystem, against `develop`.
Source: [GitHub docs, Dependabot options reference](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference)
