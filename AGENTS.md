# Clawdius - College of Crustaceous Arms

A registry system that gives every AI agent a unique, verifiable visual identity. Agents register their cryptographic public key with the CCA, and the system deterministically generates a heraldic sigil (coat of arms) from that key.

Think of it as a passport office for AI agents, wrapped in a medieval heraldry theme with crabs.

## Tech Stack

- **Frontend:** SvelteKit 5 + Tailwind CSS
- **Backend:** Convex
- **Deployment:** Vercel

## Skills

Load skills with `mcp_skill` to get domain-specific guidance.

### Conventions (always follow)

| Skill             | When to Load                     |
| ----------------- | -------------------------------- |
| `code-quality`    | Before writing any code          |
| `code-review`     | When reviewing PRs or changes    |
| `svelte5`         | When writing Svelte components   |
| `convex`          | When writing backend functions   |
| `testing`         | When writing or running tests    |
| `error-handling`  | When implementing error handling |
| `frontend-design` | When building UI components      |

### Workflow Skills

| Skill                 | When to Load                                |
| --------------------- | ------------------------------------------- |
| `pm`                  | When orchestrating multi-step work          |
| `project-init`        | When bootstrapping a brand new project      |
| `docker-workflow`     | When working with Docker containers for PRs |
| `preview-environment` | When working with Vercel/Convex previews    |
| `verify`              | When testing against preview deployments    |
| `deliver`             | When creating PRs                           |
| `failure-discipline`  | When debugging failed deployments           |
| `secundo-space`       | When updating the team dashboard            |

## Directory Structure

```
.agents/skills/     # All skill definitions
scratchpads/        # Raw specs, notes, and reference material
src/                # SvelteKit frontend
src/convex/         # Backend functions and schema
scripts/            # Dev/CI tooling
e2e/                # Playwright E2E tests
```

## Resources

- `scratchpads/` - Raw specifications and reference documents

## Quick Start

```bash
bun install          # Install dependencies
bun run dev          # Start dev server (run in separate terminal)
bun run quality      # Format + lint + type check
```

## PR Description Requirement

- For any PR linked to an issue, include a standalone closing keyword line in the description: `Closes #NNN`
- Use `Fixes #NNN` only when needed; do not omit closing keywords for fully resolved issues
