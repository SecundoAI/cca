---
name: setup
description: Worktree creation, dependency install, environment initialization for autonomous work
---

# Setup

## Overview

Mechanical steps to get a working environment. Run once at the start of an issue.

## Steps

### 1. Create a worktree

```bash
git worktree add -b <branch> /path/to/worktree master
```

- **Worktree path:** `clawdius-{issue-number}-{short-slug}` in the same parent directory as the main repo
- **Branch naming:** `feat/<descriptive-name>` for features, `fix/<descriptive-name>` for bugs

### 2. Install dependencies

```bash
bun install
```

Required for TypeScript LSP and ESLint to work.

### 3. Copy preview deploy key

```bash
cp /path/to/main-repo/.env.vercel.preview /path/to/worktree/
```

`.env.vercel.preview` contains `CONVEX_DEPLOY_KEY` needed for preview CLI operations (seeding data, listing env vars, running functions). This file is gitignored and not shared across worktrees - copy it from the main repo.

### 4. Link Vercel project

```bash
vercel link --yes --project=clawdius
```

`.vercel/project.json` is gitignored and not shared across worktrees. This is needed for Vercel CLI commands (checking deployments, etc.).

### 5. Verify environment

Confirm: correct branch (`git branch --show-current`), deps installed (`node_modules` exists), deploy key present (`.env.vercel.preview` exists), Vercel linked (`.vercel/project.json` exists).

## Agent Behavior

- **DO** verify all 5 checks before reporting setup complete
- **DO** use the worktree path for all subsequent commands (never the main repo)
- **DON'T** skip `bun install` - TypeScript LSP and ESLint need it
- **DON'T** forget to copy `.env.vercel.preview` - Convex CLI commands will fail without it
- **DON'T** start any dev servers in the worktree
