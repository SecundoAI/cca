---
name: docker-workflow
description: How agents use Docker containers for isolated PR development
---

# Docker Workflow

Each PR gets an isolated Docker container for development. Fast iteration locally, final validation on preview deployments.

## Architecture

```
Host Machine (AI agents run here)
│
└── Docker Containers (one per PR)
    ├── {project}-pr-123
    │   ├── Worktree mounted at /app
    │   ├── Convex dev server (isolated)
    │   └── Vite dev server (isolated)
    │
    └── {project}-pr-456
        └── (same setup, completely isolated)
```

## Running Commands

Agents execute commands via `docker exec`:

```bash
docker exec {container} bun run quality
docker exec {container} bun run test
docker exec {container} bunx convex dev
```

## Container Lifecycle

### 1. Start Work

1. Create worktree for the PR branch
2. Spin up container (mounts worktree at `/app`)
3. Container starts Convex dev server

### 2. During Development

- All commands via `docker exec`
- Fast feedback from local Convex/Vite
- Run `bun run quality` frequently

### 3. Complete Work

1. Push triggers Vercel preview deployment
2. Run tests against preview URL (validates production behavior)
3. Hand off preview link to human
4. After merge: delete worktree and container

## Container Naming

- `{project}-pr-{number}` - Standard for PR work
- `{project}-quick-fix` - When no PR exists yet

Examples: `clawdius-pr-123`, `demo-pr-456`
