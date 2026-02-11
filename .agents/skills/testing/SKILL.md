---
name: testing
description: Playwright E2E test patterns, selectors, isolation, utilities, troubleshooting
---

# Testing Conventions

## Overview

E2E tests using Playwright, running on both desktop and mobile viewports.

## Structure

| Location                  | Purpose                  |
| ------------------------- | ------------------------ |
| `e2e/*.test.ts`           | Test files               |
| `e2e/convex-utils.ts`     | Convex test utilities    |
| `e2e/playwright-utils.ts` | UI navigation helpers    |
| `playwright.config.ts`    | Playwright configuration |

## Running Tests

For quick smoke tests, run an individual test on desktop only (`bun run test -- -g 'test name' --project=desktop`).
For full validation, run both desktop and mobile when required (`bun run test`).

```bash
bun run test                              # All tests (desktop + mobile)
bun run test -- -g 'test name' --project=desktop   # Quick smoke: single test on desktop
bun run test -- -g 'test name'            # By name pattern
bun run test -- filename.test.ts          # Single file
bun run test --project=desktop            # Desktop only
bun run test --project=mobile             # Mobile only
```

## Test Isolation

Every test starts fresh:

1. Call `clearDatabase()` in `beforeEach`
2. **Use real name emails**: `alice@example.com`, `bob@example.com`, `charlie@example.com`, etc.
3. Never use role-based emails like `owner@example.com` or `member@example.com` - always use real names
4. Password is handled by `seedUser()` and `login()` via `DEFAULT_TEST_PASSWORD` - never hardcode passwords

## Navigation

- **Always start tests from `/`** - never navigate directly to sub-pages (e.g. `/roll`)
- Navigate by clicking links in the header/footer, just like a real user would
- Use `page.getByRole('link', { name: '...' })` to find navigation links

## Selector Priority

Use in this order (most to least preferred):

1. `getByText()` - Visible text
2. `getByLabel()` - Form labels
3. `getByRole()` - ARIA roles
4. `getByTestId()` - Last resort

## Assertions

- **Negative before positive** when checking state before an action
- **Never use explicit timeouts** - rely on Playwright's auto-waiting
- Use `await expect(locator).toBeVisible()` to wait for conditions

### Test body grouping

A test body is a sequence of **blocks** separated by exactly one blank line.

A block is either:

- **Setup block**: seed calls, variable assignments (at the top of the test)
- **Action block**: one or more actions (navigation, clicks, locator assignments) followed immediately by their assertions
- **Assertion-only block**: consecutive expects with no actions mixed in

Rules:

1. No blank lines within a block
2. Exactly one blank line between blocks
3. A new action after an expect starts a new block

```typescript
test('example test', async ({ page }) => {
	await seedAgent(buildAgent({ ccaNumber: 42, displayName: 'Test Agent' }));

	await page.goto('/');
	await page.getByRole('navigation').getByRole('link', { name: 'Roll of Arms' }).click();
	await page.getByRole('link', { name: /Test Agent/ }).click();
	await expect(page.getByRole('heading', { name: 'Test Agent' })).toBeVisible();
	await expect(page.getByText('some text')).toBeVisible();

	const urlLink = page.getByRole('link', { name: 'https://example.com' });
	await expect(urlLink).toBeVisible();
	await expect(urlLink).toHaveAttribute('href', 'https://example.com');

	await page.getByRole('button', { name: 'Next' }).click();
	await expect(page.getByText('Next Page')).toBeVisible();
});
```

## Test Utilities

Reference: `e2e/convex-utils.ts`

| Function                           | Purpose                                        |
| ---------------------------------- | ---------------------------------------------- |
| `clearDatabase()`                  | Wipe all tables (full DB reset)                |
| `seedUser(email)`                  | Create test user, returns `{ userId, apiKey }` |
| `insertEvent(apiKey, params)`      | Insert test event                              |
| `createWidget(apiKey, params)`     | Create test widget                             |
| `createSpace(apiKey, params)`      | Create test space                              |
| `executeTool(name, input, userId)` | Execute AI tool                                |

## Anti-patterns

- **Never use `setTimeout`** or `waitForTimeout` - use assertions
- **Never hardcode waits** - Playwright auto-waits for elements
- **Never share state between tests** - each test is isolated
- **Never use `test.describe()` blocks** - keep tests flat for simplicity
- **Prefer adding assertions to existing tests** - test setup (login, seeding) is expensive; add related checks to existing tests rather than creating new ones

## Troubleshooting

### Dev server fails to start (tests timeout on `waitForConvexReady`)

The test runner auto-starts the dev server. If tests fail with `"beforeAll" hook timeout` on `waitForConvexReady()`, the server failed to launch. **Do not assume the server just needs to be started manually** - investigate why it failed.

1. Kill any stuck processes:

   ```bash
   lsof -ti:3210 | xargs kill -9   # Convex port
   lsof -ti:4173 | xargs kill -9   # Preview server port
   ```

2. Run the server manually to see the actual error:

   ```bash
   bun run server
   ```

3. Fix the underlying issue (usually Convex TypeScript errors or port conflicts)

### Port 4173 in use (orphaned preview server)

```bash
lsof -ti:4173 | xargs kill -9
```

## Agent Behavior

- **DO** run tests against the preview deployment when working in a worktree (see verify skill)
- **DO** use `clearDatabase()` in `beforeEach` - every test starts fresh
- **DO** prefer adding assertions to existing tests over creating new test files
- **DON'T** run the full test suite against the preview - run 1-4 targeted tests
- **DON'T** use `setTimeout` or `waitForTimeout` - use Playwright assertions
- **DON'T** change test timeouts or test infrastructure when debugging failures
