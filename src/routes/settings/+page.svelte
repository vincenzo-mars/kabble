<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, setLocale, locales } from '#lib/paraglide/runtime.js';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Screen from '#lib/ui/Screen.svelte';

	const labels = { it: m.language_it, en: m.language_en };
</script>

<Screen title={m.settings_title()}>
	<fieldset>
		<legend>{m.settings_language()}</legend>
		{#each locales as locale (locale)}
			<label>
				<input
					type="radio"
					name="language"
					value={locale}
					checked={getLocale() === locale}
					onchange={() => setLocale(locale)}
				/>
				{labels[locale]()}
			</label>
		{/each}
	</fieldset>
	{#snippet corner()}
		<IconButton icon="back" small href={resolve('/')} label={m.back_home()} />
	{/snippet}
</Screen>

<style>
	fieldset {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		margin-bottom: var(--space-3);
		font-family: var(--font-hand);
		font-size: 26px;
	}

	/* Each choice is a sheet; the chosen one turns mint. */
	label {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: calc(var(--touch-min) + var(--space-2));
		padding: 0 var(--space-4);
		border-radius: var(--radius-2);
		background: var(--texture-grain), var(--color-card);
		box-shadow: var(--shadow-rest);
		font-weight: 600;
		cursor: pointer;
		transition: background-color var(--duration-press) var(--ease-out);
	}

	label:has(:checked) {
		background: var(--texture-grain), var(--color-success);
	}

	input {
		width: 22px;
		height: 22px;
		margin: 0;
		accent-color: var(--color-ink);
	}
</style>
