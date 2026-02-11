import { spawn, execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

async function waitForHealth(url: string, maxAttempts = 60) {
	for (let i = 0; i < maxAttempts; i++) {
		try {
			const res = await fetch(url);
			if (res.ok) return;
		} catch {
			// expected: server not ready yet
		}
		await new Promise((r) => setTimeout(r, 1000));
	}
	throw new Error(`Convex backend did not become healthy at ${url}`);
}

function getDeploymentName() {
	const envLocal = readFileSync('.env.local', 'utf-8');
	const match = envLocal.match(/^CONVEX_DEPLOYMENT=(.+)$/m);
	if (!match) throw new Error('CONVEX_DEPLOYMENT not found in .env.local');
	return match[1];
}

const convex = spawn('bunx', ['convex', 'dev', '--local'], {
	stdio: ['ignore', 'inherit', 'inherit'],
	env: { ...process.env, CONVEX_AGENT_MODE: 'anonymous' }
});

const cleanup = () => {
	convex.kill();
	process.exit();
};
process.on('SIGTERM', cleanup);
process.on('SIGINT', cleanup);

await waitForHealth('http://127.0.0.1:3210/version');

const deployment = getDeploymentName();
execSync(`bunx convex env set DANGEROUSLY_RUN_IN_DEV true`, {
	stdio: 'inherit',
	env: { ...process.env, CONVEX_DEPLOYMENT: deployment }
});

console.log('Local Convex backend ready with dev environment variables');
