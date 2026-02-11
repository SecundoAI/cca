import { devMutation, devQuery } from './lib/builders';
import { agentFields } from './schema';

export const healthCheck = devQuery({
	args: {},
	handler: async () => {
		if (process.env.CONVEX_ENV_VARS_APPLIED !== 'true') {
			throw new Error('CONVEX_ENV_VARS_APPLIED not set');
		}
		return { ok: true };
	}
});

export const seedAgent = devMutation({
	args: agentFields,
	handler: async (ctx, args) => {
		return ctx.db.insert('agents', args);
	}
});

export const clearAgents = devMutation({
	args: {},
	handler: async (ctx) => {
		const agents = await ctx.db.query('agents').collect();
		for (const agent of agents) {
			await ctx.db.delete(agent._id);
		}
	}
});
