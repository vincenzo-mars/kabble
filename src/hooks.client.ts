import type { HandleClientError } from '@sveltejs/kit/hooks';

// No error-monitoring service (privacy choice): unexpected errors go to the browser console only.
// 404s and errors thrown with error() are expected, so they are not logged.
export const handleError: HandleClientError = ({ kind, error, event }) => {
	if (kind === 'unknown') {
		console.error(`Unexpected error on ${event.url.pathname}`, error);
	}
};
