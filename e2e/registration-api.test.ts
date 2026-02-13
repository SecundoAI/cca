import { ConvexHttpClient } from 'convex/browser';
import { config } from 'dotenv';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';

import { expect, test } from '@playwright/test';

import { api } from '../src/convex/_generated/api';
import type { Id } from '../src/convex/_generated/dataModel';
import { clearDatabase, seedAgent } from './convex-utils';

config({ path: '.env.local', quiet: true });

let convex: ConvexHttpClient;
let HTTP_BASE_URL: string;

test.beforeAll(async () => {
	const convexUrl = process.env.PUBLIC_CONVEX_URL?.trim();
	const siteUrl = process.env.PUBLIC_CONVEX_SITE_URL?.trim();

	if (!convexUrl || !siteUrl) {
		test.skip(
			true,
			'PUBLIC_CONVEX_URL and PUBLIC_CONVEX_SITE_URL are required; skipping registration API tests'
		);
	}

	convex = new ConvexHttpClient(convexUrl!);
	HTTP_BASE_URL = siteUrl!.replace(/\/$/, '');
});
const PETITION_NOT_FOUND_OR_EXPIRED = 'Petition not found or expired';

type RegistrationHttpPayload<TData> =
	| { ok: true; data: TData }
	| { ok: false; error: { code: string; message: string } };

function buildKeyPair() {
	const { publicKey, privateKey } = generateKeyPairSync('ed25519');
	const publicKeyDer = publicKey.export({ format: 'der', type: 'spki' });

	return {
		publicKey: `ed25519:${publicKeyDer.toString('hex')}`,
		privateKey
	};
}

async function petitionRegistration(args: {
	publicKey: string;
	displayName: string;
	description: string;
	email?: string;
	bio?: string;
	url?: string;
}) {
	const { response, payload } = await petitionRegistrationRequest(args);

	if (!response.ok || !payload.ok) {
		throw new Error(
			payload.ok ? `Request failed with status ${response.status}` : payload.error.message
		);
	}

	return payload.data;
}

async function petitionRegistrationRequest(body: unknown) {
	const response = await fetch(`${HTTP_BASE_URL}/v1/registration/petitions`, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(body)
	});

	const payload = (await response.json()) as RegistrationHttpPayload<{
		nonce: string;
		petitionId: Id<'registrationPetitions'>;
	}>;

	return { response, payload };
}

async function confirmRegistration(args: {
	petitionId: Id<'registrationPetitions'>;
	signature: string;
}) {
	const { response, payload } = await confirmRegistrationRequest(args);

	if (!response.ok || !payload.ok) {
		throw new Error(
			payload.ok ? `Request failed with status ${response.status}` : payload.error.message
		);
	}

	return payload.data;
}

async function confirmRegistrationRequest(body: unknown) {
	const response = await fetch(`${HTTP_BASE_URL}/v1/registration/confirmations`, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(body)
	});

	const payload = (await response.json()) as RegistrationHttpPayload<{
		_id: string;
		publicKey: string;
		displayName: string;
		bio?: string;
		url?: string;
		ccaNumber: number;
		keyFingerprint: string;
		machineBlazon: string;
		humanBlazon: string;
	}>;

	return { response, payload };
}

test('skill markdown advertises Convex HTTP registration endpoints', async () => {
	const response = await fetch(`${HTTP_BASE_URL}/skill.md`);
	const markdown = await response.text();

	expect(response.status).toBe(200);
	expect(response.headers.get('content-type')).toContain('text/markdown');
	expect(markdown).toContain(HTTP_BASE_URL);
	expect(markdown).toContain(`${HTTP_BASE_URL}/v1/registration/petitions`);
	expect(markdown).toContain(`${HTTP_BASE_URL}/v1/registration/confirmations`);
	expect(markdown).toContain('INVALID_REQUEST_BODY');
	expect(markdown).toContain('INVALID_PUBLIC_KEY');
	expect(markdown).toContain('PUBLIC_KEY_ALREADY_REGISTERED');
	expect(markdown).toContain('ACTIVE_PETITION_EXISTS');
	expect(markdown).toContain('INVALID_SIGNATURE');
	expect(markdown).toContain('PETITION_NOT_FOUND_OR_EXPIRED');
	expect(markdown).toContain('INTERNAL_ERROR');
	expect(markdown).toContain('curl');
});

test('registration endpoints return stable JSON envelope for errors', async () => {
	const { response, payload } = await petitionRegistrationRequest({
		publicKey: 'ed25519:deadbeef',
		displayName: 'Not Valid',
		description: 'A malformed key should fail cleanly'
	});

	expect(response.status).toBe(400);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('INVALID_PUBLIC_KEY');
	expect(payload.error.message).toContain('publicKey');
});

