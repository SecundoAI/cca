import { ConvexHttpClient } from 'convex/browser';
import type { FunctionReference } from 'convex/server';
import { config } from 'dotenv';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';

import { expect, test } from '@playwright/test';

import { api } from '../src/convex/_generated/api';
import { clearDatabase, seedAgent } from './convex-utils';

config({ path: '.env.local', quiet: true });

if (!process.env.PUBLIC_CONVEX_URL) {
	throw new Error('PUBLIC_CONVEX_URL environment variable is required for E2E tests');
}

const convex = new ConvexHttpClient(process.env.PUBLIC_CONVEX_URL);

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
	return convex.mutation(
		'registration:petition' as unknown as FunctionReference<'mutation'>,
		args
	) as Promise<{
		nonce: string;
		petitionId: string;
	}>;
}

async function confirmRegistration(args: { petitionId: string; signature: string }) {
	return convex.action(
		'registration:confirm' as unknown as FunctionReference<'action'>,
		args
	) as Promise<{
		_id: string;
		publicKey: string;
		displayName: string;
		ccaNumber: number;
		keyFingerprint: string;
		machineBlazon: string;
		humanBlazon: string;
	}>;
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
	const signature = sign(null, Buffer.from(petition.nonce, 'hex'), privateKey).toString('hex');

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
	expect(storedAgent?.publicKey).toBe(publicKey);

	if (!storedAgent) {
		throw new Error('Expected stored agent after successful confirm');
	}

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
