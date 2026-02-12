import type { FunctionReference } from 'convex/server';
import { v } from 'convex/values';

import { mutation, action } from './_generated/server';

const PUBLIC_KEY_PREFIX = 'ed25519:';
const NONCE_HEX_LENGTH = 64;
const PENDING_NONCE_PLACEHOLDER = '0'.repeat(NONCE_HEX_LENGTH);

const tinctures = ['gules', 'azure', 'vert', 'sable', 'or', 'argent'] as const;
const charges = ['crab', 'trident', 'anchor', 'starfish', 'lighthouse', 'wave'] as const;
const ordinaries = ['bend', 'fess', 'chevron', 'saltire', 'pale', 'cross'] as const;

function isHex(value: string) {
	return /^[a-f0-9]+$/.test(value);
}

function hexToBytes(value: string) {
	if (value.length % 2 !== 0 || !isHex(value)) {
		throw new Error('Expected a valid hex string');
	}

	const bytes = new Uint8Array(value.length / 2);
	for (let i = 0; i < value.length; i += 2) {
		bytes[i / 2] = Number.parseInt(value.slice(i, i + 2), 16);
	}

	return bytes;
}

function bytesToHex(bytes: Uint8Array) {
	return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function assertTextField(fieldName: string, value: string) {
	if (value.trim().length === 0) {
		throw new Error(`${fieldName} is required`);
	}
}

function parsePublicKey(publicKey: string) {
	if (!publicKey.startsWith(PUBLIC_KEY_PREFIX)) {
		throw new Error('publicKey must use ed25519:<hex-der> format');
	}

	const encoded = publicKey.slice(PUBLIC_KEY_PREFIX.length);
	return hexToBytes(encoded);
}

function deriveBlazons(fingerprint: string) {
	const tincture = tinctures[Number.parseInt(fingerprint.slice(0, 2), 16) % tinctures.length];
	const charge = charges[Number.parseInt(fingerprint.slice(2, 4), 16) % charges.length];
	const ordinary = ordinaries[Number.parseInt(fingerprint.slice(4, 6), 16) % ordinaries.length];

	return {
		machineBlazon: `${tincture} ${ordinary} ${charge}`,
		humanBlazon: `A ${tincture} shield bearing a ${ordinary} and a ${charge}`
	};
}

async function sha256Hex(value: string) {
	const bytes = new TextEncoder().encode(value);
	const digest = await crypto.subtle.digest('SHA-256', bytes);

	return bytesToHex(new Uint8Array(digest));
}

async function verifyNonceSignature(args: { publicKey: string; nonce: string; signature: string }) {
	if (args.nonce.length !== NONCE_HEX_LENGTH || !isHex(args.nonce)) {
		throw new Error('Petition nonce is invalid');
	}

	const spkiBytes = parsePublicKey(args.publicKey);
	const signatureBytes = hexToBytes(args.signature);
	const nonceBytes = hexToBytes(args.nonce);

	const key = await crypto.subtle.importKey('spki', spkiBytes, { name: 'Ed25519' }, false, [
		'verify'
	]);
	return crypto.subtle.verify('Ed25519', key, signatureBytes, nonceBytes);
}

export const petition = mutation({
	args: {
		publicKey: v.string(),
		displayName: v.string(),
		description: v.string()
	},
	handler: async (ctx, args) => {
		assertTextField('displayName', args.displayName);
		assertTextField('description', args.description);
		parsePublicKey(args.publicKey);

		const existingAgent = await ctx.db
			.query('agents')
			.withIndex('by_publicKey', (q) => q.eq('publicKey', args.publicKey))
			.unique();

		if (existingAgent) {
			throw new Error(`Public key already registered as CCA-${existingAgent.ccaNumber}`);
		}

		const createdAt = Date.now();
		const petitionId = await ctx.db.insert('registrationPetitions', {
			publicKey: args.publicKey,
			displayName: args.displayName.trim(),
			description: args.description.trim(),
			nonce: PENDING_NONCE_PLACEHOLDER,
			createdAt
		});
		const nonce = await sha256Hex(`${petitionId}:${args.publicKey}:${createdAt}`);
		await ctx.db.patch(petitionId, { nonce });

		return {
			petitionId,
			nonce
		};
	}
});

export const _confirmPetition = mutation({
	args: {
		petitionId: v.id('registrationPetitions'),
		signature: v.string()
	},
	handler: async (ctx, args) => {
		const petitionDoc = await ctx.db.get(args.petitionId);
		if (!petitionDoc) {
			throw new Error('Petition not found or expired');
		}

		const verified = await verifyNonceSignature({
			publicKey: petitionDoc.publicKey,
			nonce: petitionDoc.nonce,
			signature: args.signature
		});

		if (!verified) {
			throw new Error('Signature verification failed for petition nonce');
		}

		const existingAgent = await ctx.db
			.query('agents')
			.withIndex('by_publicKey', (q) => q.eq('publicKey', petitionDoc.publicKey))
			.unique();

		if (existingAgent) {
			throw new Error(`Public key already registered as CCA-${existingAgent.ccaNumber}`);
		}

		const latestAgent = await ctx.db
			.query('agents')
			.withIndex('by_ccaNumber')
			.order('desc')
			.first();
		const ccaNumber = latestAgent ? latestAgent.ccaNumber + 1 : 1;
		const keyFingerprint = await sha256Hex(petitionDoc.publicKey);
		const blazons = deriveBlazons(keyFingerprint);

		const agentId = await ctx.db.insert('agents', {
			publicKey: petitionDoc.publicKey,
			displayName: petitionDoc.displayName,
			ccaNumber,
			generation: 1,
			keyFingerprint,
			machineBlazon: blazons.machineBlazon,
			humanBlazon: blazons.humanBlazon
		});

		await ctx.db.insert('auditLogs', {
			agentId,
			event: 'ARMS_GRANTED',
			timestamp: Date.now(),
			details: `Granted from petition ${args.petitionId}`
		});

		await ctx.db.delete(args.petitionId);

		return {
			_id: agentId,
			publicKey: petitionDoc.publicKey,
			displayName: petitionDoc.displayName,
			ccaNumber,
			keyFingerprint,
			machineBlazon: blazons.machineBlazon,
			humanBlazon: blazons.humanBlazon
		};
	}
});

export const confirm = action({
	args: {
		petitionId: v.id('registrationPetitions'),
		signature: v.string()
	},
	handler: async (ctx, args) => {
		if (!isHex(args.signature)) {
			throw new Error('signature must be hex-encoded ed25519 bytes');
		}

		const confirmMutation =
			'registration:_confirmPetition' as unknown as FunctionReference<'mutation'>;

		return ctx.runMutation(confirmMutation, args);
	}
});
