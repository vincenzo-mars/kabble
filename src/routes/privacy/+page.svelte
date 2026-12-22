<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
</script>

<h1>{m.privacy_title()}</h1>
<!-- Privacy text to be written before the first release. -->
<a href={resolve('/')}>{m.back_home()}</a>
