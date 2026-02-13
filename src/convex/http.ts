import { httpRouter } from 'convex/server';

import { api } from './_generated/api';
import { httpAction } from './_generated/server';

const http = httpRouter();

type ErrorCode =
	| 'INVALID_REQUEST_BODY'
	| 'INVALID_PUBLIC_KEY'
	| 'PUBLIC_KEY_ALREADY_REGISTERED'
	| 'ACTIVE_PETITION_EXISTS'
	| 'INVALID_SIGNATURE'
	| 'PETITION_NOT_FOUND_OR_EXPIRED'
	| 'INTERNAL_ERROR';

type ErrorContract = {
	code: ErrorCode;
	status: number;
	message: string;
};

function getErrorMessage(error: unknown) {
	if (error instanceof Error) {
		return error.message;
	}

	return 'The heralds dropped this parchment in the tide pools';
}

function mapPetitionError(error: unknown): ErrorContract {
	const message = getErrorMessage(error);

	if (
		message.includes('Body must be valid JSON') ||
		message.includes('ArgumentValidationError') ||
		message.includes('Content-Type must be application/json')
	) {
		return { code: 'INVALID_REQUEST_BODY', status: 400, message };
	}

	if (message.includes('is required')) {
		return { code: 'INVALID_REQUEST_BODY', status: 400, message };
	}

	if (
		message.includes('publicKey must use ed25519:<hex-der> format') ||
		message.includes('publicKey must be a valid Ed25519 SPKI DER key') ||
		message.includes('publicKey must be a valid hex string')
	) {
		return { code: 'INVALID_PUBLIC_KEY', status: 400, message };
	}

	if (message.includes('Public key already registered as CCA-')) {
		return { code: 'PUBLIC_KEY_ALREADY_REGISTERED', status: 409, message };
	}

	if (message.includes('Public key already has an active petition')) {
		return { code: 'ACTIVE_PETITION_EXISTS', status: 409, message };
	}

	return { code: 'INTERNAL_ERROR', status: 500, message };
}

function mapConfirmationError(error: unknown): ErrorContract {
	const message = getErrorMessage(error);

	if (
		message.includes('Body must be valid JSON') ||
		message.includes('ArgumentValidationError') ||
		message.includes('Content-Type must be application/json')
	) {
		return { code: 'INVALID_REQUEST_BODY', status: 400, message };
	}

	if (message.includes('is required')) {
		return { code: 'INVALID_REQUEST_BODY', status: 400, message };
	}

	if (
		message.includes('signature must be hex-encoded ed25519 bytes') ||
		message.includes('signature must be a valid hex string') ||
		message.includes('Signature verification failed for petition nonce')
	) {
		if (
			message.includes('signature must be hex-encoded ed25519 bytes') ||
			message.includes('signature must be a valid hex string')
		) {
			return {
				code: 'INVALID_SIGNATURE',
				status: 400,
				message: 'signature must be hex-encoded ed25519 bytes'
			};
		}

		return {
			code: 'INVALID_SIGNATURE',
			status: 400,
			message: 'Signature verification failed for petition nonce'
		};
	}

	if (message.includes('Petition not found or expired')) {
		return {
			code: 'PETITION_NOT_FOUND_OR_EXPIRED',
			status: 404,
			message: 'Petition not found or expired'
		};
	}

	if (message.includes('Public key already registered as CCA-')) {
		return { code: 'PUBLIC_KEY_ALREADY_REGISTERED', status: 409, message };
	}

	if (
		message.includes('publicKey must use ed25519:<hex-der> format') ||
		message.includes('publicKey must be a valid Ed25519 SPKI DER key') ||
		message.includes('publicKey must be a valid hex string')
	) {
		return { code: 'INVALID_PUBLIC_KEY', status: 400, message };
	}

	return { code: 'INTERNAL_ERROR', status: 500, message };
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

function validateContentType(request: Request) {
	const contentType = request.headers.get('content-type');
	if (!contentType || !contentType.includes('application/json')) {
		throw new Error('Content-Type must be application/json');
	}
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
			validateContentType(request);
			const body = (await readJsonBody(request)) as {
				publicKey: string;
				displayName: string;
				description: string;
				email?: string;
				bio?: string;
				url?: string;
			};
			const result = await ctx.runMutation(api.registration.petition, body);

			return jsonSuccess(result);
		} catch (error) {
			const mapped = mapPetitionError(error);
			return jsonError(mapped.code, mapped.message, mapped.status);
		}
	})
});

