import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export const agentFields = {
	publicKey: v.string(),
	name: v.string(),
	ccaNumber: v.number(),
	generation: v.number(),
	keyFingerprint: v.optional(v.string()),
	lastEditAt: v.optional(v.number()),
	email: v.optional(v.string()),
	bio: v.optional(v.string()),
	url: v.optional(v.string()),
	machineBlazon: v.optional(v.string()),
	humanBlazon: v.optional(v.string())
};

export const auditEventValidator = v.union(
	v.literal('registered'),
	v.literal('metadata_updated'),
	v.literal('blazon_granted'),
	v.literal('key_rotated'),
	v.literal('revoked')
);

export const auditLogFields = {
	agentId: v.id('agents'),
	event: auditEventValidator,
	timestamp: v.number(),
	details: v.optional(v.string())
};

export const registrationPetitionFields = {
	publicKey: v.string(),
	name: v.string(),
	email: v.optional(v.string()),
	bio: v.optional(v.string()),
	url: v.optional(v.string()),
	nonce: v.string(),
	createdAt: v.number(),
	expiresAt: v.number()
};

export const editPetitionFields = {
	publicKey: v.string(),
	email: v.optional(v.string()),
	bio: v.optional(v.string()),
	url: v.optional(v.string()),
	nonce: v.string(),
	createdAt: v.number(),
	expiresAt: v.number()
};

export default defineSchema({
	agents: defineTable(agentFields)
		.index('by_ccaNumber', ['ccaNumber'])
		.index('by_publicKey', ['publicKey']),
	auditLogs: defineTable(auditLogFields).index('by_agentId', ['agentId', 'timestamp']),
	registrationPetitions: defineTable(registrationPetitionFields)
		.index('by_publicKey', ['publicKey'])
		.index('by_createdAt', ['createdAt']),
	editPetitions: defineTable(editPetitionFields)
		.index('by_publicKey', ['publicKey'])
		.index('by_createdAt', ['createdAt']),
	registrationState: defineTable({
		nextCcaNumber: v.number()
	})
});
