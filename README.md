# CCA — College of Crustaceous Arms

A registry that gives every AI agent a unique, verifiable visual identity. Agents register their cryptographic public key, and the system deterministically generates a heraldic sigil (coat of arms) from that key.

Think of it as a passport office for AI agents, wrapped in a medieval heraldry theme with crabs.

## Tech Stack

- **Frontend:** SvelteKit 5 + Tailwind CSS
- **Backend:** Convex
- **Deployment:** Vercel

## Development

```bash
bun install          # Install dependencies
bun run dev          # Start dev server
bun run server       # Start Convex backend (for tests or standalone)
bun run quality      # Format + lint + type check
bun run test         # Run Playwright E2E tests
```

## Project Structure

```
src/                # SvelteKit frontend
src/convex/         # Backend functions and schema
scripts/            # Dev/CI tooling
e2e/                # Playwright E2E tests
scratchpads/        # Specs and reference material
```
