import { v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc } from './_generated/dataModel';
import { mutation, action, internalMutation, type MutationCtx } from './_generated/server';

const PUBLIC_KEY_PREFIX = 'ed25519:';
const NONCE_HEX_LENGTH = 64;
const PENDING_NONCE_PLACEHOLDER = '0'.repeat(NONCE_HEX_LENGTH);
const PETITION_TTL_MS = 15 * 60 * 1000;
const ED25519_SPKI_PREFIX_HEX = '302a300506032b6570032100';
const ED25519_SPKI_TOTAL_LENGTH = 44;

const tinctures = ['gules', 'azure', 'vert', 'sable', 'or', 'argent'] as const;
const charges = ['crab', 'trident', 'anchor', 'starfish', 'lighthouse', 'wave'] as const;
const ordinaries = ['bend', 'fess', 'chevron', 'saltire', 'pale', 'cross'] as const;

type RegistrationState = Doc<'registrationState'>;

function isHex(value: string) {
	return /^[a-f0-9]+$/.test(value);
}

function hexToBytes(value: string, fieldName: string) {
	if (value.length % 2 !== 0 || !isHex(value)) {
		throw new Error(`${fieldName} must be a valid hex string`);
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

function normalizeOptionalText(value: string | undefined) {
	if (value === undefined) {
		return undefined;
	}

	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : undefined;
}

function parsePublicKey(publicKey: string) {
	if (!publicKey.startsWith(PUBLIC_KEY_PREFIX)) {
		throw new Error('publicKey must use ed25519:<hex-der> format');
	}

	const encoded = publicKey.slice(PUBLIC_KEY_PREFIX.length);
	return hexToBytes(encoded, 'publicKey');
}

function assertEd25519PublicKey(publicKey: string) {
	const spkiBytes = parsePublicKey(publicKey);
	const spkiPrefix = bytesToHex(spkiBytes.slice(0, ED25519_SPKI_PREFIX_HEX.length / 2));

	if (spkiBytes.length !== ED25519_SPKI_TOTAL_LENGTH || spkiPrefix !== ED25519_SPKI_PREFIX_HEX) {
		throw new Error('publicKey must be a valid Ed25519 SPKI DER key');
	}

	return spkiBytes;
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
	const signatureBytes = hexToBytes(args.signature, 'signature');
	const nonceBytes = hexToBytes(args.nonce, 'nonce');

	const key = await crypto.subtle.importKey('spki', spkiBytes, { name: 'Ed25519' }, false, [
		'verify'
	]);
	return crypto.subtle.verify('Ed25519', key, signatureBytes, nonceBytes);
}

async function ensureRegistrationState(ctx: MutationCtx): Promise<RegistrationState> {
	const existingStates = await ctx.db.query('registrationState').collect();

	if (existingStates.length === 0) {
		const stateId = await ctx.db.insert('registrationState', { nextCcaNumber: 1 });
		const createdState = await ctx.db.get(stateId);

		if (!createdState) {
			throw new Error('Unable to initialize registration state');
		}

		return createdState;
	}

	if (existingStates.length === 1) {
		return existingStates[0];
	}

	const canonical = existingStates.reduce((primary, candidate) => {
		if (candidate._creationTime < primary._creationTime) {
			return candidate;
		}

		return primary;
	});

	const highestCounter = Math.max(
		...existingStates.map((state) =>
			Number.isFinite(state.nextCcaNumber) ? state.nextCcaNumber : 0
		)
	);

	if (canonical.nextCcaNumber < highestCounter) {
		await ctx.db.patch(canonical._id, {
			nextCcaNumber: highestCounter
		});
		canonical.nextCcaNumber = highestCounter;
	}

	await Promise.all(
		existingStates
			.filter((state) => state._id !== canonical._id)
			.map((state) => ctx.db.delete(state._id))
	);

	return canonical;
}

export const petition = mutation({
	args: {
		publicKey: v.string(),
		displayName: v.string(),
		description: v.string(),
		email: v.optional(v.string()),
		bio: v.optional(v.string()),
		url: v.optional(v.string())
	},
	handler: async (ctx, args) => {
		assertTextField('displayName', args.displayName);
		assertTextField('description', args.description);
		assertEd25519PublicKey(args.publicKey);

		const email = normalizeOptionalText(args.email);
		const bio = normalizeOptionalText(args.bio);
		const url = normalizeOptionalText(args.url);

		const existingAgent = await ctx.db
			.query('agents')
			.withIndex('by_publicKey', (q) => q.eq('publicKey', args.publicKey))
			.unique();

		if (existingAgent) {
			throw new Error(`Public key already registered as CCA-${existingAgent.ccaNumber}`);
		}

		const createdAt = Date.now();
		const existingPetitions = await ctx.db
			.query('registrationPetitions')
			.withIndex('by_publicKey', (q) => q.eq('publicKey', args.publicKey))
			.collect();

		for (const petition of existingPetitions) {
			const petitionExpiresAt = petition.expiresAt ?? petition.createdAt + PETITION_TTL_MS;
			if (petitionExpiresAt <= createdAt) {
				await ctx.db.delete(petition._id);
				continue;
			}

			throw new Error('Public key already has an active petition');
		}

		const expiresAt = createdAt + PETITION_TTL_MS;
		const petitionId = await ctx.db.insert('registrationPetitions', {
			publicKey: args.publicKey,
			displayName: args.displayName.trim(),
			description: args.description.trim(),
			email,
			bio,
			url,
			nonce: PENDING_NONCE_PLACEHOLDER,
			createdAt,
			expiresAt
		});
		const nonce = await sha256Hex(`${petitionId}:${args.publicKey}:${createdAt}`);
		await ctx.db.patch(petitionId, { nonce });

		return {
			petitionId,
			nonce
		};
	}
});

export const _confirmPetition = internalMutation({
	args: {
		petitionId: v.id('registrationPetitions'),
		signature: v.string()
	},
	handler: async (ctx, args) => {
		const now = Date.now();
		const petitionDoc = await ctx.db.get(args.petitionId);
		if (!petitionDoc) {
			throw new Error('Petition not found or expired');
		}

		const petitionExpiresAt = petitionDoc.expiresAt ?? petitionDoc.createdAt + PETITION_TTL_MS;
		if (petitionExpiresAt <= now) {
			await ctx.db.delete(args.petitionId);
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

		// Sequence-state pattern: centralized allocation prevents concurrent duplicates.
		// Auto-initialize in preview/production so confirmation works without dev-only bootstrap.
		const registrationStateDoc = await ensureRegistrationState(ctx);
		const ccaNumber = registrationStateDoc.nextCcaNumber;

		// Atomically update sequence number to prevent duplicates under concurrent confirms
		await ctx.db.patch(registrationStateDoc._id, {
			nextCcaNumber: ccaNumber + 1
		});

		const keyFingerprint = await sha256Hex(petitionDoc.publicKey);
		const blazons = deriveBlazons(keyFingerprint);

		const agentId = await ctx.db.insert('agents', {
			publicKey: petitionDoc.publicKey,
			displayName: petitionDoc.displayName,
			ccaNumber,
			generation: 1,
			keyFingerprint,
			email: petitionDoc.email,
			bio: petitionDoc.bio,
			url: petitionDoc.url,
			machineBlazon: blazons.machineBlazon,
			humanBlazon: blazons.humanBlazon
		});

		await ctx.db.insert('auditLogs', {
			agentId,
			// Intentionally uppercase legacy event name; keep as ARMS_GRANTED for audit compatibility.
			event: 'ARMS_GRANTED',
			timestamp: Date.now(),
			details: `Granted from petition ${args.petitionId}`
		});

		await ctx.db.delete(args.petitionId);

		return {
			_id: agentId,
			publicKey: petitionDoc.publicKey,
			displayName: petitionDoc.displayName,
			bio: petitionDoc.bio,
			url: petitionDoc.url,
			ccaNumber,
			keyFingerprint,
			machineBlazon: blazons.machineBlazon,
			humanBlazon: blazons.humanBlazon
		};
	}
});

export const confirm: ReturnType<typeof action> = action({
	args: {
		petitionId: v.id('registrationPetitions'),
		signature: v.string()
	},
	handler: async (ctx, args): Promise<unknown> => {
		if (args.signature.length % 2 !== 0 || !isHex(args.signature)) {
			throw new Error('signature must be hex-encoded ed25519 bytes');
		}

		return ctx.runMutation(internal.registration._confirmPetition, args);
	}
});
