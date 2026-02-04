---
name: project-init
description: One-time project bootstrapping steps for new SvelteKit + Convex + Tailwind projects with CI and Docker support
---

# Project Initialization

One-time setup for a brand new project. Run these steps once when creating a new repository.

## Prerequisites

- GitHub account with repo creation permissions
- Vercel account linked to GitHub
- Convex account
- Bun installed locally
- Docker installed locally

## Steps

### 1. Create GitHub Repository

Create a new repository on GitHub. Clone it locally.

### 2. Scaffold SvelteKit

Use the sv CLI to scaffold a new SvelteKit project with TypeScript, Tailwind, and Playwright:

- Select minimal template
- Enable TypeScript
- Add Tailwind CSS
- Add Playwright for E2E testing
- Add Prettier and ESLint

### 3. Initialize Convex

Run the Convex initialization command to set up the backend. This creates the `convex/` directory and connects to a new Convex project.

### 4. Configure Package Scripts

Ensure `package.json` has these scripts:

| Script    | Purpose                            |
| --------- | ---------------------------------- |
| `dev`     | Start Vite dev server              |
| `build`   | Build for production               |
| `format`  | Run Prettier to format all files   |
| `lint`    | Run Prettier check + ESLint        |
| `check`   | Run svelte-kit sync + svelte-check |
| `quality` | Chain: format → lint → check       |
| `test`    | Run Playwright E2E tests           |

All scripts must use `bun run` (not `npm run`).

### 5. Link Vercel Project

Connect the repository to Vercel. Configure the build command to deploy Convex first:

- Build command: `bunx convex deploy --cmd="bun run build"`
- This deploys Convex backend, sets env vars, then builds the frontend

### 6. Configure Vercel Environment Variables

Set these in Vercel project settings (Preview environment):

- `CONVEX_DEPLOY_KEY` - Get from Convex dashboard (Settings → Deploy Keys)
- `VERCEL_AUTOMATION_BYPASS_SECRET` - For Playwright to bypass Vercel Authentication

### 7. Create CI Workflows

Add two GitHub Actions workflows in `.github/workflows/`:

**Lint workflow:**

- Triggers on PRs and pushes to main
- Uses `oven-sh/setup-bun`
- Runs `bun install`, `bun run lint`, `bun run check`

**Test workflow:**

- Triggers on PRs and pushes to main
- Uses `oven-sh/setup-bun`
- Installs Playwright browsers
- Runs `bun run test`

### 8. Set Up Agent Skills Directory

Create the `.agents/skills/` directory structure with all required skills. Create symlinks:

- `.claude` → `.agents`
- `.cursor` → `.agents`
- `.opencode` → `.agents`
- `CLAUDE.md` → `AGENTS.md`

### 9. Create AGENTS.md

Create the root `AGENTS.md` file with:

- Project description
- Tech stack
- Available skills and when to use them
- Directory structure
- Quick start commands

### 10. Set Up Docker for Agent Worktrees

Create a `docker-compose.yml` template for agent worktrees. Each PR gets its own container with:

- Bun runtime
- Playwright browsers (chromium, webkit)
- Self-hosted Convex backend capability
- Mounted worktree volume

Container naming convention: `{project}-pr-{number}` or `{project}-quick-fix` if no PR exists.

### 11. Create .env.example

Document all required environment variables with descriptions. Never commit actual secrets.

## Verification Checklist

Before considering initialization complete:

- [ ] Repository exists on GitHub
- [ ] SvelteKit scaffold works (`bun run dev` starts)
- [ ] Convex initialized (`convex/` directory exists)
- [ ] All package scripts work (`bun run quality` passes)
- [ ] Vercel project linked and builds successfully
- [ ] CI workflows trigger on PR creation
- [ ] Agent skills directory exists with symlinks
- [ ] AGENTS.md documents the project
- [ ] Docker compose template ready for worktrees

## Anti-patterns

- **Never commit secrets** - Use environment variables and .env files
- **Never manually set PUBLIC_CONVEX_URL in Vercel** - The Convex integration handles this
- **Never use npm** - This is a bun-only project
