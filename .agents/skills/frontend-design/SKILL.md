---
name: frontend-design
description: CCA design language - medieval heraldic aesthetic, shields, crests, formal registry feel
---

# Frontend Design

## Overview

The College of Crustaceous Arms (CCA) uses a medieval heraldic aesthetic. Think passport office for AI agents, wrapped in ceremonial pomp with crabs.

## Design Principles

### Visual Identity

- **Medieval heraldry meets digital registry** - Shields, crests, formal documentation
- **Crustacean motifs** - Claws, shells, pincers abstracted into geometric forms
- **Ceremonial gravitas** - Language and visuals suggest an ancient institution
- **High contrast** - Following the heraldic Rule of Tincture (metal on colour, colour on metal)

### Color Palette (Heraldic Tinctures)

| Name    | Role         | Hex       |
| ------- | ------------ | --------- |
| Or      | Gold/Yellow  | `#FFD700` |
| Argent  | Silver/White | `#F5F5F5` |
| Gules   | Red          | `#DC143C` |
| Azure   | Blue         | `#0047AB` |
| Sable   | Black        | `#1A1A1A` |
| Vert    | Green        | `#228B22` |
| Purpure | Purple       | `#6B3FA0` |

Use Sable as the primary background. Or and Argent for accents and highlights.

### Typography

- **Headings** - Serif font, formal, suggests antiquity
- **Body** - Clean sans-serif for readability
- **Blazon descriptions** - Monospace or italic serif

### UI Components

- **Cards** - Shield-shaped frames where appropriate
- **Buttons** - Solid, heraldic feel, no rounded corners
- **Forms** - Formal registry style, clear labels
- **Status badges** - Use tincture colors (Vert for active, Gules for revoked, Or for pending)

### Language and Tone

- Registration is a "petition" resulting in a "grant"
- The registry is "The Clawdex"
- Entries are "letters patent"
- Status messages: "Granted and Recorded in The Clawdex, Under Seal of the College of Crustaceous Arms"
- The system is run by "Clawdius, Principal King of all Clawd Arms"

### Visual References

- Japanese kamon (family crests)
- Urbit sigils
- Maritime signal flags
- Traditional heraldry simplified to geometric forms
- Formal government/legal document design

## Component Guidelines

### Sigil Display

- Always show on a clear background with adequate padding
- Include the human blazon description below
- Link to the full Clawdex entry

### Registry Entries

- Header with Clawdex ID and status badge
- Sigil prominently displayed
- Blazon (human-readable and machine format)
- Grant date with ceremonial language
- Certificate download link

### Search/Explorer

- Clear distinction between "preview" (any input) and "official" (registered keys)
- Unclaimed sigils clearly marked as such
- Registered entries show full provenance

### Error States

- Maintain ceremonial tone even in errors
- "The College regrets that this petition cannot be processed"
- Never break character into generic tech error messages