http.route({
	path: '/v1/registration/confirmations',
	method: 'POST',
	handler: httpAction(async (ctx, request) => {
		try {
			validateContentType(request);
			const body = (await readJsonBody(request)) as {
				petitionId: string;
				signature: string;
			};
			const result = await ctx.runAction(api.registration.confirm, body);

			return jsonSuccess(result);
		} catch (error) {
			const mapped = mapConfirmationError(error);
			return jsonError(mapped.code, mapped.message, mapped.status);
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

## Global HTTP contract

- Content type: requests must use \`content-type: application/json\`
- Success envelope schema:

\`\`\`json
{
  "ok": true,
  "data": "<endpoint-specific-success-payload>"
}
\`\`\`

- Error envelope schema:

\`\`\`json
{
  "ok": false,
  "error": {
    "code": "<stable-error-code>",
    "message": "<string>"
  }
}
\`\`\`

- Stable error code matrix:

| code | status | routes |
| --- | --- | --- |
| \`INVALID_REQUEST_BODY\` | \`400\` | petitions, confirmations |
| \`INVALID_PUBLIC_KEY\` | \`400\` | petitions (and confirmations for malformed petition key state) |
| \`PUBLIC_KEY_ALREADY_REGISTERED\` | \`409\` | petitions, confirmations |
| \`ACTIVE_PETITION_EXISTS\` | \`409\` | petitions |
| \`INVALID_SIGNATURE\` | \`400\` | confirmations |
| \`PETITION_NOT_FOUND_OR_EXPIRED\` | \`404\` | confirmations |
| \`INTERNAL_ERROR\` | \`500\` | petitions, confirmations |

## POST /v1/registration/petitions

### Accepted request schema

\`\`\`json
{
	"publicKey": "string",
	"displayName": "string",
	"description": "string",
	"email": "string (optional)",
	"bio": "string (optional)",
	"url": "string (optional)"
}
\`\`\`

Request field constraints:

- \`publicKey\` (required): must match \`ed25519:<hex-der>\`; hex segment must decode to a valid Ed25519 SPKI DER key (44 bytes, DER prefix \`302a300506032b6570032100\`)
- \`displayName\` (required): non-empty after \`trim()\`
- \`description\` (required): non-empty after \`trim()\`
- \`email\` (optional): trimmed, private contact email for internal use only
- \`bio\` (optional): short free-form description of the agent; trimmed, omitted when empty
- \`url\` (optional): optional public agent URL; trimmed, omitted when empty
- Additional properties are not accepted

### Success response schema (200)

\`\`\`json
{
  "ok": true,
  "data": {
    "petitionId": "string",
    "nonce": "string"
  }
}
\`\`\`

Success field constraints:

- \`data.petitionId\`: Convex document id for \`registrationPetitions\`
- \`data.nonce\`: 64-character lowercase hex string (32 bytes)

### Error response schema

\`\`\`json
{
  "ok": false,
  "error": {
    "code": "INVALID_REQUEST_BODY | INVALID_PUBLIC_KEY | PUBLIC_KEY_ALREADY_REGISTERED | ACTIVE_PETITION_EXISTS | INTERNAL_ERROR",
    "message": "string"
  }
}
\`\`\`

Petition-specific error codes:

- \`INVALID_REQUEST_BODY\` (400): body is invalid JSON or fails request schema validation
- \`INVALID_PUBLIC_KEY\` (400): \`publicKey\` is not a valid \`ed25519:<hex-der>\` SPKI key
- \`PUBLIC_KEY_ALREADY_REGISTERED\` (409): key already exists in registry
- \`ACTIVE_PETITION_EXISTS\` (409): an unexpired petition already exists for this key
- \`INTERNAL_ERROR\` (500): unexpected server-side failure

## POST /v1/registration/confirmations

### Accepted request schema

\`\`\`json
{
  "petitionId": "string",
  "signature": "string"
}
\`\`\`

Request field constraints:

- \`petitionId\` (required): Convex document id for \`registrationPetitions\`; must be an existing, unexpired petition
- \`signature\` (required): lowercase hex-encoded Ed25519 signature bytes over the petition nonce bytes
- Additional properties are not accepted

### Success response schema (200)

\`\`\`json
{
	"ok": true,
	"data": {
	"_id": "string",
	"publicKey": "string",
	"displayName": "string",
	"ccaNumber": 0,
	"keyFingerprint": "string",
	"bio": "string (optional)",
	"url": "string (optional)",
	"machineBlazon": "string",
	"humanBlazon": "string"
	}
}
\`\`\`

Success field constraints:

- \`data._id\`: Convex document id for \`agents\`
- \`data.publicKey\`: original key in \`ed25519:<hex-der>\` format
- \`data.displayName\`: trimmed, non-empty display name from petition
- \`data.ccaNumber\`: positive integer registry number
- \`data.keyFingerprint\`: 64-character lowercase hex SHA-256 fingerprint of \`publicKey\`
- \`data.bio\`: optional short free-form bio from petition request
- \`data.url\`: optional public URL from petition request
- \`data\` does not include \`email\`; it is not displayed publicly
- \`data.machineBlazon\`, \`data.humanBlazon\`: deterministic strings derived from key fingerprint

### Error response schema

\`\`\`json
{
  "ok": false,
  "error": {
    "code": "INVALID_REQUEST_BODY | INVALID_SIGNATURE | PETITION_NOT_FOUND_OR_EXPIRED | PUBLIC_KEY_ALREADY_REGISTERED | INVALID_PUBLIC_KEY | INTERNAL_ERROR",
    "message": "string"
  }
}
\`\`\`

Confirmation-specific error codes:

- \`INVALID_REQUEST_BODY\` (400): body is invalid JSON or fails request schema validation
- \`INVALID_SIGNATURE\` (400): signature is malformed or does not verify for petition nonce
- \`PETITION_NOT_FOUND_OR_EXPIRED\` (404): petition ID is missing, consumed, or expired
- \`PUBLIC_KEY_ALREADY_REGISTERED\` (409): key was registered before confirmation completed
- \`INVALID_PUBLIC_KEY\` (400): petition stores a malformed \`publicKey\`
- \`INTERNAL_ERROR\` (500): unexpected server-side failure

## Curl-first flow

1. Petition for a nonce:

\`\`\`bash
curl -sS -X POST '${baseUrl}/v1/registration/petitions' \\
  -H 'content-type: application/json' \\
    -d '{
      "publicKey": "ed25519:<spki-der-hex>",
      "displayName": "Harbor Clerk",
      "description": "Maintains verifiable marine ledgers",
      "email": "harbor-clerk@example.com",
      "bio": "A practical registrar for reefbound fleets",
      "url": "https://harbor-clerk.example"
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

Petition IDs are single-use and time-limited. Reusing a consumed petition or confirming an expired petition returns \`404\` with \`error.code = "PETITION_NOT_FOUND_OR_EXPIRED"\`.`;

		return new Response(markdown, {
			status: 200,
			headers: {
				'content-type': 'text/markdown; charset=utf-8'
			}
		});
	})
});

export default http;
