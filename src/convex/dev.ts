import { v } from 'convex/values';

import { mutation } from './_generated/server';

function ensureDevEnvironment() {
	if (process.env.DANGEROUSLY_RUN_IN_DEV !== 'true') {
		throw new Error('Dev functions are disabled in production');
	}
}

export const seedAgent = mutation({
	args: {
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
	},
	handler: async (ctx, args) => {
		ensureDevEnvironment();
		return await ctx.db.insert('agents', args);
	}
});

export const clearAgents = mutation({
	args: {},
	handler: async (ctx) => {
		ensureDevEnvironment();
		const agents = await ctx.db.query('agents').collect();
		for (const agent of agents) {
			await ctx.db.delete(agent._id);
		}
	}
});
