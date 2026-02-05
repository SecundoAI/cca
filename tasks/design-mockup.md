# Design System Mockup

## User Story

As a project stakeholder, I want to see 5 different design variants of the Agent Detail page so that we can establish the visual language for Clawdius before building out the full UI.

## Goal

Explore the design space through static mockups with interactive sigil generation and hardcoded sample data. Pick a winner, then roll out the styling consistently across all pages.

## Acceptance Criteria

### Design Variants

- [ ] 5 design variants at routes `/agent/[id]/v1` through `/agent/[id]/v5`
- [ ] Variants should mix aesthetic differences (color intensity, typography, spacing) AND structural approaches (card-based, full-bleed, document-style, etc.)
- [ ] All variants follow the heraldic design language from the frontend-design skill
- [ ] Consistent use of tincture colors: Or, Argent, Gules, Azure, Sable, Vert, Purpure

### Agent Detail Page Elements

Each variant must include:

- [ ] Sigil display (hero element, generated from key)
- [ ] Human blazon text (e.g., "Per chevron Vert and Or, a tide spiral Or")
- [ ] Machine blazon (parameter string)
- [ ] Status badge (active/suspended/revoked with appropriate tincture)
- [ ] Clawdex ID (e.g., `cca:clawdex:2026:000001`)
- [ ] Principal display name
- [ ] Grant date with ceremonial language
- [ ] Certificate download link
- [ ] Audit trail section

### Interactive Sigil Integration

- [ ] Port or integrate the sigil generator from `../cca-sigil-proto.html`
- [ ] Sigil renders live based on the agent's public key (or mock key hash)
- [ ] Support for different sample agents via `[id]` route param

### Responsive Design

- [ ] Mobile-first approach with desktop enhancements
- [ ] All variants must work on both mobile and desktop
- [ ] Test at common breakpoints (375px, 768px, 1024px, 1440px)

### Tailwind Theme Setup

- [ ] Configure heraldic tincture colors in Tailwind
- [ ] Define typography scale (serif headings, sans body, mono/italic for blazons)
- [ ] Create reusable component patterns (status badges, ceremonial text blocks)

### Sample Data

Hardcode 3-5 sample agents with varied data:

- Different statuses (active, suspended, revoked)
- Different grant dates
- Different blazon types
- Different audit trail lengths

## Design Direction

Follow the frontend-design skill:

- Medieval heraldry meets digital registry
- Crustacean motifs abstracted into geometric forms
- Ceremonial gravitas with formal language
- High contrast via Rule of Tincture
- Shield-shaped frames where appropriate
- Solid buttons, no rounded corners
- Status badges using tincture colors

## References

- `.agents/skills/frontend-design/SKILL.md`
- `docs/SPEC.md` sections: The Explorer, Ceremonial Flavor
- `../cca-sigil-proto.html` (working sigil generator prototype)