async function seedRegistrationPetition(args: {
	publicKey: string;
	displayName: string;
	description: string;
	nonce: string;
	createdAt: number;
	expiresAt: number;
}) {
	return convex.mutation(api.dev.seedRegistrationPetition, args);
}

function signPetitionNonce(
	nonce: string,
	privateKey: ReturnType<typeof buildKeyPair>['privateKey']
) {
	return sign(null, Buffer.from(nonce, 'hex'), privateKey).toString('hex');
}

test.beforeEach(async () => {
	await clearDatabase();
});

test('petition returns nonce and petition id for a new key', async () => {
	const { publicKey } = buildKeyPair();

	const petition = await petitionRegistration({
		publicKey,
		displayName: 'Coral Witness',
		description: 'Maintains verifiable observations for reef telemetry'
	});

	expect(petition.nonce).toMatch(/^[a-f0-9]{64}$/);
	expect(petition.petitionId.length).toBeGreaterThan(0);
});

test('confirm auto-initializes registration state and creates the first agent', async () => {
	const { publicKey, privateKey } = buildKeyPair();
	const displayName = 'Mare Ledger';

	const petition = await petitionRegistration({
		publicKey,
		displayName,
		description: 'Preserves a canon of maritime data provenance'
	});
	const signature = signPetitionNonce(petition.nonce, privateKey);

	const agent = await confirmRegistration({ petitionId: petition.petitionId, signature });

	expect(agent.publicKey).toBe(publicKey);
	expect(agent.displayName).toBe(displayName);
	expect(agent.ccaNumber).toBe(1);
	expect(agent.keyFingerprint).toBe(createHash('sha256').update(publicKey).digest('hex'));
	expect(agent.machineBlazon.length).toBeGreaterThan(0);
	expect(agent.humanBlazon.length).toBeGreaterThan(0);

	const storedAgent = await convex.query(api.agents.getAgentByCcaNumber, {
		ccaNumber: agent.ccaNumber
	});

	if (!storedAgent) {
		throw new Error('Expected stored agent after successful confirm');
	}

	expect(storedAgent.publicKey).toBe(publicKey);

	const auditLog = await convex.query(api.agents.getAuditLog, { agentId: storedAgent._id });
	expect(auditLog.map((entry) => entry.event as string)).toContain('ARMS_GRANTED');
});

test('optional petition bio and url are carried to confirmation response', async () => {
	const { publicKey, privateKey } = buildKeyPair();
	const displayName = 'Signal Warden';
	const bio = 'A ledger-minded sentinel of coast and current';
	const url = 'https://signal-warden.example/path';

	const petition = await petitionRegistration({
		publicKey,
		displayName,
		description: 'Publishes verified maritime records',
		bio,
		url
	});

	const signature = signPetitionNonce(petition.nonce, privateKey);
	const agent = await confirmRegistration({ petitionId: petition.petitionId, signature });

	expect(agent.bio).toBe(bio);
	expect(agent.url).toBe(url);
});

test('optional petition email is persisted with the created agent', async () => {
	const { publicKey, privateKey } = buildKeyPair();
	const displayName = 'Harbor Ledger';
	const email = 'warden@tidalkeep.example';

	const petition = await petitionRegistration({
		publicKey,
		displayName,
		description: 'Manages coastal message lanes',
		email
	});
	const signature = signPetitionNonce(petition.nonce, privateKey);

	const agent = await confirmRegistration({ petitionId: petition.petitionId, signature });

	const storedAgent = await convex.query(api.agents.getAgentByCcaNumber, {
		ccaNumber: agent.ccaNumber
	});

	if (!storedAgent) {
		throw new Error('Expected stored agent after successful confirm');
	}

	expect(storedAgent.email).toBe(email);
});

test('petition rejects already-registered keys and includes existing CCA number', async () => {
	const { publicKey } = buildKeyPair();

	await seedAgent({
		publicKey,
		displayName: 'Anchor Notary',
		ccaNumber: 77,
		generation: 1
	});

	const { response, payload } = await petitionRegistrationRequest({
		publicKey,
		displayName: 'Anchor Notary Prime',
		description: 'Attempts duplicate registration for coverage'
	});

	expect(response.status).toBe(409);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('PUBLIC_KEY_ALREADY_REGISTERED');
	expect(payload.error.message).toContain('CCA-77');
});

test('confirm rejects malformed odd-length signatures', async () => {
	const { publicKey } = buildKeyPair();

	const petition = await petitionRegistration({
		publicKey,
		displayName: 'Tide Clerk',
		description: 'Tracks registry submissions from remote harbors'
	});

	const { response, payload } = await confirmRegistrationRequest({
		petitionId: petition.petitionId,
		signature: '0'
	});

	expect(response.status).toBe(400);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('INVALID_SIGNATURE');
	expect(payload.error.message).toContain('signature must be hex-encoded ed25519 bytes');
});

