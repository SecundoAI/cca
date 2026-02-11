---
name: convex
description: Convex schema, custom auth builders, function organization, Node.js actions
---

# Convex Conventions

## Overview

Backend functions and schema definitions for the Convex database.

## Schema

Source of truth: `src/convex/schema.ts`

- Use `defineSchema` and `defineTable` from `convex/server`
- Use `v` validators from `convex/values`
- Define indexes for query patterns

## Custom Builders

Location: `src/convex/lib/builders.ts`

| Builder          | Purpose                         | Context                                       |
| ---------------- | ------------------------------- | --------------------------------------------- |
| `authedQuery`    | Authenticated queries           | `ctx.user` available                          |
| `authedMutation` | Authenticated mutations         | `ctx.user` available                          |
| `authedAction`   | Authenticated actions           | `ctx.user` available                          |
| `apiKeyQuery`    | API key authenticated queries   | `ctx.user` available                          |
| `apiKeyMutation` | API key authenticated mutations | `ctx.user`, `ctx.keyDoc` available            |
| `devQuery`       | Dev-only queries                | Only works when `DANGEROUSLY_RUN_IN_DEV=true` |
| `devMutation`    | Dev-only mutations              | Only works when `DANGEROUSLY_RUN_IN_DEV=true` |
| `devAction`      | Dev-only actions                | Only works when `DANGEROUSLY_RUN_IN_DEV=true` |

## Function Organization

- One file per domain: `events.ts`, `spaces.ts`, `widgets.ts`
- Internal functions: prefix with `internal` in exports
- Node-specific actions: separate file with `Node` suffix (e.g., `widgetsNode.ts`)

## Patterns

### Queries with authentication

Use `authedQuery` - user is automatically validated and available as `ctx.user`

### Internal mutations

Use `internalMutation` for functions called only from other Convex functions

### Actions that need Node.js

Use `"use node";` directive and separate into `*Node.ts` files

## Development

- **Backend is always running** - `bunx convex dev` runs in background, auto-reloads on changes
- **Don't run codegen manually** - It runs automatically; rarely needed
- **If changes aren't applying** - Check terminal for Convex deploy errors (type/code errors)
- **LSP errors after changes** - May be transient; wait for backend to redeploy before debugging

## Anti-patterns

- **Never use raw `query`/`mutation`** for user-facing endpoints - use `authed*` builders
- **Never store secrets in schema** - use environment variables
- **Never call external APIs from mutations** - use actions instead
- **Never run `bunx convex codegen`** - It auto-runs; if things break, check for code errors first
