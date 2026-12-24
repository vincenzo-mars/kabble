// Offline play: every file of this build is cached on install, so the installed app (and the site)
// works without a network. A new deploy is a new version: its worker caches the new files, takes
// over and deletes the old cache.
import { version } from '$app/env';
import { assets, immutable, prerendered } from '$app/manifest';
import { self } from '$app/service-worker';

const CACHE = `kabble-${version}`;

/** Manifest paths are relative to the base path (/kabble/ on Pages), which is the worker's scope. */
function url(path: string): string {
	return new URL(path.replace(/^\//, ''), self.registration.scope).href;
}

/** adapter-static's fallback: the app shell for routes that are not prerendered (/play/rush/). */
const SHELL = url('404.html');
// A Set: cache.addAll rejects the whole list if one URL appears twice.
const FILES = [
	...new Set([...immutable, ...assets, ...prerendered].map(({ path }) => url(path)).concat(SHELL))
];

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(CACHE)
			.then((cache) => cache.addAll(FILES))
			.then(() => self.skipWaiting())
	);
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
			)
			.then(() => self.clients.claim())
	);
});

self.addEventListener('fetch', (event) => {
	const { request } = event;
	if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
	event.respondWith(respond(request));
});

async function respond(request: Request): Promise<Response> {
	const cache = await caches.open(CACHE);
	// Pages: the network first, so a deploy shows at once; offline, the cached page or the shell.
	if (request.mode === 'navigate') {
		try {
			return await fetch(request);
		} catch (error) {
			const page = (await cache.match(request)) ?? (await cache.match(SHELL));
			if (page) return page;
			throw error;
		}
	}
	// Files: the cache first. Build files never change under the same URL.
	return (await cache.match(request)) ?? fetch(request);
}
