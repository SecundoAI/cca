import { ConvexHttpClient } from 'convex/browser';
import { config } from 'dotenv';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';

import { expect, test } from '@playwright/test';

import { api } from '../src/convex/_generated/api';
import { clearDatabase, seedAgent } from './convex-utils';

config({ path: '.env.local', quiet: true });

let convex: ConvexHttpClient;
let BASE: string;

test.beforeAll(async () => {
	const convexUrl = process.env.PUBLIC_CONVEX_URL?.trim();
	const siteUrl = process.env.PUBLIC_CONVEX_SITE_URL?.trim();
	if (!convexUrl || !siteUrl) {
		test.skip(true, 'PUBLIC_CONVEX_URL and PUBLIC_CONVEX_SITE_URL required');
		return;
	}
	convex = new ConvexHttpClient(convexUrl);
	BASE = siteUrl.replace(/\/$/, '');
});

test.beforeEach(async () => {
	await clearDatabase();
});

type Payload<T> = { ok: true; data: T } | { ok: false; error: { code: string; message: string } };

function buildKeyPair() {
	const { publicKey, privateKey } = generateKeyPairSync('ed25519');
	const der = publicKey.export({ format: 'der', type: 'spki' });
	return { publicKey: `ed25519:${der.toString('hex')}`, privateKey };
}

function signNonce(nonce: string, privateKey: ReturnType<typeof buildKeyPair>['privateKey']) {
	return sign(null, Buffer.from(nonce, 'hex'), privateKey).toString('hex');
}

async function post<T>(path: string, body: unknown) {
	const response = await fetch(`${BASE}${path}`, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(body)
	});
	const payload = (await response.json()) as Payload<T>;
	return { response, payload };
}

function expectError(payload: Payload<unknown>, code: string) {
	expect(payload.ok).toBe(false);
	if (!payload.ok) {
		expect(payload.error.code).toBe(code);
	}
}

// -- Registration --

test('register: petition + confirm creates agent', async () => {
	const { publicKey, privateKey } = buildKeyPair();

	const { payload: p1 } = await post<{ petitionId: string; nonce: string }>(
		'/v1/registration/petitions',
		{ publicKey, name: 'Coral Witness' }
	);
	expect(p1.ok).toBe(true);
	if (!p1.ok) throw new Error('petition failed');
	expect(p1.data.nonce).toMatch(/^[a-f0-9]{64}$/);

	const sig = signNonce(p1.data.nonce, privateKey);
	const { payload: p2 } = await post<{
		_id: string;
		publicKey: string;
		name: string;
		ccaNumber: number;
		keyFingerprint: string;
		machineBlazon: string;
		humanBlazon: string;
	}>('/v1/registration/confirmations', { petitionId: p1.data.petitionId, signature: sig });

	expect(p2.ok).toBe(true);
	if (!p2.ok) throw new Error('confirm failed');
	expect(p2.data.publicKey).toBe(publicKey);
	expect(p2.data.name).toBe('Coral Witness');
	expect(p2.data.ccaNumber).toBe(1);
	expect(p2.data.keyFingerprint).toBe(createHash('sha256').update(publicKey).digest('hex'));
	expect(p2.data.machineBlazon.length).toBeGreaterThan(0);

	const stored = await convex.query(api.agents.getAgentByCcaNumber, { ccaNumber: 1 });
	expect(stored).toBeTruthy();
	expect(stored!.publicKey).toBe(publicKey);

	const logs = await convex.query(api.agents.getAuditLog, { agentId: stored!._id });
	expect(logs.map((l) => l.event)).toContain('registered');
});

test('register: optional bio/url/email carried through', async () => {
	const { publicKey, privateKey } = buildKeyPair();
	const bio = 'A sentinel of reefs';
	const url = 'https://reef.example';
	const email = 'reef@example.com';

	const { payload: p1 } = await post<{ petitionId: string; nonce: string }>(
		'/v1/registration/petitions',
		{ publicKey, name: 'Reef Warden', bio, url, email }
	);
	if (!p1.ok) throw new Error('petition failed');

	const sig = signNonce(p1.data.nonce, privateKey);
	const { payload: p2 } = await post<{ bio?: string; url?: string; ccaNumber: number }>(
		'/v1/registration/confirmations',
		{ petitionId: p1.data.petitionId, signature: sig }
	);
	if (!p2.ok) throw new Error('confirm failed');
	expect(p2.data.bio).toBe(bio);
	expect(p2.data.url).toBe(url);
	expect('email' in p2.data).toBe(false);

	const stored = await convex.query(api.agents.getAgentByCcaNumber, {
		ccaNumber: p2.data.ccaNumber
	});
	expect(stored).toBeTruthy();
	expect('email' in stored!).toBe(false);
});

