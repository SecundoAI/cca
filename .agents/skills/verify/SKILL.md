---
name: verify
description: Testing code against Vercel preview deployments
---

# Verify

Testing code against Vercel preview deployments with real Convex backends.

## Preview Deployment Workflow

1. Push code to a branch (without PR to avoid CI runs)
2. Vercel auto-deploys and Convex integration creates preview backend
3. Wait for deployment to complete
4. Get preview URL: `vercel ls` or Vercel dashboard

## Verify Before Moving On

After every push:

- Confirm Vercel build succeeded
- Confirm Convex preview deployed
- If either failed, fix before continuing

When something isn't working, check deployment state FIRST:

- **Vercel build logs** - did the build succeed?
- **Convex logs** - runtime errors?
- **Environment variables** - missing? (`bunx convex env list --preview-name <branch>`)

## Reading Convex Logs

`bunx convex logs` streams forever. Use timeout:

```bash
timeout 5 bunx convex logs --preview-name <branch> --history 50 2>&1 || true
```

## Running Tests Against Preview

Required env vars:

- `PREVIEW_URL` - Vercel preview URL
- `PUBLIC_CONVEX_URL` - Convex preview URL (discover fresh each run)
- `VERCEL_AUTOMATION_BYPASS_SECRET` - from Vercel preview settings
- Plus any project-specific env vars from `bunx convex env list --preview-name <branch>`

### Discovering PUBLIC_CONVEX_URL

Each deployment gets a new Convex backend. Discover it fresh:

```bash
timeout 5 bunx convex logs --preview-name "<branch>" --history 1 --success 2>&1 || true
```

First line shows `Watching logs for dev deployment <slug>...` - URL is `https://<slug>.convex.cloud`

### Running tests

Run 1-4 targeted tests, not the full suite:

```bash
PREVIEW_URL=https://xxx.vercel.app \
PUBLIC_CONVEX_URL=https://xxx.convex.cloud \
VERCEL_AUTOMATION_BYPASS_SECRET=<secret> \
bunx playwright test -g "test name" --project=desktop
```

## Convex CLI Prerequisites

Export deploy key before any `bunx convex` command:

```bash
export CONVEX_DEPLOY_KEY=$(grep CONVEX_DEPLOY_KEY .env.vercel.preview | cut -d= -f2-)
```

## Anti-patterns

- **Never assume a push succeeded** - verify first
- **Never push speculative fixes** - diagnose from logs
- **Never run full test suite against preview** - that's CI's job
- **Never change test timeouts** when debugging preview issues
