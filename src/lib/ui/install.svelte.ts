import { isAppleMobile, type BeforeInstallPromptEvent } from './install';

/**
 * How the game can be installed here: `prompt` (Chromium holds an install prompt), `ios` (Safari on
 * iPhone and iPad: instructions for the Share menu), `none` (already an app, or not offered).
 */
export const install = $state<{ mode: 'none' | 'prompt' | 'ios' }>({ mode: 'none' });

let deferred: BeforeInstallPromptEvent | null = null;

/** Called once by the layout. */
export function initInstall(): () => void {
	const standalone =
		matchMedia('(display-mode: standalone)').matches ||
		(navigator as Navigator & { standalone?: boolean }).standalone === true;
	if (standalone) return () => {};
	if (isAppleMobile(navigator.userAgent, navigator.maxTouchPoints)) install.mode = 'ios';

	const onPrompt = (event: Event) => {
		// Keep the browser's own banner away: the footer button asks instead.
		event.preventDefault();
		deferred = event as BeforeInstallPromptEvent;
		install.mode = 'prompt';
	};
	const onInstalled = () => {
		deferred = null;
		install.mode = 'none';
	};
	window.addEventListener('beforeinstallprompt', onPrompt);
	window.addEventListener('appinstalled', onInstalled);
	return () => {
		window.removeEventListener('beforeinstallprompt', onPrompt);
		window.removeEventListener('appinstalled', onInstalled);
	};
}

/** Shows the browser's install prompt; it can be shown only once, so the button goes either way. */
export async function promptInstall(): Promise<void> {
	if (!deferred) return;
	const event = deferred;
	deferred = null;
	install.mode = 'none';
	await event.prompt();
}