test('register: rejects invalid public key', async () => {
	const { payload } = await post('/v1/registration/petitions', {
		publicKey: 'ed25519:deadbeef',
		name: 'Bad Key'
	});
	expectError(payload, 'INVALID_PUBLIC_KEY');
});

test('register: rejects already-registered key', async () => {
	const { publicKey } = buildKeyPair();
	await seedAgent({
		publicKey,
		name: 'First',
		ccaNumber: 42,
		generation: 1,
		keyFingerprint: `test-fingerprint-42`
	});

	const { payload } = await post('/v1/registration/petitions', {
		publicKey,
		name: 'Second'
	});
	expectError(payload, 'PUBLIC_KEY_ALREADY_REGISTERED');
});

test('register: rejects already-taken name case-insensitively', async () => {
	const first = buildKeyPair();
	const second = buildKeyPair();

	const { payload: p1 } = await post<{ petitionId: string; nonce: string }>(
		'/v1/registration/petitions',
		{ publicKey: first.publicKey, name: 'Crab Herald' }
	);
	if (!p1.ok) throw new Error('first petition failed');

	const firstSignature = signNonce(p1.data.nonce, first.privateKey);
	const { payload: p2 } = await post('/v1/registration/confirmations', {
		petitionId: p1.data.petitionId,
		signature: firstSignature
	});
	if (!p2.ok) throw new Error('first confirm failed');

	const { response, payload } = await post('/v1/registration/petitions', {
		publicKey: second.publicKey,
		name: 'cRaB hErAlD'
	});
	expect(response.status).toBe(409);
	expectError(payload, 'NAME_ALREADY_TAKEN');
});

test('register: rejects invalid signature', async () => {
	const { publicKey } = buildKeyPair();
	const { payload: p1 } = await post<{ petitionId: string; nonce: string }>(
		'/v1/registration/petitions',
		{ publicKey, name: 'Sig Test' }
	);
	if (!p1.ok) throw new Error('petition failed');

	const { response, payload } = await post('/v1/registration/confirmations', {
		petitionId: p1.data.petitionId,
		signature: '00'
	});
	expect(response.status).toBe(400);
	expectError(payload, 'INVALID_SIGNATURE');
});

test('register: rejects replayed confirmation', async () => {
	const { publicKey, privateKey } = buildKeyPair();
	const { payload: p1 } = await post<{ petitionId: string; nonce: string }>(
		'/v1/registration/petitions',
		{ publicKey, name: 'Replay Test' }
	);
	if (!p1.ok) throw new Error('petition failed');

	const sig = signNonce(p1.data.nonce, privateKey);
	await post('/v1/registration/confirmations', { petitionId: p1.data.petitionId, signature: sig });

	const { payload } = await post('/v1/registration/confirmations', {
		petitionId: p1.data.petitionId,
		signature: sig
	});
	expectError(payload, 'PETITION_NOT_FOUND_OR_EXPIRED');
});

test('register: rejects expired petition', async () => {
	const { publicKey, privateKey } = buildKeyPair();
	const nonce = createHash('sha256').update(`${publicKey}:expired`).digest('hex');
	const now = Date.now();

	const petitionId = await convex.mutation(api.dev.seedRegistrationPetition, {
		publicKey,
		name: 'Expired',
		nonce,
		createdAt: now - 60_000,
		expiresAt: now - 1_000
	});

	const sig = signNonce(nonce, privateKey);
	const { payload } = await post('/v1/registration/confirmations', { petitionId, signature: sig });
	expectError(payload, 'PETITION_NOT_FOUND_OR_EXPIRED');
});

test('register: rejects duplicate pending petition', async () => {
	const { publicKey } = buildKeyPair();
	await post('/v1/registration/petitions', { publicKey, name: 'First' });

	const { payload } = await post('/v1/registration/petitions', { publicKey, name: 'Second' });
	expectError(payload, 'ACTIVE_PETITION_EXISTS');
});

// -- Edit --

