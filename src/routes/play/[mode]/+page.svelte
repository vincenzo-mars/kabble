<script lang="ts">
	import { resolve } from '$app/paths';
	import { isPilaMode } from '#lib/game/presets.ts';
	import { m } from '#lib/paraglide/messages.js';
	import IconButton from '#lib/ui/IconButton.svelte';
	import PilaGame from '#lib/ui/PilaGame.svelte';
	import Screen from '#lib/ui/Screen.svelte';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

{#if isPilaMode(params.mode)}
	<!-- Keyed: switching mode starts from the level choice again. -->
	{#key params.mode}
		<PilaGame mode={params.mode} />
	{/key}
{:else}
	<Screen title={m.play_title({ mode: params.mode })}>
		<p>{m.coming_soon()}</p>
		{#snippet corner()}
			<IconButton icon="back" small href={resolve('/')} label={m.back_home()} />
		{/snippet}
	</Screen>
{/if}
