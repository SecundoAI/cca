import { execSync, spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const isCI = process.env.CI === 'true';
const CONVEX_ORIGIN = 'http://127.0.0.1:3210';
const PROJECT_ROOT = resolve(import.meta.dirname, '..');

function readEnvFile(filePath: string) {
	if (!existsSync(filePath)) return new Map<string, string>();
	const entries = new Map<string, string>();
	for (const line of readFileSync(filePath, 'utf-8').split('\n')) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) continue;
		const eqIndex = trimmed.indexOf('=');
		if (eqIndex === -1) continue;
		const key = trimmed.slice(0, eqIndex).trim();
		const value = trimmed.slice(eqIndex + 1).trim();
		if (key && value) entries.set(key, value);
	}
	return entries;
}

function readConvexEnvEntries() {
	const base = readEnvFile(resolve(PROJECT_ROOT, '.env.convex.dev.example'));
	const overrides = readEnvFile(resolve(PROJECT_ROOT, '.env.convex.dev'));
	for (const [key, value] of overrides) {
		base.set(key, value);
	}
	base.delete('CONVEX_DEPLOYMENT');
	return base;
}

function getDeploymentName() {
	const envLocal = readFileSync(resolve(PROJECT_ROOT, '.env.local'), 'utf-8');
	const match = envLocal.match(/^CONVEX_DEPLOYMENT=(.+)$/m);
	if (!match) throw new Error('CONVEX_DEPLOYMENT not found in .env.local');
	return match[1].split('#')[0].trim();
}

async function waitForHealth(maxAttempts = 60) {
	for (let i = 0; i < maxAttempts; i++) {
		try {
			const res = await fetch(`${CONVEX_ORIGIN}/version`);
			if (res.ok) return;
		} catch {
			// not ready yet
		}
		await new Promise((r) => setTimeout(r, 1000));
	}
	throw new Error('Convex backend did not become healthy');
}

async function waitForDeployment(timeoutMs = 30000) {
	const envLocalPath = resolve(PROJECT_ROOT, '.env.local');
	const start = Date.now();
	while (Date.now() - start < timeoutMs) {
		try {
			const content = readFileSync(envLocalPath, 'utf-8');
			const match = content.match(/^CONVEX_DEPLOYMENT=(.+)$/m);
			if (match?.[1]?.split('#')[0].trim()) return;
		} catch {
			// file doesn't exist yet
		}
		await new Promise((r) => setTimeout(r, 500));
	}
	throw new Error('CONVEX_DEPLOYMENT not found in .env.local within timeout');
}

function waitForFunctionsReady(child: ReturnType<typeof spawn>) {
	return new Promise<void>((resolve, reject) => {
		const timeout = setTimeout(
			() => reject(new Error('Convex functions did not become ready')),
			60000
		);

		const onData = (data: Buffer) => {
			if (data.toString().includes('Convex functions ready')) {
				clearTimeout(timeout);
				resolve();
			}
		};

		child.stdout?.on('data', onData);
		child.stderr?.on('data', onData);
		child.on('exit', (code) => {
			clearTimeout(timeout);
			reject(new Error(`Convex process exited with code ${code}`));
		});
	});
}

function setEnvVar(deployment: string, key: string, value: string) {
	execSync(`bunx convex env set ${key}`, {
		input: value,
		stdio: ['pipe', 'inherit', 'inherit'],
		env: { ...process.env, CONVEX_DEPLOYMENT: deployment },
		cwd: PROJECT_ROOT
	});
}

function getEnvVar(deployment: string, key: string) {
	try {
		return execSync(`bunx convex env get ${key}`, {
			env: { ...process.env, CONVEX_DEPLOYMENT: deployment },
			cwd: PROJECT_ROOT,
			encoding: 'utf-8'
		}).trim();
	} catch {
		return '';
	}
}

async function waitForEnvVarsSettled(deployment: string, keys: string[], timeoutMs = 10000) {
	const start = Date.now();
	while (Date.now() - start < timeoutMs) {
		const allSettled = keys.every((key) => getEnvVar(deployment, key) !== '');
		if (allSettled) return;
		await new Promise((r) => setTimeout(r, 100));
	}
	throw new Error('Convex environment variables did not settle within timeout');
}

async function applyConvexEnv(deployment: string) {
	const entries = readConvexEnvEntries();
	if (entries.size === 0) return;

	for (const [key, value] of entries) {
		setEnvVar(deployment, key, value);
		await new Promise((r) => setTimeout(r, 500));
	}

	await waitForEnvVarsSettled(deployment, [...entries.keys()]);
}

const convexArgs = isCI ? ['convex', 'dev', '--local'] : ['convex', 'dev'];
const convexEnv = isCI ? { ...process.env, CONVEX_AGENT_MODE: 'anonymous' } : { ...process.env };

const convex = spawn('bunx', convexArgs, {
	stdio: isCI ? ['ignore', 'inherit', 'inherit'] : ['ignore', 'pipe', 'pipe'],
	env: convexEnv,
	cwd: PROJECT_ROOT
});

const cleanup = () => {
	convex.kill();
	process.exit();
};
process.on('SIGTERM', cleanup);
process.on('SIGINT', cleanup);

if (isCI) {
	await waitForHealth();
	await waitForDeployment();
} else {
	convex.stdout?.pipe(process.stdout);
	convex.stderr?.pipe(process.stderr);
	await waitForFunctionsReady(convex);
}

const deployment = getDeploymentName();
await applyConvexEnv(deployment);
console.log('Convex backend ready with environment variables applied');
