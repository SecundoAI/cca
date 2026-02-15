---
name: deliver
description: PR creation workflow including commit format, description guidelines, CI trigger minimization, and handoff to human reviewers
---

# Deliver

## Overview

Creating a PR and handing off to a human reviewer. Only enter this phase after tests pass against the preview.

## When to Create a PR

Only after e2e tests pass against the preview deployment. Be confident before triggering CI - each push to a PR branch runs the full CI pipeline.

## PR Creation

Use `gh pr create`.

### Title

**PR titles must follow conventional commit format: `type: description`**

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
- `fix: resolve database connection timeout`
- `refactor: extract validation logic into shared utility`

Before writing the title, run `gh pr list --state merged --limit 5` and match the existing style.

### Description

Before writing the description, run `gh pr list --state merged --limit 5 --json number,title,body` and match the tone and structure of existing PRs.

Keep it high-level - what changed and why, not implementation details. A `## Summary` section with a few bullet points or a short paragraph is enough. Do not include verbose technical breakdowns, file-by-file change lists, or flow diagrams unless the change is genuinely complex.

Detailed explanations of specific logic belong in inline PR comments on the relevant files, not in the description.

**Every PR MUST include a standalone closing keyword line for each linked issue.** This is not optional — GitHub uses this keyword to auto-close issues on merge. Without it, issues stay open and tracking breaks.

- If the PR fully resolves an issue: `Closes #<number>` (preferred)
- If the PR partially addresses an issue: `Partial #<number>` (issue stays open)
- Use `Fixes #<number>` only when specifically requested
- Multiple issues: list each on its own line

Also include:

- Any new environment variables the reviewer needs to add (see below)

## Inline Comments

If a file has non-obvious logic, add an inline PR comment explaining the reasoning. This is where detailed technical context belongs - not in the PR description. Assume the reviewer is scanning many PRs quickly and needs to get up to speed fast on specific files.

## New Environment Variables

If your changes introduce new env vars, call this out prominently in the PR description. The reviewer must add them manually.

## Minimize CI Triggers

Each push to a PR branch triggers CI. Push only when confident. If you need to iterate after creating the PR, use the preview workflow first - push to the branch without a PR, verify against the preview, then push the final version.

## Review Feedback

Respond to review comments. If the reviewer requests changes, go back to the implement -> verify cycle before pushing again.

## When Stuck

Explicitly tell the user what you're stuck on and what manual assistance you need. Common issues:

- Preview defaults missing env vars -> reviewer needs to add them in dashboard
- Auth not configured -> check that preview defaults are set up
- Build failing for non-code reasons -> may need human investigation
