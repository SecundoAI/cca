---
name: failure-discipline
description: Error diagnosis rules, push discipline, CI cost awareness
---

# Failure Discipline

## Read the Error Before Fixing

After a failed deploy, read the Vercel build logs and identify the specific error message. Do not push a speculative code fix.

## One Push, One Verify

Never push again until you've confirmed the previous push either succeeded or you've identified why it failed.

## Two Strikes, Report

If two consecutive pushes fail for the same reason, stop and report the error to the human. You are likely missing context that isn't in the codebase.

## Each Push Is Expensive

Every push triggers a Vercel build + Convex deploy (~2 min). Unnecessary pushes waste time and create noise.

## CI Is a Limited Resource

CI runs the full test suite with retries across desktop and mobile - a broken run can take **~1 hour** before all tests time out. If CI is failing on infrastructure issues (Convex dev server not starting, GitHub Actions runner allocation failures), do not re-trigger. Report the issue to the human and wait.

## Agent Behavior

- **DO** read build logs and Convex logs before diagnosing failures
- **DO** verify each push succeeded before moving on
- **DO** stop and report after two consecutive failures
- **DON'T** push speculative fixes - diagnose from logs first
- **DON'T** re-trigger CI when it fails on infrastructure issues
- **DON'T** change test files or timeouts when debugging preview issues
