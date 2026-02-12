import { ConvexHttpClient } from 'convex/browser';
import { config } from 'dotenv';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';

import { expect, test } from '@playwright/test';

import { api } from '../src/convex/_generated/api';
import type { Id } from '../src/convex/_generated/dataModel';
import { clearDatabase, seedAgent } from './convex-utils';

config({ path: '.env.local', quiet: true });

if (!process.env.PUBLIC_CONVEX_URL) {
	throw new Error('PUBLIC_CONVEX_URL environment variable is required for E2E tests');
}

const convex = new ConvexHttpClient(process.env.PUBLIC_CONVEX_URL);
const PETITION_NOT_FOUND_OR_EXPIRED = 'Petition not found or expired';
const CANONICAL_BASE_URL = process.env.PUBLIC_CONVEX_URL;
const HTTP_BASE_URL = process.env.PUBLIC_CONVEX_SITE_URL ?? process.env.PUBLIC_CONVEX_URL;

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
}) {
	const response = await fetch(`${HTTP_BASE_URL}/v1/registration/petitions`, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(args)
	});

	const payload = (await response.json()) as {
		ok: boolean;
		data?: {
			nonce: string;
			petitionId: Id<'registrationPetitions'>;
		};
		error?: { code: string; message: string };
	};

	if (!response.ok || !payload.ok || !payload.data) {
		throw new Error(payload.error?.message ?? `Request failed with status ${response.status}`);
	}

	return payload.data;
}

async function confirmRegistration(args: {
	petitionId: Id<'registrationPetitions'>;
	signature: string;
}) {
	const response = await fetch(`${HTTP_BASE_URL}/v1/registration/confirmations`, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(args)
	});

	const payload = (await response.json()) as {
		ok: boolean;
		data?: {
			_id: string;
			publicKey: string;
			displayName: string;
			ccaNumber: number;
			keyFingerprint: string;
			machineBlazon: string;
			humanBlazon: string;
		};
		error?: { code: string; message: string };
	};

	if (!response.ok || !payload.ok || !payload.data) {
		throw new Error(payload.error?.message ?? `Request failed with status ${response.status}`);
	}

	return payload.data;
}

test('skill markdown advertises Convex HTTP registration endpoints', async () => {
	const response = await fetch(`${HTTP_BASE_URL}/skill.md`);
	const markdown = await response.text();

	expect(response.status).toBe(200);
	expect(response.headers.get('content-type')).toContain('text/markdown');
	expect(markdown).toContain(CANONICAL_BASE_URL);
	expect(markdown).toContain(`${CANONICAL_BASE_URL}/v1/registration/petitions`);
	expect(markdown).toContain(`${CANONICAL_BASE_URL}/v1/registration/confirmations`);
	expect(markdown).toContain('curl');
});

test('registration endpoints return stable JSON envelope for errors', async () => {
	const response = await fetch(`${HTTP_BASE_URL}/v1/registration/petitions`, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({
			publicKey: 'ed25519:deadbeef',
			displayName: 'Not Valid',
			description: 'A malformed key should fail cleanly'
		})
	});

	const payload = (await response.json()) as {
		ok: boolean;
		error?: { code: string; message: string };
	};

	expect(response.status).toBe(400);
	expect(payload.ok).toBe(false);
	expect(payload.error?.code).toBe('BAD_REQUEST');
	expect(payload.error?.message).toContain('publicKey');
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

test('confirm verifies signature and creates the first registered agent', async () => {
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

test('petition rejects already-registered keys and includes existing CCA number', async () => {
	const { publicKey } = buildKeyPair();

	await seedAgent({
		publicKey,
		displayName: 'Anchor Notary',
		ccaNumber: 77,
		generation: 1
	});

	await expect(
		petitionRegistration({
			publicKey,
			displayName: 'Anchor Notary Prime',
			description: 'Attempts duplicate registration for coverage'
		})
	).rejects.toThrow('CCA-77');
});

test('confirm rejects invalid signatures', async () => {
	const { publicKey } = buildKeyPair();

	const petition = await petitionRegistration({
		publicKey,
		displayName: 'Tide Clerk',
		description: 'Tracks registry submissions from remote harbors'
	});

	await expect(
		confirmRegistration({
			petitionId: petition.petitionId,
			signature: '00'
		})
	).rejects.toThrow('Signature verification failed');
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

	await expect(
		confirmRegistration({
			petitionId: petition.petitionId,
			signature
		})
	).rejects.toThrow(PETITION_NOT_FOUND_OR_EXPIRED);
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

	await expect(confirmRegistration({ petitionId: petition.petitionId, signature })).rejects.toThrow(
		PETITION_NOT_FOUND_OR_EXPIRED
	);
});

test('petition rejects malformed public keys before storing petitions', async () => {
	await expect(
		petitionRegistration({
			publicKey: 'ed25519:deadbeef',
			displayName: 'Malformed Key Agent',
			description: 'Attempts to petition with malformed key bytes'
		})
	).rejects.toThrow('publicKey');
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

	await expect(confirmRegistration({ petitionId, signature })).rejects.toThrow(
		PETITION_NOT_FOUND_OR_EXPIRED
	);
});

test('petition rejects duplicate pending petitions for the same public key', async () => {
	const { publicKey } = buildKeyPair();

	await petitionRegistration({
		publicKey,
		displayName: 'First Petition',
		description: 'Creates an initial pending petition'
	});

	await expect(
		petitionRegistration({
			publicKey,
			displayName: 'Second Petition',
			description: 'Attempts duplicate pending petition'
		})
	).rejects.toThrow('already has an active petition');
});
