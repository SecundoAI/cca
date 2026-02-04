---
name: preview-environment
description: How Vercel and Convex preview deployments work, environment variables, and common gotchas
---

# Preview Environment

Understanding how Vercel and Convex work together for preview deployments.

## How Deployment Works

When Vercel deploys a preview branch:

1. Vercel triggers the build command: `bunx convex deploy --cmd="bun run build"`
2. Convex deploys the backend (schema, functions) to a **new preview deployment**
3. Convex sets `PUBLIC_CONVEX_URL` environment variable for the frontend build
4. The `--cmd` flag runs `bun run build` with those env vars available
5. Vercel serves the built frontend

**Key insight:** Each preview deployment gets its own unique Convex backend. The URL changes every deployment.

## Vercel Deployment Protection

Vercel preview deployments are protected by Vercel Authentication. Unauthenticated HTTP requests (including Playwright) get blocked.

To bypass for automated testing:

- Set `VERCEL_AUTOMATION_BYPASS_SECRET` in Vercel project settings (Preview environment)
- Playwright config includes this as an HTTP header when `PREVIEW_URL` is set
- Headers: `x-vercel-protection-bypass` and `x-vercel-set-bypass-cookie`

## Environment Variables

### Vercel Project Settings (Preview)

Only these should be manually configured:

| Variable                          | Purpose                                         |
| --------------------------------- | ----------------------------------------------- |
| `CONVEX_DEPLOY_KEY`               | Project-level deploy key for Convex integration |
| `VERCEL_AUTOMATION_BYPASS_SECRET` | For Playwright to bypass Vercel Authentication  |

### Automatically Set by Convex Integration

- `PUBLIC_CONVEX_URL` - Set at build time, unique per preview deployment

**Never manually set `PUBLIC_CONVEX_URL` in Vercel.** If someone does, the manual value overrides the integration on every build, causing all preview deployments to point to a single stale Convex backend.

### Convex Project-Level Defaults

These are configured in the Convex dashboard and inherited by all preview deployments:

- `DANGEROUSLY_RUN_IN_DEV` - Enables dev-only functions (seeding, reset)
- `AUTH_KEY` - For machine-to-machine auth
- Other project-specific keys (API keys, etc.)

## SvelteKit Environment Gotchas

The Convex integration sets `PUBLIC_CONVEX_URL` only during the **build step**. It is not available at runtime.

- **`$env/static/public`** - Values baked in at build time. Works for `PUBLIC_CONVEX_URL`.
- **`$env/dynamic/public`** - Values read at runtime. `PUBLIC_CONVEX_URL` will be undefined.

**Always use `$env/static/public` for `PUBLIC_CONVEX_URL`** in SvelteKit code.

## Discovering the Preview URL

Each Vercel build provisions a **new Convex preview backend**. The backend slug changes on every deployment.

To discover the current Convex URL:

1. Check Vercel build logs for the Convex deployment output
2. Or use Convex CLI: `bunx convex logs --preview-name {branch}` - first line shows the deployment URL

Never reuse a URL from a previous deployment.

## Adding New Environment Variables

Preview deployments inherit env vars from Convex project-level defaults. These are configured manually in the Convex dashboard.

If your changes introduce a new env var:

1. The preview deployment will NOT have it automatically
2. You cannot set project-level defaults via CLI
3. **Flag it in your PR summary** so a human can add it to project defaults
4. Until added and redeployed, the preview will be broken for that feature

## Convex CLI with Preview Deployments

All Convex CLI commands require the deploy key:

```bash
export CONVEX_DEPLOY_KEY=$(grep CONVEX_DEPLOY_KEY .env.vercel.preview | cut -d= -f2-)
```

Common commands:

- `bunx convex env list --preview-name {branch}` - List env vars
- `bunx convex env set KEY VALUE --preview-name {branch}` - Set env var
- `bunx convex logs --preview-name {branch}` - View logs (also shows deployment URL)
- `bunx convex run {function} --preview-name {branch}` - Run a function

## Agent Behavior

- **DO** wait for Vercel deployment to complete before testing
- **DO** discover the Convex URL fresh for each test run
- **DO** export `CONVEX_DEPLOY_KEY` before any Convex CLI command
- **DO** document new env vars needed in PR summaries
- **DON'T** hardcode preview URLs - they change every deployment
- **DON'T** manually set `PUBLIC_CONVEX_URL` in Vercel
- **DON'T** run tests locally against preview - run against the actual preview URL
