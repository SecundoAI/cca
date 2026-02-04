---
name: code-quality
description: TypeScript strict mode, Prettier, conventional commits, code style, git workflow
---

# Code Quality Conventions

## Overview

TypeScript strict mode, Prettier formatting, and conventional commits.

## Commands

```bash
bun run quality   # Format + lint + type check (run before committing)
bun run lint      # ESLint only
bun run check     # svelte-check only
```

## TypeScript

### Rules

- **Never use `any`** - Use `unknown` or proper types
- **Never use explicit return types** - Let TypeScript infer (exceptions: Convex `internal.*` calls, class getters)
- **Never use `@ts-ignore`** - Fix the underlying issue
- **Never disable linter rules** - Fix the code instead
  - Exception: `svelte/no-navigation-without-resolve` for dynamic URLs (see svelte5 skill)

### Type Narrowing

Prefer type guards over type assertions:

```typescript
// Good: type guard
if (isUser(data)) { ... }

// Avoid: type assertion
const user = data as User;
```

## Formatting

- **Prettier** with 100 char line width
- **Tabs** for indentation
- Config: `.prettierrc`

## Commit Messages

Format: `type: description`

| Type       | Usage                        |
| ---------- | ---------------------------- |
| `feat`     | New feature                  |
| `fix`      | Bug fix                      |
| `refactor` | Code change (no feature/fix) |
| `docs`     | Documentation only           |
| `test`     | Adding/updating tests        |
| `chore`    | Maintenance tasks            |

Examples:

- `feat: add user authentication`
- `fix: resolve database timeout`
- `refactor: extract validation logic`

## Code Style

- **No unnecessary comments** - Code should be self-documenting
- **Only comment complex business logic** or non-obvious algorithms
- **Extract when used 2-3+ times** - Avoid premature abstraction
- **Inline single-use logic** - Don't extract functions used only once (exception: callbacks passed by reference)
- **No unused parameters with defaults** - Don't add fallback values for parameters that have no callers using them
- **Remove unused code** - Delete dead imports, variables, functions, and unreachable code paths
- **Sentence case for UI labels** - Except acronyms/proper names
- **No trailing periods in UI text** - Labels, buttons, headings, and descriptions should not end with periods
- **No ellipsis for loading states** - Use "Refreshing" instead of "Refreshing..."
- **Use project dependencies** - Don't manually implement what libraries provide (e.g., `date-fns` for time)

## Dependencies

- Always install as `devDependencies`
- Use `date-fns` for time calculations
- Use `bun install` (not npm)

## Git Workflow

- **Never commit or push without explicit user approval** - Each commit triggers CI runs
- **Wait for confirmation** before `git add`, `git commit`, or `git push`
- **Show changes first** - Let the user review before committing
- **Use `gh` CLI for GitHub operations** - Repo is private, client is authenticated

## GitHub Issues

- **High-level problem descriptions** - Describe what's broken or needed, not how to fix it
- **No proposed solutions** - Solutions come during research when the issue is picked up
- **No code examples** - Keep issues focused on the problem, not implementation details

## CI Workflows

Projects should have two GitHub Actions workflows in `.github/workflows/`:

### Lint Workflow

- Triggers on PRs and pushes to main
- Uses `oven-sh/setup-bun` for bun
- Runs `bun install`, `bun run lint`, and `bun run check`

### Test Workflow

- Triggers on PRs and pushes to main
- Uses `oven-sh/setup-bun` for bun
- Installs Playwright with `bunx playwright install --with-deps chromium`
- Runs `bun run test`

## Anti-patterns

- **Never mention AI tools in commits** - No references to Claude, GPT, etc.
- **Never add co-author tags** - No `Co-Authored-By`
- **Never commit secrets** - Use environment variables
