---
name: secundo-space
description: How to post real-time status updates to the Secundo dashboard
---

# Status Dashboard

The PM agent posts real-time development updates to a Secundo space so the team can monitor progress without interrupting agents.

## Dashboard Location

- **Space URL:** https://demo.secundo.ai/spaces/js70kqwk7taxkbwmwph0pq5mm180bsex
- **Space ID:** `js70kqwk7taxkbwmwph0pq5mm180bsex`

## Authentication

- **API Key:** `sk_6b708b4c627af277fc463b0e7a86b6b960ccaa0cc4dcade1058dab74c6e5bd10`
- **Convex URL:** `https://ardent-ferret-340.convex.cloud`

## Widget IDs

These widgets are already created in the space. Use these IDs for snapshot updates.

| Widget          | Type       | Widget ID                          |
| --------------- | ---------- | ---------------------------------- |
| Current Sprint  | `progress` | `kd7cvqk6f7zca6wp2r2jfk4n8580a867` |
| Task Board      | `plan`     | `kd71pvgfpn23nqvpbk83jah5zx80a4dh` |
| PM Thoughts     | `llm`      | `kd719jj501dajfzshz6ax6hadx80bp2y` |
| Action Required | `plan`     | `kd75ht7yxt86g9gx5jj373xj4n80a3mm` |

## Calling the API

All operations use the Convex HTTP API via curl. Three endpoints:

```bash
# Mutation (create, update, delete)
curl -s https://ardent-ferret-340.convex.cloud/api/mutation \
  -H 'Content-Type: application/json' \
  -d '{"path": "module:functionName", "args": {...}, "format": "json"}'

# Query (read)
curl -s https://ardent-ferret-340.convex.cloud/api/query \
  -H 'Content-Type: application/json' \
  -d '{"path": "module:functionName", "args": {...}, "format": "json"}'

# Action (triggers side effects like LLM calls)
curl -s https://ardent-ferret-340.convex.cloud/api/action \
  -H 'Content-Type: application/json' \
  -d '{"path": "module:functionName", "args": {...}, "format": "json"}'
```

## Widget Operations

### Create a Widget

```bash
curl -s https://ardent-ferret-340.convex.cloud/api/mutation \
  -H 'Content-Type: application/json' \
  -d '{
    "path": "widgets:createWithApiKey",
    "args": {
      "apiKey": "sk_6b708b4c627af277fc463b0e7a86b6b960ccaa0cc4dcade1058dab74c6e5bd10",
      "name": "Widget Name",
      "systemPrompt": "Description of what this widget shows",
      "updateFrequency": "manual",
      "model": "google/gemini-2.0-flash-001",
      "type": "progress",
      "spaceId": "js70kqwk7taxkbwmwph0pq5mm180bsex"
    },
    "format": "json"
  }'
```

Returns the widget ID (a string like `"jd7..."`). Save this - you need it for updates.

### Update Widget Content (Create Snapshot)

This is how you push new content to a widget. Create a snapshot with the JSON or markdown output:

```bash
curl -s https://ardent-ferret-340.convex.cloud/api/mutation \
  -H 'Content-Type: application/json' \
  -d '{
    "path": "snapshots:createWithApiKey",
    "args": {
      "apiKey": "sk_6b708b4c627af277fc463b0e7a86b6b960ccaa0cc4dcade1058dab74c6e5bd10",
      "widgetId": "<WIDGET_ID>",
      "output": "<JSON_STRING_OR_MARKDOWN>",
      "generatedAt": <UNIX_TIMESTAMP_MS>
    },
    "format": "json"
  }'
```

The `output` field is a string. For typed widgets (plan, progress, stats), it must be a **JSON string** (use `JSON.stringify`). For LLM widgets, it's plain markdown.

### List Widgets in the Space

```bash
curl -s https://ardent-ferret-340.convex.cloud/api/query \
  -H 'Content-Type: application/json' \
  -d '{
    "path": "spaces:getWithApiKey",
    "args": {
      "apiKey": "sk_6b708b4c627af277fc463b0e7a86b6b960ccaa0cc4dcade1058dab74c6e5bd10",
      "spaceId": "js70kqwk7taxkbwmwph0pq5mm180bsex"
    },
    "format": "json"
  }'
```

### Delete a Widget

