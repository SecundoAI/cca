---
name: code-review
description: Checklist for reviewing code changes - quality, logic, framework patterns, tests
---

# Code Review Conventions

## Overview

Guidance for reviewing code changes. **Be ruthless and nitpicky.** Every violation matters - flag it, even if it seems minor. Reference specific convention specs for detailed rules.

## What to Check

### Code Quality (Check Every New Function)

Review against code-quality skill. For **every** new or modified function/method:

- **No explicit return types** - TypeScript must infer them (exceptions: Convex `internal.*` calls, class getters only)
- **No `any` types** - Use `unknown` or proper types
- **No unused code** - Check for unused imports, variables, interfaces, types, functions, parameters
- **No unused parameters with defaults** - If no caller passes a value, inline it
- **No variable shadowing** - Parameter names must not shadow imports or outer scope variables

### Logic and Correctness

- State properly initialized, updated, and reset (especially on logout/cleanup paths)
- Edge cases handled (empty states, errors, timeouts)
- No silent failures or unhandled promise rejections
- Cleanup on unmount/logout (timers, subscriptions, state flags)

### Framework Patterns

Review against svelte5 and convex skills:

- Following "the Svelte way" / "the Convex way"
- Reusing existing patterns vs introducing new ones
- Check similar files for established conventions

### Test Coverage

Review against testing skill:

- Main feature of the PR has test coverage
- New logic paths have coverage
- Critical user flows tested E2E

### Code Smells

- Imperative patterns where reactive alternatives exist
- Manual implementations where project dependencies handle it
- Magic numbers without context
- Inconsistent patterns with rest of codebase

## Process

1. Read relevant convention specs before reviewing
2. Check **every** new function against Code Quality rules above
3. Compare new code against similar existing code
4. Flag deviations from established patterns
5. Verify the main feature works and has tests
