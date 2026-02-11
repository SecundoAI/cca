import { mutation } from './_generated/server';
import { agentFields } from './schema';

function ensureDevEnvironment() {
	if (process.env.DANGEROUSLY_RUN_IN_DEV !== 'true') {
		throw new Error('Dev functions are disabled in production');
	}
}

export const seedAgent = mutation({
	args: agentFields,
	handler: async (ctx, args) => {
		ensureDevEnvironment();
		return ctx.db.insert('agents', args);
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