```bash
curl -s https://ardent-ferret-340.convex.cloud/api/mutation \
  -H 'Content-Type: application/json' \
  -d '{
    "path": "widgets:removeWithApiKey",
    "args": {
      "apiKey": "sk_6b708b4c627af277fc463b0e7a86b6b960ccaa0cc4dcade1058dab74c6e5bd10",
      "widgetId": "<WIDGET_ID>"
    },
    "format": "json"
  }'
```

## Dashboard Widgets

The space has these widgets. The PM agent is responsible for keeping them up to date.

### 1. Current Sprint (type: `progress`)

Shows the current task being worked on and its workflow stages.

**When to update:** Every time a sub-agent starts or completes a workflow step (plan, setup, test, implement, quality, review, ship, verify).

**Content schema:**

```json
{
  "title": "Current Task",
  "description": "Brief description of what's being worked on",
  "steps": [
    {
      "id": "1",
      "label": "Plan",
      "description": "Explored codebase, identified files",
      "status": "completed"
    },
    {
      "id": "2",
      "label": "Setup",
      "description": "Worktree created, deps installed",
      "status": "completed"
    },
    {
      "id": "3",
      "label": "Test",
      "description": "Writing failing E2E test",
      "status": "in-progress"
    },
    {
      "id": "4",
      "label": "Implement",
      "status": "pending"
    },
    {
      "id": "5",
      "label": "Quality",
      "status": "pending"
    },
    {
      "id": "6",
      "label": "Review",
      "status": "pending"
    },
    {
      "id": "7",
      "label": "Ship",
      "status": "pending"
    }
  ]
}
```

Step statuses: `"pending"`, `"in-progress"`, `"completed"`, `"failed"`

### 2. Task Board (type: `plan`)

Shows all issues/epics and their completion status.

**When to update:** When an issue is started, completed, or blocked.

**Content schema:**

```json
{
  "title": "Clawdius Roadmap",
  "description": "College of Crustaceous Arms - issue tracker",
  "showProgress": true,
  "todos": [
    {
      "id": "B1",
      "label": "Organization setup",
      "description": "RBAC, verification gating",
      "status": "completed"
    },
    {
      "id": "B2",
      "label": "Agent creation and key management",
      "status": "in-progress"
    },
    {
      "id": "A1",
      "label": "Market discovery",
      "status": "pending"
    }
  ]
}
```

Todo statuses: `"pending"`, `"in-progress"`, `"completed"`, `"cancelled"`

### 3. PM Thoughts (type: `llm`)

General notes from the PM - decisions made, context, blockers, what's next.

**When to update:** At the start and end of each task cycle. When a significant decision is made. When blocked.

**Content:** Plain markdown text. Keep it concise - a few bullet points or short paragraphs.

### 4. Action Required (type: `plan`)

Items that specifically need human review, input, or approval.

**When to update:** When the PM needs human input. When a PR is ready for review. When a decision requires human judgment.

## PM Workflow Integration

### On Task Start

1. Update **Current Sprint** - set the first step to `"in-progress"`, rest to `"pending"`
2. Update **Task Board** - set the issue to `"in-progress"`
3. Update **PM Thoughts** - note what's being worked on

### On Step Completion

1. Update **Current Sprint** - mark step `"completed"`, next step `"in-progress"`

### On Task Completion

1. Update **Current Sprint** - all steps `"completed"`
2. Update **Task Board** - mark issue `"completed"`
3. Update **PM Thoughts** - summarize outcome, note what's next
4. If PR needs review, add to **Action Required**

### On Blocker

1. Update **Current Sprint** - mark current step `"failed"`
2. Update **PM Thoughts** - describe the blocker
3. Add to **Action Required** if human input is needed

### On Error (Two Strikes)

1. Update **Current Sprint** - mark step `"failed"`
2. Update **PM Thoughts** - describe the failure and diagnosis
3. Add to **Action Required** - escalate to human

## Important Notes

- The `output` field in `snapshots:createWithApiKey` must be a **string**. For typed widgets, `JSON.stringify` the content object.
- The `generatedAt` field is a Unix timestamp in **milliseconds** (e.g., `Date.now()` in JavaScript, `$(date +%s)000` in bash).
- Widget IDs are stored after creation. If you lose them, query the space to list all widgets.
- **Do not delete existing widgets** in the space unless explicitly asked. Only update their snapshots.
