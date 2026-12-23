# game

Pure game core. Plain TypeScript only. Rules are the author's: `docs/game-design.md`.
Must not import Svelte, SvelteKit (`$app/*`), Supabase or i18n: enforced by ESLint.
Keeping it framework-free makes it reusable server-side (score validation, online arbitration).
Randomness (`Random`) and time (`now`) are passed in, so tests are repeatable.
