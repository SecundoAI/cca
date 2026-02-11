import { devMutation } from './lib/builders';
import { agentFields, auditLogFields } from './schema';

export const seedAgent = devMutation({
	args: agentFields,
	handler: async (ctx, args) => {
		return ctx.db.insert('agents', args);
	}
});

export const seedAuditLog = devMutation({
	args: auditLogFields,
	handler: async (ctx, args) => {
		return ctx.db.insert('auditLogs', args);
	}
});

export const clearDatabase = devMutation({
	args: {},
	handler: async (ctx) => {
		const tables = ['agents', 'auditLogs'] as const;
		await Promise.all(
			tables.map(async (table) => {
				const docs = await ctx.db.query(table).collect();
				await Promise.all(docs.map((doc) => ctx.db.delete(doc._id)));
			})
		);
	}
});
