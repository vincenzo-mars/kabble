<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import IconButton from './IconButton.svelte';

	interface Props {
		open: boolean;
		onclose: () => void;
	}

	let { open, onclose }: Props = $props();
	let dialog: HTMLDialogElement;

	$effect(() => {
		if (open && !dialog.open) dialog.showModal();
		else if (!open && dialog.open) dialog.close();
	});
</script>

<!--
	Safari on iPhone and iPad cannot be asked to install a page: two steps in its Share menu do it.
	A tap outside the sheet closes it, like Escape.
-->
<dialog
	bind:this={dialog}
	aria-labelledby="install-title"
	{onclose}
	onclick={(event) => {
		if (event.target === dialog) onclose();
	}}
>
	<div class="sheet">
		<h2 id="install-title">{m.install_title()}</h2>
		<ol>
			<li>
				{m.install_step_share()}
				<!-- Safari's Share icon: a box with an arrow up. -->
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M12 3v12M8 7l4-4 4 4" />
					<path d="M8.5 10H6v10.5h12V10h-2.5" />
				</svg>
			</li>
			<li>{m.install_step_add()}</li>
		</ol>
		<span class="close">
			<IconButton icon="close" small label={m.install_close()} onclick={onclose} />
		</span>
	</div>
</dialog>

<style>
	dialog {
		width: min(100% - 2 * var(--space-6), 22rem);
		padding: 0;
		border: 0;
		background: none;
		overflow: visible;
	}

	dialog::backdrop {
		background: var(--color-scrim);
	}

	/* A sheet of cardstock, like the menus. */
	.sheet {
		position: relative;
		display: grid;
		gap: var(--space-3);
		padding: var(--space-6) var(--space-6) var(--space-4);
		border-radius: var(--radius-2);
		background: var(--texture-grain), var(--color-card);
		box-shadow: var(--shadow-lift);
		color: var(--color-ink);
		rotate: -1deg;
	}

	h2 {
		margin: 0;
		font-family: var(--font-hand);
		font-size: 30px;
		font-weight: 400;
		line-height: 1.1;
	}

	ol {
		display: grid;
		gap: var(--space-2);
		margin: 0;
		padding-left: var(--space-6);
		font-size: 17px;
		line-height: 1.35;
	}

	svg {
		width: 22px;
		height: 22px;
		vertical-align: -5px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.close {
		position: absolute;
		top: var(--space-2);
		right: var(--space-2);
	}
</style>
