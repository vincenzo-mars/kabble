<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Screen from '#lib/ui/Screen.svelte';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<Screen title={m.leaderboard_title({ difficulty: params.difficulty })}>
	<p>{m.coming_soon()}</p>
	{#snippet corner()}
		<IconButton icon="back" small href={resolve('/')} label={m.back_home()} />
	{/snippet}
</Screen>
