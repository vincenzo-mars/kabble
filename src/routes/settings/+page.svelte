<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, setLocale, locales } from '#lib/paraglide/runtime.js';

	const labels = { it: m.language_it, en: m.language_en };
</script>

<h1>{m.settings_title()}</h1>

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

<a href={resolve('/')}>{m.back_home()}</a>
