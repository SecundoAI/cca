import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export const agentFields = {
	publicKey: v.string(),
	displayName: v.string(),
	ccaNumber: v.number(),
	generation: v.number()
};

export default defineSchema({
	agents: defineTable(agentFields).index('by_ccaNumber', ['ccaNumber'])
});
