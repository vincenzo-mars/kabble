<script lang="ts">
	import { resolve } from '$app/paths';
	import { isVersusMode } from '#lib/game/presets.ts';
	import { m } from '#lib/paraglide/messages.js';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Screen from '#lib/ui/Screen.svelte';
	import VersusGame from '#lib/ui/VersusGame.svelte';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

{#if isVersusMode(params.mode)}
	<!-- Keyed: switching mode starts from the level choice again. -->
	{#key params.mode}
		<VersusGame mode={params.mode} />
	{/key}
{:else}
	<Screen title={m.play_title({ mode: params.mode })}>
		<p>{m.coming_soon()}</p>
		{#snippet corner()}
			<IconButton icon="back" small href={resolve('/')} label={m.back_home()} />
		{/snippet}
	</Screen>
{/if}
