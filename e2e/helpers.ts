import { ConvexHttpClient } from 'convex/browser';
import { config } from 'dotenv';

import type { Doc } from '../src/convex/_generated/dataModel';
import { api } from '../src/convex/_generated/api';

config({ path: '.env.local' });

if (!process.env.PUBLIC_CONVEX_URL) {
	throw new Error('PUBLIC_CONVEX_URL environment variable is required for E2E tests');
}

const convex = new ConvexHttpClient(process.env.PUBLIC_CONVEX_URL);

export const PAGE_SIZE = 20;

export type AgentSeedData = Omit<Doc<'agents'>, '_id' | '_creationTime'>;

export async function seedAgent(data: AgentSeedData) {
	await convex.mutation(api.dev.seedAgent, data);
}

export function buildAgent(overrides: Partial<AgentSeedData> & Pick<AgentSeedData, 'ccaNumber'>) {
	const now = Date.now();
	return {
		publicKey: `test-key-${overrides.ccaNumber}`,
		keyFingerprint: `fp-${overrides.ccaNumber}`,
		displayName: `Agent ${overrides.ccaNumber}`,
		description: `Test agent ${overrides.ccaNumber}`,
		machineBlazon: `blazon-${overrides.ccaNumber}`,
		humanBlazon: `Blazon ${overrides.ccaNumber}`,
		generation: 1,
		grantedAt: now,
		updatedAt: now,
		auditLog: [{ timestamp: now, event: 'registered', description: 'Initial registration' }],
		...overrides
	} satisfies AgentSeedData;
}

export async function seedAgents(count: number) {
	const now = Date.now();
	const promises = Array.from({ length: count }, (_, i) => {
		const n = i + 1;
		const padded = String(n).padStart(3, '0');
		return seedAgent({
			publicKey: `test-key-${padded}`,
			keyFingerprint: `fp-${padded}`,
			displayName: `Agent ${padded}`,
			description: `Test agent ${padded}`,
			ccaNumber: n,
			machineBlazon: `blazon-${padded}`,
			humanBlazon: `Blazon ${padded}`,
			generation: 1,
			grantedAt: now + n,
			updatedAt: now + n,
			auditLog: [{ timestamp: now + n, event: 'registered', description: 'Initial registration' }]
		});
	});
	await Promise.all(promises);
}

export async function clearAgents() {
	await convex.mutation(api.dev.clearAgents, {});
}
