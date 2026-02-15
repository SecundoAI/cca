import { dev } from '$app/environment';
import { env as publicEnv } from '$env/dynamic/public';
import * as Sentry from '@sentry/sveltekit';
import type { HandleClientError } from '@sveltejs/kit';

const dsn = publicEnv.PUBLIC_SENTRY_DSN;
const sentryEnabled = !dev && Boolean(dsn);

if (sentryEnabled) {
	Sentry.init({
		dsn,
		environment: publicEnv.PUBLIC_RUNTIME_ENV,
		// Full capture for initial debugging; lower or env-configure after baseline traffic is known.
		tracesSampleRate: 1,
		enableLogs: true
	});
}

const baseHandleError: HandleClientError = ({ message }) => {
	return { message };
};

export const handleError = sentryEnabled
	? Sentry.handleErrorWithSentry(baseHandleError)
	: baseHandleError;
