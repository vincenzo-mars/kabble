<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Screen from '#lib/ui/Screen.svelte';
</script>

<Screen title={m.privacy_title()}>
	<!-- Privacy text to be written before the first release. -->
	{#snippet corner()}
		<IconButton icon="back" small href={resolve('/')} label={m.back_home()} />
	{/snippet}
</Screen>
