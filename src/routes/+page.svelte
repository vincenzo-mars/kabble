<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
</script>

<h1>{m.app_title()}</h1>

<nav>
	<ul>
		<!-- Pathname form (no leading slash) keeps the trailing slash required by trailingSlash: 'always'. -->
		<li><a href={resolve('play/solo/')}>{m.menu_play_solo()}</a></li>
		<li><a href={resolve('play/local/')}>{m.menu_play_local()}</a></li>
		<!-- Placeholder difficulty: the real levels are defined with the game mechanics. -->
		<li><a href={resolve('leaderboard/normal/')}>{m.menu_leaderboard()}</a></li>
		<li><a href={resolve('settings/')}>{m.menu_settings()}</a></li>
		<li><a href={resolve('privacy/')}>{m.menu_privacy()}</a></li>
	</ul>
</nav>
