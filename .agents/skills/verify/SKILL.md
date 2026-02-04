---
name: verify
description: Preview deployment workflow - push, monitor, discover URLs, seed data, run tests
---

# Verify

## Overview

Testing code against Vercel preview deployments with real Convex backends. Come back to this phase repeatedly during development.

**Key principle:** This spec teaches workflow and patterns. For test conventions, utilities, and command syntax, see the testing skill. Always check source files at call time rather than relying on hardcoded examples.

## Preview Deployment Workflow

1. Push code to a branch - do NOT create a PR yet (CI only triggers on `pull_request`, pushing without a PR avoids expensive CI runs)
2. Vercel auto-deploys a preview for every branch push and the Convex integration creates/updates a preview backend
3. Wait for the Vercel deployment to complete
4. Get the preview URL: `vercel ls` or check Vercel dashboard

## Verify and Monitor

Always verify that your environment is in the state you expect. Don't push and assume it worked - check.

### After every push

- Confirm the Vercel build succeeded: check the Vercel dashboard or run `vercel ls`
- Confirm the Convex preview deployment completed: check Vercel build logs or the Convex dashboard
- If either failed, fix the issue before continuing

### When something isn't working

Whenever you encounter unexpected behavior - tests failing, UI not updating, functions not working - check the deployment state FIRST before debugging code:

- **Vercel build logs** - did the build succeed? Are there build-time errors?
- **Convex logs** - are functions throwing runtime errors? (see "Reading Convex logs" below)
- **Environment variables** - is a required env var missing? (`bunx convex env list --preview-name <branch>`)

The problem is often a failed deploy, a missing env var, or a function that didn't get deployed - not a code bug.

## Reading Convex Logs

`bunx convex logs` streams indefinitely - it never exits on its own. Use `timeout` to capture recent output:

```bash
timeout 5 bunx convex logs --preview-name <branch> --history 50 2>&1 || true
timeout 5 bunx convex logs --preview-name <branch> --history 50 --success 2>&1 || true
```

The `|| true` prevents the non-zero exit code from `timeout` from stopping your script. The `2>&1` captures stderr (where the log header prints).

## Convex CLI Prerequisites

All `bunx convex` commands require the deploy key. Export it once per session:

```bash
export CONVEX_DEPLOY_KEY=$(grep CONVEX_DEPLOY_KEY .env.vercel.preview | cut -d= -f2-)
```

## Seeding Data via CLI

Run functions against the preview backend:

```bash
bunx convex run <function> --preview-name <branch> '{"param":"value"}'
```

`DANGEROUSLY_RUN_IN_DEV=true` is set on preview deployments, so dev functions are available. See the testing skill for available seeding utilities and their parameters.

## Running E2E Tests Against a Preview

Required env vars:

- `PREVIEW_URL` - Vercel preview URL
- `PUBLIC_CONVEX_URL` - Convex preview URL (discover fresh each time - see below)
- `AUTH_KEY` - from `bunx convex env list --preview-name <branch>`
- `RECALL_WORKSPACE_SECRET` - from `bunx convex env list --preview-name <branch>`
- `VERCEL_AUTOMATION_BYPASS_SECRET` - from Vercel preview env vars

### Discovering `PUBLIC_CONVEX_URL`

Each Vercel build provisions a **new Convex preview backend**. The backend slug changes on every deployment, so you must discover it fresh before each test run - never reuse a URL from a previous deployment.

```bash
timeout 5 bunx convex logs --preview-name "<branch>" --history 1 --success 2>&1 || true
```

The first line of output says `Watching logs for dev deployment <slug>...` - the URL is `https://<slug>.convex.cloud`.

### What to test

Run 1-4 tests that exercise your specific changes. The full suite runs in CI - do not run it locally against the preview. For test command syntax, see the testing skill.

### Running tests against a preview

```bash
PREVIEW_URL=https://xxx.vercel.app \
PUBLIC_CONVEX_URL=https://xxx.convex.cloud \
AUTH_KEY=<from-convex-env> \
RECALL_WORKSPACE_SECRET=<from-convex-env> \
VERCEL_AUTOMATION_BYPASS_SECRET=<from-vercel-env> \
bunx playwright test -g "test name here" --project=desktop
```

Tests wipe the DB in `beforeEach` - after a test run, the seeded data from the last test persists. A human can then log in to the preview URL and QA manually.

## Agent Behavior

- **DO** discover `PUBLIC_CONVEX_URL` fresh before every test run
- **DO** check Convex logs and Vercel build logs before diagnosing failures
- **DO** export `CONVEX_DEPLOY_KEY` before any `bunx convex` command
- **DON'T** run tests locally - always against the preview deployment
- **DON'T** use staging environments - only preview branches
- **DON'T** push speculative fixes - read the failure-discipline skill
- **DON'T** run the full test suite against the preview - that's CI's job

## Anti-patterns

- **Never change e2e test files or test timeouts** when debugging preview issues
- **Never assume a push succeeded** - always verify first
- **Never push speculative fixes** - diagnose the root cause from build logs before changing code
