import { v } from 'convex/values';

import { internal } from './_generated/api';
import type { MutationCtx } from './_generated/server';
import { action, internalMutation, mutation } from './_generated/server';

const PUBLIC_KEY_PREFIX = 'ed25519:';
const NONCE_HEX_LENGTH = 64;
const PETITION_TTL_MS = 15 * 60 * 1000;
const EDIT_COOLDOWN_MS = 5 * 60 * 1000;
const ED25519_SPKI_PREFIX_HEX = '302a300506032b6570032100';
const ED25519_SPKI_TOTAL_LENGTH = 44;

const tinctures = ['gules', 'azure', 'vert', 'sable', 'or', 'argent'] as const;
const charges = ['crab', 'trident', 'anchor', 'starfish', 'lighthouse', 'wave'] as const;
const ordinaries = ['bend', 'fess', 'chevron', 'saltire', 'pale', 'cross'] as const;

function isHex(value: string) {
	return /^[a-f0-9]+$/i.test(value);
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

function normalizeOptionalText(value: string | undefined) {
	if (value === undefined) return undefined;
	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeName(value: string) {
	return value.trim().toLowerCase();
}

function parsePublicKey(publicKey: string) {
	if (!publicKey.startsWith(PUBLIC_KEY_PREFIX)) {
		throw new Error('publicKey must use ed25519:<hex-der> format');
	}
	return hexToBytes(publicKey.slice(PUBLIC_KEY_PREFIX.length), 'publicKey');
}

function assertEd25519PublicKey(publicKey: string) {
	const spkiBytes = parsePublicKey(publicKey);
	const spkiPrefix = bytesToHex(spkiBytes.slice(0, ED25519_SPKI_PREFIX_HEX.length / 2));
	if (spkiBytes.length !== ED25519_SPKI_TOTAL_LENGTH || spkiPrefix !== ED25519_SPKI_PREFIX_HEX) {
		throw new Error('publicKey must be a valid Ed25519 SPKI DER key');
	}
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

function deriveBlazons(fingerprint: string) {
	const tincture = tinctures[Number.parseInt(fingerprint.slice(0, 2), 16) % tinctures.length];
	const charge = charges[Number.parseInt(fingerprint.slice(2, 4), 16) % charges.length];
	const ordinary = ordinaries[Number.parseInt(fingerprint.slice(4, 6), 16) % ordinaries.length];
	return {
		machineBlazon: `${tincture} ${ordinary} ${charge}`,
		humanBlazon: `A ${tincture} shield bearing a ${ordinary} and a ${charge}`
	};
}

async function cleanupExpiredPetitions(
	ctx: MutationCtx,
	table: 'registrationPetitions' | 'editPetitions',
	publicKey: string,
	now: number
) {
	const docs = await ctx.db
		.query(table)
		.withIndex('by_publicKey', (q) => q.eq('publicKey', publicKey))
		.collect();

	let hasActive = false;
	for (const doc of docs) {
		if (doc.expiresAt <= now) {
			await ctx.db.delete(doc._id);
		} else {
			hasActive = true;
		}
	}
	return hasActive;
}

async function findAgentByNameInsensitive(ctx: MutationCtx, normalizedName: string) {
	const byNormalizedIndex = await ctx.db
		.query('agents')
		.withIndex('by_nameLower', (q) => q.eq('nameLower', normalizedName))
		.first();
	if (byNormalizedIndex) return byNormalizedIndex;

	const existingAgents = await ctx.db.query('agents').collect();
	return existingAgents.find((agent) => normalizeName(agent.name) === normalizedName);
}

// Convex OCC guarantees this is safe: if two mutations both read an empty table,
// the first commits and the second retries, finding the existing row.
async function ensureRegistrationState(ctx: MutationCtx) {
	const existing = await ctx.db.query('registrationState').first();
	if (existing) return existing;
	const id = await ctx.db.insert('registrationState', { nextCcaNumber: 1 });
	return (await ctx.db.get(id))!;
}

export const petition = mutation({
	args: {
		publicKey: v.string(),
		name: v.string(),
		email: v.optional(v.string()),
		bio: v.optional(v.string()),
		url: v.optional(v.string())
	},
	handler: async (ctx, args) => {
		const trimmedName = args.name.trim();
		if (trimmedName.length === 0) throw new Error('name is required');
		const normalizedName = normalizeName(trimmedName);
		assertEd25519PublicKey(args.publicKey);

		const existingAgent = await ctx.db
			.query('agents')
			.withIndex('by_publicKey', (q) => q.eq('publicKey', args.publicKey))
			.unique();
		if (existingAgent) {
			throw new Error(`Public key already registered as CCA-${existingAgent.ccaNumber}`);
		}

		const existingName = await findAgentByNameInsensitive(ctx, normalizedName);
		if (existingName) {
			throw new Error(`Name already taken as CCA-${existingName.ccaNumber}`);
		}

		const now = Date.now();
		const hasActive = await cleanupExpiredPetitions(
			ctx,
			'registrationPetitions',
			args.publicKey,
			now
		);
		if (hasActive) throw new Error('Public key already has an active petition');

		const expiresAt = now + PETITION_TTL_MS;
		const petitionId = await ctx.db.insert('registrationPetitions', {
			publicKey: args.publicKey,
			name: trimmedName,
			email: normalizeOptionalText(args.email),
			bio: normalizeOptionalText(args.bio),
			url: normalizeOptionalText(args.url),
			nonce: '0'.repeat(NONCE_HEX_LENGTH),
			createdAt: now,
			expiresAt
		});

		const nonce = await sha256Hex(`${petitionId}:${args.publicKey}:${now}`);
		await ctx.db.patch(petitionId, { nonce });

		return { petitionId, nonce };
	}
});

export const editPetition = mutation({
	args: {
		publicKey: v.string(),
		email: v.optional(v.string()),
		bio: v.optional(v.string()),
		url: v.optional(v.string())
	},
	handler: async (ctx, args) => {
		assertEd25519PublicKey(args.publicKey);

		const email = normalizeOptionalText(args.email);
		const bio = normalizeOptionalText(args.bio);
		const url = normalizeOptionalText(args.url);

		if (!email && !bio && !url) {
			throw new Error('At least one editable field (bio, url, email) must be provided');
		}

		const agent = await ctx.db
			.query('agents')
			.withIndex('by_publicKey', (q) => q.eq('publicKey', args.publicKey))
			.unique();
		if (!agent) throw new Error('No agent found for this public key');

		const now = Date.now();

		const hasActive = await cleanupExpiredPetitions(ctx, 'editPetitions', args.publicKey, now);
		if (hasActive) throw new Error('Public key already has an active edit petition');

		const expiresAt = now + PETITION_TTL_MS;
		const petitionId = await ctx.db.insert('editPetitions', {
			publicKey: args.publicKey,
			...(email && { email }),
			...(bio && { bio }),
			...(url && { url }),
			nonce: '0'.repeat(NONCE_HEX_LENGTH),
			createdAt: now,
			expiresAt
		});

		const nonce = await sha256Hex(`${petitionId}:${args.publicKey}:${now}:edit`);
		await ctx.db.patch(petitionId, { nonce });

		return { petitionId, nonce };
	}
});

export const _confirmPetition = internalMutation({
	args: {
		petitionId: v.string(),
		signature: v.string()
	},
	handler: async (ctx, args) => {
		const petitionId = ctx.db.normalizeId('registrationPetitions', args.petitionId);
		if (!petitionId) throw new Error('Petition not found or expired');

		const now = Date.now();
		const petitionDoc = await ctx.db.get(petitionId);
		if (!petitionDoc || petitionDoc.expiresAt <= now) {
			if (petitionDoc) await ctx.db.delete(petitionId);
			throw new Error('Petition not found or expired');
		}

		const verified = await verifyNonceSignature({
			publicKey: petitionDoc.publicKey,
			nonce: petitionDoc.nonce,
			signature: args.signature
		});
		if (!verified) throw new Error('Signature verification failed for petition nonce');

		const existingAgent = await ctx.db
			.query('agents')
			.withIndex('by_publicKey', (q) => q.eq('publicKey', petitionDoc.publicKey))
			.unique();
		if (existingAgent) {
			throw new Error(`Public key already registered as CCA-${existingAgent.ccaNumber}`);
		}

		const normalizedName = normalizeName(petitionDoc.name);
		const existingName = await findAgentByNameInsensitive(ctx, normalizedName);
		if (existingName) {
			await ctx.db.delete(petitionId);
			throw new Error(`Name already taken as CCA-${existingName.ccaNumber}`);
		}

		const state = await ensureRegistrationState(ctx);
		const ccaNumber = state.nextCcaNumber;
		await ctx.db.patch(state._id, { nextCcaNumber: ccaNumber + 1 });

		const keyFingerprint = await sha256Hex(petitionDoc.publicKey);
		const blazons = deriveBlazons(keyFingerprint);

		const agentId = await ctx.db.insert('agents', {
			publicKey: petitionDoc.publicKey,
			name: petitionDoc.name,
			nameLower: normalizedName,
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
			event: 'registered',
			timestamp: now,
			details: `Granted from petition ${petitionId}`
		});

		await ctx.db.delete(petitionId);

		return {
			publicKey: petitionDoc.publicKey,
			name: petitionDoc.name,
			bio: petitionDoc.bio,
			url: petitionDoc.url,
			ccaNumber,
			keyFingerprint,
			machineBlazon: blazons.machineBlazon,
			humanBlazon: blazons.humanBlazon
		};
	}
});

export const _confirmEditPetition = internalMutation({
	args: {
		petitionId: v.string(),
		signature: v.string()
	},
	handler: async (ctx, args) => {
		const petitionId = ctx.db.normalizeId('editPetitions', args.petitionId);
		if (!petitionId) throw new Error('Petition not found or expired');

		const now = Date.now();
		const petitionDoc = await ctx.db.get(petitionId);
		if (!petitionDoc || petitionDoc.expiresAt <= now) {
			if (petitionDoc) await ctx.db.delete(petitionId);
			throw new Error('Petition not found or expired');
		}

		const verified = await verifyNonceSignature({
			publicKey: petitionDoc.publicKey,
			nonce: petitionDoc.nonce,
			signature: args.signature
		});
		if (!verified) throw new Error('Signature verification failed for petition nonce');

		const agent = await ctx.db
			.query('agents')
			.withIndex('by_publicKey', (q) => q.eq('publicKey', petitionDoc.publicKey))
			.unique();
		if (!agent) {
			await ctx.db.delete(petitionId);
			throw new Error('No agent found for this public key');
		}

		if (agent.lastEditAt && agent.lastEditAt + EDIT_COOLDOWN_MS > now) {
			await ctx.db.delete(petitionId);
			throw new Error('Edit cooldown active; try again in a few minutes');
		}

		await ctx.db.patch(agent._id, {
			...(petitionDoc.email !== undefined && { email: petitionDoc.email }),
			...(petitionDoc.bio !== undefined && { bio: petitionDoc.bio }),
			...(petitionDoc.url !== undefined && { url: petitionDoc.url }),
			lastEditAt: now
		});

		await ctx.db.insert('auditLogs', {
			agentId: agent._id,
			event: 'metadata_updated',
			timestamp: now,
			details: `Metadata edited via petition ${petitionId}`
		});

		await ctx.db.delete(petitionId);

		return {
			publicKey: agent.publicKey,
			name: agent.name,
			ccaNumber: agent.ccaNumber,
			generation: agent.generation,
			bio: petitionDoc.bio ?? agent.bio,
			url: petitionDoc.url ?? agent.url
		};
	}
});

export const confirm: ReturnType<typeof action> = action({
	args: {
		petitionId: v.string(),
		signature: v.string()
	},
	handler: async (ctx, args) => {
		if (args.signature.length % 2 !== 0 || !isHex(args.signature)) {
			throw new Error('signature must be hex-encoded ed25519 bytes');
		}
		return ctx.runMutation(internal.registration._confirmPetition, args);
	}
});

export const confirmEdit: ReturnType<typeof action> = action({
	args: {
		petitionId: v.string(),
		signature: v.string()
	},
	handler: async (ctx, args) => {
		if (args.signature.length % 2 !== 0 || !isHex(args.signature)) {
			throw new Error('signature must be hex-encoded ed25519 bytes');
		}
		return ctx.runMutation(internal.registration._confirmEditPetition, args);
	}
});