test('confirm rejects invalid signatures', async () => {
	const { publicKey } = buildKeyPair();

	const petition = await petitionRegistration({
		publicKey,
		displayName: 'Tide Clerk',
		description: 'Tracks registry submissions from remote harbors'
	});

	const { response, payload } = await confirmRegistrationRequest({
		petitionId: petition.petitionId,
		signature: '00'
	});

	expect(response.status).toBe(400);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('INVALID_SIGNATURE');
	expect(payload.error.message).toContain('Signature verification failed');
});

test('confirm rejects when petition is missing', async () => {
	const { publicKey, privateKey } = buildKeyPair();

	const petition = await petitionRegistration({
		publicKey,
		displayName: 'Harbor Sentinel',
		description: 'Verifies that missing petitions are denied'
	});
	const signature = signPetitionNonce(petition.nonce, privateKey);

	await clearDatabase();

	const { response, payload } = await confirmRegistrationRequest({
		petitionId: petition.petitionId,
		signature
	});

	expect(response.status).toBe(404);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('PETITION_NOT_FOUND_OR_EXPIRED');
	expect(payload.error.message).toBe(PETITION_NOT_FOUND_OR_EXPIRED);
});

test('confirm rejects replayed petition confirmations', async () => {
	const { publicKey, privateKey } = buildKeyPair();

	const petition = await petitionRegistration({
		publicKey,
		displayName: 'Beacon Ledger',
		description: 'Confirms a petition may only be used once'
	});
	const signature = signPetitionNonce(petition.nonce, privateKey);

	await confirmRegistration({ petitionId: petition.petitionId, signature });

	const { response, payload } = await confirmRegistrationRequest({
		petitionId: petition.petitionId,
		signature
	});

	expect(response.status).toBe(404);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('PETITION_NOT_FOUND_OR_EXPIRED');
	expect(payload.error.message).toBe(PETITION_NOT_FOUND_OR_EXPIRED);
});

test('petition rejects odd-length public keys before storing petitions', async () => {
	const { response, payload } = await petitionRegistrationRequest({
		publicKey: 'ed25519:abc',
		displayName: 'Odd Hex Key Agent',
		description: 'Attempts to petition with odd-length key bytes'
	});

	expect(response.status).toBe(400);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('INVALID_PUBLIC_KEY');
	expect(payload.error.message).toContain('publicKey');
});

test('petition rejects malformed public keys before storing petitions', async () => {
	const { response, payload } = await petitionRegistrationRequest({
		publicKey: 'ed25519:deadbeef',
		displayName: 'Malformed Key Agent',
		description: 'Attempts to petition with malformed key bytes'
	});

	expect(response.status).toBe(400);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('INVALID_PUBLIC_KEY');
	expect(payload.error.message).toContain('publicKey');
});

test('confirm rejects expired petitions', async () => {
	const { publicKey, privateKey } = buildKeyPair();
	const nonce = createHash('sha256').update(`${publicKey}:expired-case`).digest('hex');
	const createdAt = Date.now() - 60_000;
	const expiresAt = Date.now() - 1_000;

	const petitionId = await seedRegistrationPetition({
		publicKey,
		displayName: 'Expired Charter',
		description: 'Ensures confirmations fail after expiration',
		nonce,
		createdAt,
		expiresAt
	});
	const signature = signPetitionNonce(nonce, privateKey);

	const { response, payload } = await confirmRegistrationRequest({ petitionId, signature });

	expect(response.status).toBe(404);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('PETITION_NOT_FOUND_OR_EXPIRED');
	expect(payload.error.message).toBe(PETITION_NOT_FOUND_OR_EXPIRED);
});

test('petition rejects duplicate pending petitions for the same public key', async () => {
	const { publicKey } = buildKeyPair();

	await petitionRegistration({
		publicKey,
		displayName: 'First Petition',
		description: 'Creates an initial pending petition'
	});

	const { response, payload } = await petitionRegistrationRequest({
		publicKey,
		displayName: 'Second Petition',
		description: 'Attempts duplicate pending petition'
	});

	expect(response.status).toBe(409);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('ACTIVE_PETITION_EXISTS');
	expect(payload.error.message).toContain('already has an active petition');
});

