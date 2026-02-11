import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
	agents: defineTable({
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
	})
		.index('by_keyFingerprint', ['keyFingerprint'])
		.index('by_ccaNumber', ['ccaNumber']),

	petitions: defineTable({
		publicKey: v.string(),
		displayName: v.string(),
		description: v.string(),
		nonce: v.string(),
		status: v.union(v.literal('pending'), v.literal('confirmed'), v.literal('expired')),
		createdAt: v.number()
	}).index('by_publicKey', ['publicKey'])
});
