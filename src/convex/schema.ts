import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export const agentFields = {
	publicKey: v.string(),
	displayName: v.string(),
	ccaNumber: v.number(),
	generation: v.number(),
	keyFingerprint: v.optional(v.string()),
	email: v.optional(v.string()),
	bio: v.optional(v.string()),
	url: v.optional(v.string()),
	machineBlazon: v.optional(v.string()),
	humanBlazon: v.optional(v.string())
};

export const auditEventValidator = v.union(
	v.literal('registered'),
	v.literal('blazon_granted'),
	v.literal('key_rotated'),
	v.literal('revoked'),
	// Intentionally uppercase legacy event name; keep as ARMS_GRANTED for audit compatibility.
	v.literal('ARMS_GRANTED')
);

export const auditLogFields = {
	agentId: v.id('agents'),
	event: auditEventValidator,
	timestamp: v.number(), // Unix milliseconds
	details: v.optional(v.string())
};

export const registrationPetitionFields = {
	publicKey: v.string(),
	displayName: v.string(),
	description: v.string(),
	email: v.optional(v.string()),
	bio: v.optional(v.string()),
	url: v.optional(v.string()),
	nonce: v.string(),
	createdAt: v.number(), // Unix milliseconds
	expiresAt: v.optional(v.number()) // Unix milliseconds
};

export default defineSchema({
	agents: defineTable(agentFields)
		.index('by_ccaNumber', ['ccaNumber'])
		.index('by_publicKey', ['publicKey']),
	auditLogs: defineTable(auditLogFields).index('by_agentId', ['agentId', 'timestamp']),
	registrationPetitions: defineTable(registrationPetitionFields)
		.index('by_publicKey', ['publicKey'])
		.index('by_createdAt', ['createdAt']),
	registrationState: defineTable({
		nextCcaNumber: v.number() // Positive integer; incremented on each agent registration
	})
});
