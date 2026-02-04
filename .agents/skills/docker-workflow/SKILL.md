---
name: docker-workflow
description: How agents use Docker containers for isolated development work on PRs, including container lifecycle and command execution
---

# Docker Workflow

Agents work in isolated Docker containers to avoid port conflicts and environment collisions when multiple PRs are being developed simultaneously.

## Architecture

```
Host Machine
├── High-Level PM (runs here)
│   └── Spawns sub-agents that use docker exec
│
└── Docker Containers (one per PR)
    ├── {project}-pr-123
    │   ├── Worktree mounted at /app
    │   ├── Convex dev server (isolated)
    │   ├── Vite dev server (isolated)
    │   └── Playwright browsers installed
    │
    └── {project}-pr-456
        └── (same setup, completely isolated)
```

## Key Principles

1. **Agents run on the host** - AI agents (Claude, etc.) run on the host machine with existing credentials
2. **Containers are execution sandboxes** - Agents use `docker exec` to run commands inside containers
3. **No port exposure needed** - Everything stays inside the container; no host port conflicts
4. **One container per PR** - Complete isolation between parallel work streams

## Container Lifecycle

### Starting Work on a PR

1. Create worktree for the PR branch
2. Spin up container from docker-compose template
3. Container mounts the worktree as a volume at `/app`
4. Container starts Convex dev server (self-hosted, isolated)
5. Agents use `docker exec` to run commands

### During Development

Agents execute all commands via `docker exec`:

- `docker exec {container} bun run quality` - Format, lint, type check
- `docker exec {container} bun run test` - Run Playwright tests
- `docker exec {container} bunx convex dev` - Start Convex (if not auto-started)

### Completing a PR

1. Final push triggers Vercel preview deployment
2. Run tests against preview URL (validates cloud behavior)
3. Hand off preview link with seeded data to human
4. After merge: delete worktree and container

## Container Naming Convention

- `{project}-pr-{number}` - Standard naming for PR-based work
- `{project}-quick-fix` - Fallback when no PR exists yet

Examples:

- `clawdius-pr-123`
- `demo-pr-456`
- `clawdius-quick-fix`

## Docker Image Requirements

The base image must include:

- **Bun** (latest) - Package manager and runtime
- **Node.js** - Required for Convex
- **Playwright browsers** - chromium, webkit pre-installed
- **OpenSSL** - For generating RSA keys (local auth)

## Container Configuration

Containers are configured via docker-compose with:

- Worktree mounted as volume at `/app`
- Working directory set to `/app`
- No ports exposed to host (internal only)
- Environment variables for Convex local dev

## Why Docker Instead of Preview-Only?

**Preview-only workflow problems:**

- 2-3 minute deploy wait per code change
- Slow iteration cycle
- Agents wait idle during deployments

**Docker advantages:**

- Instant feedback from local Convex and Vite
- Fast iteration (seconds, not minutes)
- TypeScript errors caught immediately
- Tests run locally before pushing

## When to Use Preview Deployments

Even with Docker for local dev, preview deployments are used for:

1. **Final QA** - Verify code works in production-like environment
2. **Human review** - Provide clickable preview link with seeded data
3. **Integration testing** - Test against real Vercel/Convex infrastructure

## Agent Behavior

- **DO** use `docker exec` for all commands in the container
- **DO** wait for container to be ready before running commands
- **DO** run `bun run quality` frequently for fast feedback
- **DO** use preview deployments for final verification before handoff
- **DON'T** try to access container ports from the host
- **DON'T** run AI agents inside containers (auth complexity)
- **DON'T** skip final preview verification