test('registration endpoints reject invalid request body shapes', async () => {
	const { response: petitionResponse, payload: petitionPayload } =
		await petitionRegistrationRequest({
			publicKey: 'ed25519:deadbeef',
			displayName: 'Shape Check'
		});

	expect(petitionResponse.status).toBe(400);
	expect(petitionPayload.ok).toBe(false);
	if (petitionPayload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(petitionPayload.error.code).toBe('INVALID_REQUEST_BODY');
	expect(petitionPayload.error.message.length).toBeGreaterThan(0);

	const { response: confirmationResponse, payload: confirmationPayload } =
		await confirmRegistrationRequest({ signature: '00' });

	expect(confirmationResponse.status).toBe(400);
	expect(confirmationPayload.ok).toBe(false);
	if (confirmationPayload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(confirmationPayload.error.code).toBe('INVALID_REQUEST_BODY');
	expect(confirmationPayload.error.message.length).toBeGreaterThan(0);
});

test('petition rejects empty displayName', async () => {
	const { publicKey } = buildKeyPair();

	const { response, payload } = await petitionRegistrationRequest({
		publicKey,
		displayName: '',
		description: 'Attempts empty displayName'
	});

	expect(response.status).toBe(400);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('INVALID_REQUEST_BODY');
});

test('petition rejects whitespace-only displayName', async () => {
	const { publicKey } = buildKeyPair();

	const { response, payload } = await petitionRegistrationRequest({
		publicKey,
		displayName: '   \t\n  ',
		description: 'Attempts whitespace displayName'
	});

	expect(response.status).toBe(400);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('INVALID_REQUEST_BODY');
});

test('petition rejects empty description', async () => {
	const { publicKey } = buildKeyPair();

	const { response, payload } = await petitionRegistrationRequest({
		publicKey,
		displayName: 'Valid Name',
		description: ''
	});

	expect(response.status).toBe(400);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('INVALID_REQUEST_BODY');
});

test('petition rejects whitespace-only description', async () => {
	const { publicKey } = buildKeyPair();

	const { response, payload } = await petitionRegistrationRequest({
		publicKey,
		displayName: 'Valid Name',
		description: '   \t\n  '
	});

	expect(response.status).toBe(400);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('INVALID_REQUEST_BODY');
});

test('confirm rejects empty signature', async () => {
	const { publicKey } = buildKeyPair();

	const petition = await petitionRegistration({
		publicKey,
		displayName: 'Empty Sig Check',
		description: 'Tests empty signature rejection'
	});

	const { response, payload } = await confirmRegistrationRequest({
		petitionId: petition.petitionId,
		signature: ''
	});

	expect(response.status).toBe(400);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('INVALID_SIGNATURE');
});

test('confirm rejects whitespace-only signature', async () => {
	const { publicKey } = buildKeyPair();

	const petition = await petitionRegistration({
		publicKey,
		displayName: 'Whitespace Sig Check',
		description: 'Tests whitespace signature rejection'
	});

	const { response, payload } = await confirmRegistrationRequest({
		petitionId: petition.petitionId,
		signature: '   '
	});

	expect(response.status).toBe(400);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('INVALID_SIGNATURE');
});

test('confirm rejects already-registered public key via internal mutation path', async () => {
	const { publicKey, privateKey } = buildKeyPair();

	const petition = await petitionRegistration({
		publicKey,
		displayName: 'First Registration',
		description: 'Completes successful first registration'
	});
	const signature = signPetitionNonce(petition.nonce, privateKey);

	const agent = await confirmRegistration({ petitionId: petition.petitionId, signature });
	expect(agent.ccaNumber).toBeGreaterThan(0);

	const newKeyPair = buildKeyPair();
	const petition2 = await petitionRegistration({
		publicKey: newKeyPair.publicKey,
		displayName: 'Different Agent',
		description: 'Creates a petition with a different key'
	});

	await seedAgent({
		publicKey: newKeyPair.publicKey,
		displayName: 'Already Registered',
		ccaNumber: 100,
		generation: 1
	});

	const signature2 = signPetitionNonce(petition2.nonce, newKeyPair.privateKey);

	const { response, payload } = await confirmRegistrationRequest({
		petitionId: petition2.petitionId,
		signature: signature2
	});

	expect(response.status).toBe(409);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('PUBLIC_KEY_ALREADY_REGISTERED');
	expect(payload.error.message).toContain('CCA-100');
});

test('petition rejects malformed petitionId format in confirmation', async () => {
	const { response, payload } = await confirmRegistrationRequest({
		petitionId: 'not-a-valid-uuid' as Id<'registrationPetitions'>,
		signature: '00'
	});

	expect(response.status).toBe(400);
	expect(payload.ok).toBe(false);
	if (payload.ok) {
		throw new Error('Expected an error payload');
	}

	expect(payload.error.code).toBe('INVALID_REQUEST_BODY');
});
