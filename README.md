# Phoebble

Pixel-art "find the shared symbol" game for friends: solo against the clock or the CPU, 2 players on one screen, online versus later. Mobile first, playable on desktop.

Live: <https://vincenzo-mars.github.io/phoebble/>

## Stack

| Layer    | Technology                                                               | Notes                                                                       |
| -------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| App      | [SvelteKit 3](https://svelte.dev/docs/kit) + Svelte 5, TypeScript        | Static build (`adapter-static`), SPA fallback `404.html` for dynamic routes |
| i18n     | [Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs) | Italian (base) and English, texts in `messages/`                            |
| Styles   | Scoped CSS + design tokens                                               | `src/lib/styles/tokens.css`                                                 |
| Backend  | [Supabase](https://supabase.com/docs)                                    | Anonymous auth, Postgres + RLS, Edge Functions (leaderboard)                |
| Tests    | [Vitest](https://vitest.dev) + [Playwright](https://playwright.dev)      | Unit and component tests in the browser, E2E on Chromium                    |
| Delivery | GitHub Actions + GitHub Pages                                            | Checks on every PR, deploy on push to `main`                                |

## Requirements

- Node and pnpm: versions pinned in `package.json` (`devEngines`), downloaded automatically by pnpm.
- Docker Desktop, only for the local Supabase stack.

## Getting started

```sh
pnpm install
pnpm run build        # also generates the Paraglide message types
pnpm dev              # http://localhost:5173
```

Local backend (optional until the leaderboard exists):

```sh
pnpm exec supabase start    # prints the local URL and keys for .env (see .env.example)
pnpm exec supabase stop
```

## Commands

| Command                     | What it does              |
| --------------------------- | ------------------------- |
| `pnpm run lint`             | Prettier check + ESLint   |
| `pnpm run check`            | Type check (svelte-check) |
| `pnpm run format`           | Format the whole repo     |
| `pnpm exec vitest run`      | Unit and component tests  |
| `pnpm exec playwright test` | E2E tests (Chromium)      |

## Project structure

```
src/lib/game/      pure game core, framework-free
src/lib/ui/        game components and symbol layout
src/lib/storage/   local best scores
src/lib/mock/      placeholder emoji symbols
src/lib/styles/    design tokens
src/lib/assets/    images and audio imported by the code
src/routes/        pages
messages/          i18n texts (it, en)
supabase/          local backend config
assets/            source art, asset license, third-party credits
docs/              architecture decisions, learning notes
```

Two asset folders, on purpose:

- `assets/`: source files (working files, original sprite sheets), the art license and the third-party list. Never shipped.
- `src/lib/assets/`: files imported by the code. Vite optimizes them and adds a content hash to the file name, so browsers can cache them safely.

## Docs

- [`docs/architecture.md`](docs/architecture.md): decisions and why.
- [`docs/game-design.md`](docs/game-design.md): modes and rules; deferred ideas in [`docs/upgrades.md`](docs/upgrades.md).
- [`docs/learning/`](docs/learning/README.md): backend learning path.
- [`AGENTS.md`](AGENTS.md): rules for coding agents.

## License

- Code: [MIT](LICENSE).
- Original art and audio: [CC BY-NC 4.0](assets/LICENSE).
- Third-party assets: their own licenses, listed in [`assets/third-party/`](assets/third-party/README.md).

The game mechanic is inspired by Dobble (an Asmodee trademark); name, symbols and art are original.
