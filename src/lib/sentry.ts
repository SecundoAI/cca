import * as Sentry from '@sentry/sveltekit';

interface CaptureExceptionOptions {
	feature: string;
	action: string;
	route?: string;
	agentId?: string;
}

interface CaptureExceptionState {
	lastCapturedError: unknown;
}

function normalizeError(error: unknown) {
	if (error instanceof Error) {
		return error;
	}

	if (typeof error === 'string') {
		return new Error(error);
	}

	return new Error('Unknown error', { cause: error });
}

export function captureExceptionWithContext(error: unknown, options: CaptureExceptionOptions) {
	const normalizedError = normalizeError(error);

	Sentry.withScope((scope) => {
		scope.setTag('feature', options.feature);
		scope.setTag('action', options.action);

		if (options.route) {
			scope.setTag('route', options.route);
		}

		if (options.agentId) {
			scope.setTag('agent_id', options.agentId);
		}

		Sentry.captureException(normalizedError);
	});
}

export function captureExceptionOnceWithContext(
	error: unknown,
	options: CaptureExceptionOptions,
	state: CaptureExceptionState
) {
	if (!error || state.lastCapturedError === error) {
		return false;
	}

	state.lastCapturedError = error;
	captureExceptionWithContext(error, options);
	return true;
}
