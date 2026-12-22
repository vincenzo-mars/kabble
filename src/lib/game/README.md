# game

Pure game core, written by the author. Plain TypeScript only.
Must not import Svelte, SvelteKit (`$app/*`), Supabase or i18n: enforced by ESLint.
Keeping it framework-free makes it reusable server-side (score validation, online arbitration).
