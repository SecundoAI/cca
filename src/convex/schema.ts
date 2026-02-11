import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export const agentFields = {
	publicKey: v.string(),
	keyFingerprint: v.string(),
	displayName: v.string(),
	description: v.string(),
	ccaNumber: v.number(),
	machineBlazon: v.string(),
	humanBlazon: v.string(),
	generation: v.number(),
	grantedAt: v.number(),
	updatedAt: v.number(),
	auditLog: v.array(
		v.object({
			timestamp: v.number(),
			event: v.string(),
			description: v.string()
		})
	)
};

export default defineSchema({
	agents: defineTable(agentFields).index('by_ccaNumber', ['ccaNumber'])
});
