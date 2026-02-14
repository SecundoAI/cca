import * as Sentry from '@sentry/sveltekit';

type CaptureLevel = 'fatal' | 'error' | 'warning' | 'log' | 'info' | 'debug';

interface CaptureExceptionOptions {
	feature: string;
	action: string;
	route?: string;
	agentId?: string;
	tags?: Record<string, string>;
	data?: Record<string, unknown>;
	level?: CaptureLevel;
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

		if (options.tags) {
			for (const [key, value] of Object.entries(options.tags)) {
				scope.setTag(key, value);
			}
		}

		if (options.data) {
			scope.setContext('error_context', options.data);
		}

		if (options.level) {
			scope.setLevel(options.level);
		}

		Sentry.captureException(normalizedError);
	});
}
