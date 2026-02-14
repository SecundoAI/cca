import * as Sentry from '@sentry/sveltekit';

type CaptureExceptionContextOptions = {
	feature: string;
	action: string;
	route?: string;
	agentId?: string;
	tags?: Record<string, string>;
	data?: Record<string, unknown>;
	level?: Sentry.SeverityLevel;
};

const normalizeError = (error: unknown) => {
	if (error instanceof Error) {
		return error;
	}

	if (typeof error === 'string') {
		return new Error(error);
	}

	if (error === null || error === undefined) {
		return new Error('Unknown error');
	}

	try {
		return new Error(JSON.stringify(error));
	} catch {
		return new Error(String(error));
	}
};

export const captureExceptionWithContext = (
	error: unknown,
	{ feature, action, route, agentId, tags, data, level }: CaptureExceptionContextOptions
) => {
	const normalizedError = normalizeError(error);

	return Sentry.withScope((scope) => {
		scope.setTag('feature', feature);
		scope.setTag('action', action);

		if (route) {
			scope.setTag('route', route);
		}

		if (agentId) {
			scope.setTag('agent_id', agentId);
		}

		if (tags) {
			for (const [key, value] of Object.entries(tags)) {
				scope.setTag(key, value);
			}
		}

		scope.setContext('metadata', {
			feature,
			action,
			route,
			agentId
		});

		if (data) {
			scope.setContext('data', data);
		}

		if (level) {
			scope.setLevel(level);
		}

		return Sentry.captureException(normalizedError);
	});
};
