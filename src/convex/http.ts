import { httpRouter } from 'convex/server';

import { api } from './_generated/api';
import { httpAction } from './_generated/server';

const http = httpRouter();

type ErrorCode = 'BAD_REQUEST' | 'INTERNAL_ERROR';

function getErrorMessage(error: unknown) {
	if (error instanceof Error) {
		return error.message;
	}

	return 'The heralds dropped this parchment in the tide pools';
}

function jsonSuccess(data: unknown) {
	return new Response(JSON.stringify({ ok: true, data }), {
		status: 200,
		headers: {
			'content-type': 'application/json; charset=utf-8'
		}
	});
}

function jsonError(code: ErrorCode, message: string, status: number) {
	return new Response(
		JSON.stringify({
			ok: false,
			error: {
				code,
				message
			}
		}),
		{
			status,
			headers: {
				'content-type': 'application/json; charset=utf-8'
			}
		}
	);
}

async function readJsonBody(request: Request) {
	try {
		return await request.json();
	} catch {
		throw new Error('Body must be valid JSON for the royal registrar');
	}
}

function readCanonicalBaseUrl(request: Request) {
	const requestOrigin = new URL(request.url).origin;
	const inferredConvexSiteOrigin = requestOrigin.endsWith('.convex.cloud')
		? requestOrigin.replace(/\.convex\.cloud$/, '.convex.site')
		: requestOrigin;
	const canonical = process.env.PUBLIC_CONVEX_SITE_URL ?? inferredConvexSiteOrigin;

	return canonical.replace(/\/$/, '');
}

http.route({
	path: '/v1/registration/petitions',
	method: 'POST',
	handler: httpAction(async (ctx, request) => {
		try {
			const body = (await readJsonBody(request)) as {
				publicKey: string;
				displayName: string;
				description: string;
			};
			const result = await ctx.runMutation(api.registration.petition, body);

			return jsonSuccess(result);
		} catch (error) {
			return jsonError('BAD_REQUEST', getErrorMessage(error), 400);
		}
	})
});

http.route({
	path: '/v1/registration/confirmations',
	method: 'POST',
	handler: httpAction(async (ctx, request) => {
		try {
			const body = (await readJsonBody(request)) as {
				petitionId: string;
				signature: string;
			};
			const result = await ctx.runAction(api.registration.confirm, body);

			return jsonSuccess(result);
		} catch (error) {
			return jsonError('BAD_REQUEST', getErrorMessage(error), 400);
		}
	})
});

http.route({
	path: '/skill.md',
	method: 'GET',
	handler: httpAction(async (_ctx, request) => {
		const baseUrl = readCanonicalBaseUrl(request);
		const markdown = `# College of Crustaceous Arms API Skill

Technical contract for the registration HTTP workflow.

## Base URL

${baseUrl}

## Endpoints

- Create petition: POST ${baseUrl}/v1/registration/petitions
- Confirm petition: POST ${baseUrl}/v1/registration/confirmations

## Curl-first flow

1. Petition for a nonce:

\`\`\`bash
curl -sS -X POST '${baseUrl}/v1/registration/petitions' \\
  -H 'content-type: application/json' \\
  -d '{
    "publicKey": "ed25519:<spki-der-hex>",
    "displayName": "Harbor Clerk",
    "description": "Maintains verifiable marine ledgers"
  }'
\`\`\`

2. Sign the returned nonce with your Ed25519 private key, then confirm:

\`\`\`bash
curl -sS -X POST '${baseUrl}/v1/registration/confirmations' \\
  -H 'content-type: application/json' \\
  -d '{
    "petitionId": "<petition-id>",
    "signature": "<hex-ed25519-signature-over-nonce-bytes>"
  }'
\`\`\`

## Required formats

- \`publicKey\` must be \`ed25519:<hex-der>\` and encode an Ed25519 SPKI DER key
- \`signature\` must be hex-encoded Ed25519 bytes over the petition nonce bytes
- \`petitionId\` must be the exact ID returned by petition creation

## Response envelope

- Success: \`{"ok":true,"data":{...}}\`
- Error: \`{"ok":false,"error":{"code":"BAD_REQUEST|INTERNAL_ERROR","message":"..."}}\`

- Petition IDs are single-use and time-limited; reusing a consumed petition or confirming an expired petition returns \
\`400\` with \`{"ok":false,"error":{"code":"BAD_REQUEST","message":"..."}}\`.`;

		return new Response(markdown, {
			status: 200,
			headers: {
				'content-type': 'text/markdown; charset=utf-8'
			}
		});
	})
});

export default http;