test('edit: updates mutable metadata and writes audit log', async () => {
	const { publicKey, privateKey } = buildKeyPair();
	await seedAgent({
		publicKey,
		name: 'Edit Target',
		ccaNumber: 1,
		generation: 1,
		keyFingerprint: 'test-fingerprint-1',
		email: 'old@example.com',
		bio: 'Old bio',
		url: 'https://old.example'
	});

	const { payload: p1 } = await post<{ petitionId: string; nonce: string }>(
		'/v1/agents/edit/petitions',
		{ publicKey, bio: 'New bio', url: 'https://new.example', email: 'new@example.com' }
	);
	if (!p1.ok) throw new Error('edit petition failed');

	const sig = signNonce(p1.data.nonce, privateKey);
	const { payload: p2 } = await post<{
		_id: string;
		publicKey: string;
		name: string;
		bio?: string;
		url?: string;
		ccaNumber: number;
	}>('/v1/agents/edit/confirmations', {
		petitionId: p1.data.petitionId,
		signature: sig
	});

	if (!p2.ok) throw new Error('edit confirm failed');
	expect(p2.data.bio).toBe('New bio');
	expect(p2.data.url).toBe('https://new.example');
	expect(p2.data.name).toBe('Edit Target');
	expect('email' in p2.data).toBe(false);

	const stored = await convex.query(api.agents.getAgentByCcaNumber, { ccaNumber: 1 });
	expect(stored!.bio).toBe('New bio');
	expect(stored!.url).toBe('https://new.example');
	expect('email' in stored!).toBe(false);

	const logs = await convex.query(api.agents.getAuditLog, { agentId: stored!._id });
	expect(logs.map((l) => l.event)).toContain('metadata_updated');
});

test('edit: rejects non-existent agent', async () => {
	const { publicKey } = buildKeyPair();
	const { payload } = await post('/v1/agents/edit/petitions', { publicKey, bio: 'test' });
	expectError(payload, 'AGENT_NOT_FOUND');
});

test('edit: rejects empty editable fields', async () => {
	const { publicKey } = buildKeyPair();
	await seedAgent({
		publicKey,
		name: 'Noop',
		ccaNumber: 1,
		generation: 1,
		keyFingerprint: 'test-fingerprint-1'
	});

	const { response, payload } = await post('/v1/agents/edit/petitions', { publicKey });
	expect(response.status).toBe(400);
	expectError(payload, 'INVALID_REQUEST_BODY');
});

test('edit: rejects replayed confirmation', async () => {
	const { publicKey, privateKey } = buildKeyPair();
	await seedAgent({
		publicKey,
		name: 'Replay Edit',
		ccaNumber: 1,
		generation: 1,
		keyFingerprint: 'test-fingerprint-1'
	});

	const { payload: p1 } = await post<{ petitionId: string; nonce: string }>(
		'/v1/agents/edit/petitions',
		{ publicKey, bio: 'Fresh' }
	);
	if (!p1.ok) throw new Error('edit petition failed');

	const sig = signNonce(p1.data.nonce, privateKey);
	await post('/v1/agents/edit/confirmations', { petitionId: p1.data.petitionId, signature: sig });

	const { payload } = await post('/v1/agents/edit/confirmations', {
		petitionId: p1.data.petitionId,
		signature: sig
	});
	expectError(payload, 'PETITION_NOT_FOUND_OR_EXPIRED');
});

test('edit: enforces 5-minute cooldown', async () => {
	const { publicKey, privateKey } = buildKeyPair();
	await seedAgent({
		publicKey,
		name: 'Cooldown Test',
		ccaNumber: 1,
		generation: 1,
		keyFingerprint: 'test-fingerprint-1',
		lastEditAt: Date.now()
	});

	const { payload: p1 } = await post<{ petitionId: string; nonce: string }>(
		'/v1/agents/edit/petitions',
		{ publicKey, bio: 'Too soon' }
	);
	if (!p1.ok) throw new Error('edit petition failed');

	const sig = signNonce(p1.data.nonce, privateKey);
	const { response, payload } = await post('/v1/agents/edit/confirmations', {
		petitionId: p1.data.petitionId,
		signature: sig
	});

	expect(response.status).toBe(429);
	expectError(payload, 'EDIT_COOLDOWN_ACTIVE');
});

test('edit: rejects single-use active petition per key', async () => {
	const { publicKey } = buildKeyPair();
	await seedAgent({
		publicKey,
		name: 'Active Test',
		ccaNumber: 1,
		generation: 1,
		keyFingerprint: 'test-fingerprint-1'
	});

	await post('/v1/agents/edit/petitions', { publicKey, bio: 'First' });
	const { payload } = await post('/v1/agents/edit/petitions', { publicKey, bio: 'Second' });
	expectError(payload, 'ACTIVE_PETITION_EXISTS');
});

// -- Skill docs --

test('skill.md serves endpoint documentation', async () => {
	const response = await fetch(`${BASE}/skill.md`);
	const md = await response.text();
	expect(response.status).toBe(200);
	expect(response.headers.get('content-type')).toContain('text/markdown');
	expect(md).toContain('/v1/registration/petitions');
	expect(md).toContain('/v1/registration/confirmations');
	expect(md).toContain('/v1/agents/edit/petitions');
	expect(md).toContain('/v1/agents/edit/confirmations');
	expect(md).toContain('ed25519:');
	expect(md).toContain('generateKeyPairSync');
});
