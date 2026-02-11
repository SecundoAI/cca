import { ConvexHttpClient } from 'convex/browser';
import { config } from 'dotenv';

import { anyApi } from 'convex/server';

config({ path: '.env.local', quiet: true });

if (!process.env.PUBLIC_CONVEX_URL) {
	throw new Error('PUBLIC_CONVEX_URL environment variable is required for E2E tests');
}

const convex = new ConvexHttpClient(process.env.PUBLIC_CONVEX_URL);

export async function seedAgent(data: {
	publicKey: string;
	keyFingerprint: string;
	displayName: string;
	description: string;
	ccaNumber: number;
	machineBlazon: string;
	humanBlazon: string;
	generation: number;
	grantedAt: number;
	updatedAt: number;
	auditLog: Array<{ timestamp: number; event: string; description: string }>;
}) {
	await convex.mutation(anyApi.dev.seedAgent, data);
}

export async function clearAgents() {
	await convex.mutation(anyApi.dev.clearAgents, {});
}
