<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<h1>{m.play_title({ mode: params.mode })}</h1>
<p>{m.coming_soon()}</p>
<a href={resolve('/')}>{m.back_home()}</a>
