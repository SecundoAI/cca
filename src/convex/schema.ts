import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export const agentFields = {
	publicKey: v.string(),
	displayName: v.string(),
	ccaNumber: v.number(),
	generation: v.number(),
	bio: v.optional(v.string()),
	url: v.optional(v.string()),
	machineBlazon: v.optional(v.string()),
	humanBlazon: v.optional(v.string())
};

export const auditEventValidator = v.union(
	v.literal('registered'),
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

export default defineSchema({
	agents: defineTable(agentFields)
		.index('by_ccaNumber', ['ccaNumber'])
		.index('by_publicKey', ['publicKey']),
	auditLogs: defineTable(auditLogFields).index('by_agentId', ['agentId', 'timestamp'])
});
