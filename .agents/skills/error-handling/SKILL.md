---
name: error-handling
description: Standardized error handling - frontend toasts, backend logging, tag conventions
---

# Error Handling

## Overview

Standardized error handling with user-friendly toasts and console logging.

## Structure

| Location               | Purpose                   |
| ---------------------- | ------------------------- |
| `src/lib/errors.ts`    | Frontend error utilities  |
| `convex/lib/logger.ts` | Backend logging utilities |

## Frontend

| Function      | Purpose                      | Shows Toast |
| ------------- | ---------------------------- | ----------- |
| `handleError` | User-facing operation failed | Yes         |
| `logError`    | Internal/subscription errors | No          |

Both log to console with a tag prefix for filtering.

## Backend

| Function   | Purpose                      |
| ---------- | ---------------------------- |
| `logError` | Something went wrong         |
| `logWarn`  | Unexpected but recoverable   |
| `logInfo`  | Notable events for debugging |

All use `[tag] message` format for consistent log filtering.

## Patterns

- **User actions**: Use `handleError` with friendly message
- **Auth forms**: Use inline error display (better UX for login failures)
- **Subscriptions**: Use `logError` (transient, could be noisy)
- **Backend operations**: Use appropriate log level

## Tag Naming

- camelCase: `sendMessage`, `tokenRefresh`
- Match function/component name when applicable

## Anti-patterns

- **Never show raw error messages** - Always use friendly messages
- **Never swallow errors silently** - At minimum, log them
- **Never use inline error state** - Use toasts (exception: auth forms)
