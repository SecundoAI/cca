import { ConvexHttpClient } from 'convex/browser';
import { config } from 'dotenv';

import type { Doc, Id } from '../src/convex/_generated/dataModel';
import { api } from '../src/convex/_generated/api';

config({ path: '.env.local', quiet: true });

if (!process.env.PUBLIC_CONVEX_URL) {
	throw new Error('PUBLIC_CONVEX_URL environment variable is required for E2E tests');
}

const convex = new ConvexHttpClient(process.env.PUBLIC_CONVEX_URL);

export { PAGE_SIZE } from '../src/lib/pagination';

export type AgentSeedData = Omit<Doc<'agents'>, '_id' | '_creationTime'>;

export async function seedAgent(data: AgentSeedData) {
	return convex.mutation(api.dev.seedAgent, data);
}

export async function seedAuditLog(data: {
	agentId: Id<'agents'>;
	event: Doc<'auditLogs'>['event'];
	timestamp: number;
	details?: string;
}) {
	return convex.mutation(api.dev.seedAuditLog, data);
}

export function buildAgent(overrides: Partial<AgentSeedData> & Pick<AgentSeedData, 'ccaNumber'>) {
	return {
		publicKey: `test-key-${overrides.ccaNumber}`,
		name: `Agent ${overrides.ccaNumber}`,
		generation: 1,
		keyFingerprint: `test-fingerprint-${overrides.ccaNumber}`,
		...overrides
	} satisfies AgentSeedData;
}

export function seedAgents(count: number) {
	const promises = Array.from({ length: count }, (_, i) => {
		const n = i + 1;
		return seedAgent(
			buildAgent({
				ccaNumber: n,
				name: `Agent ${String(n).padStart(3, '0')}`
			})
		);
	});
	return Promise.all(promises);
}

export async function clearDatabase() {
	await convex.mutation(api.dev.clearDatabase, {});
}
