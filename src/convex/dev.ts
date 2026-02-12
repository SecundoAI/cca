import { devMutation } from './lib/builders';
import { agentFields, auditLogFields, registrationPetitionFields } from './schema';

export const seedAgent = devMutation({
	args: agentFields,
	handler: async (ctx, args) => {
		if (args.url) {
			let parsedUrl: URL;
			try {
				parsedUrl = new URL(args.url);
			} catch {
				throw new Error('Agent URL must be a valid absolute URL');
			}

			if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
				throw new Error('Agent URL must use http or https');
			}
		}

		const existingAgent = await ctx.db
			.query('agents')
			.withIndex('by_ccaNumber', (q) => q.eq('ccaNumber', args.ccaNumber))
			.unique();

		if (existingAgent) {
			throw new Error(`CCA-${args.ccaNumber} is already registered`);
		}

		if (args.ccaNumber === 0) {
			throw new Error('CCA number must be greater than 0');
		}

		return ctx.db.insert('agents', args);
	}
});

export const seedAuditLog = devMutation({
	args: auditLogFields,
	handler: async (ctx, args) => {
		return ctx.db.insert('auditLogs', args);
	}
});

export const seedRegistrationPetition = devMutation({
	args: registrationPetitionFields,
	handler: async (ctx, args) => {
		return ctx.db.insert('registrationPetitions', args);
	}
});

export const ensureRegistrationState = devMutation({
	args: {},
	handler: async (ctx) => {
		// Bootstrap sequence-state: ensures single registrationState doc exists on startup
		// If none exists, create with nextCcaNumber starting at 1
		const existing = await ctx.db.query('registrationState').first();
		if (existing) {
			return existing;
		}

		return ctx.db.insert('registrationState', {
			nextCcaNumber: 1
		});
	}
});

export const clearDatabase = devMutation({
	args: {},
	handler: async (ctx) => {
		const tables = ['agents', 'auditLogs', 'registrationPetitions', 'registrationState'] as const;
		await Promise.all(
			tables.map(async (table) => {
				const docs = await ctx.db.query(table).collect();
				await Promise.all(docs.map((doc) => ctx.db.delete(doc._id)));
			})
		);
	}
});
