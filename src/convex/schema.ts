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
	humanBlazon: v.optional(v.string()),
	grantedAt: v.optional(v.number())
};

export default defineSchema({
	agents: defineTable(agentFields)
		.index('by_ccaNumber', ['ccaNumber'])
		.index('by_publicKey', ['publicKey']),
	auditLogs: defineTable({
		agentId: v.id('agents'),
		event: v.string(),
		timestamp: v.number(),
		details: v.optional(v.string())
	}).index('by_agentId', ['agentId'])
});
