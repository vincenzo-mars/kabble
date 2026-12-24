// Installing the game as an app (PWA): which way this browser offers it.

/**
 * iPhone and iPad Safari never offer an install prompt to a page: the player adds the app from the
 * Share menu. iPadOS reports a Mac, told apart by its touch screen.
 */
export function isAppleMobile(userAgent: string, maxTouchPoints: number): boolean {
	return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
}

/** Chromium's install prompt, held until the player asks for it (not in the DOM types yet). */
export interface BeforeInstallPromptEvent extends Event {
	prompt(): Promise<void>;
	readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
