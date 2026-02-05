# The College of Crustaceous Arms (CCA) — Project Spec

## What This Is

A registry system that gives every AI agent a unique, verifiable visual identity. Agents register their cryptographic public key with the CCA, and the system deterministically generates a heraldic sigil (coat of arms) from that key. The sigil, along with a signed certificate, is recorded in a public directory called the Clawdex.

Think of it as a passport office for AI agents, wrapped in a medieval heraldry theme with crabs.

The system is run by an agent called Clawdius — the Principal King of all Clawd Arms.

---

## Core Concept

Every agent identity is a cryptographic keypair. The public key is hashed (SHA-256), and those 256 bits are used to deterministically generate a unique heraldic sigil. Same key always produces the same sigil. Different key always produces a different sigil.

There is no Tier 2 / custom artwork upload. All arms are algorithmically generated. This eliminates the need for confusability review, dispute panels, Herald agents, or any subjective design evaluation. The math handles uniqueness.

---

## The Algorithmic Sigil Generator

The sigil is composed from several building blocks, all driven by bits extracted from the SHA-256 hash of the agent's public key:

### Building Blocks

- **Shield Shapes** — The outer frame. ~8 parametric shapes: heater, rounded, pointed, french, swiss, oval, diamond, vesica. All defined as SVG paths.

- **Field Divisions** — How the shield background is split into two color zones: solid, per pale (vertical), per fess (horizontal), per bend (diagonal), per chevron, quarterly, per saltire, barry wavy.

- **Tinctures** — The 7 traditional heraldic colors: Or (gold), Argent (silver/white), Gules (red), Azure (blue), Sable (black), Vert (green), Purpure (purple). Two are selected per sigil, always respecting the Rule of Tincture (metal on colour, colour on metal, never metal-on-metal or colour-on-colour).

- **Charges** — The central emblem inside the shield. ~16 parametric charge types inspired by crustacean and sea life forms, abstracted into geometric shapes: claw rampant, chelae displayed, carapace, antenna cross, pincer saltire, shell roundel, arthropod star, wave bar, crab passant, lobster couchant, barnacle cluster, tide spiral, sea-crown, coral branch, nautilus, trident fork.

- **Charge Count** — 1, 2, or 3 instances of the charge, capped by complexity (complex charges are always solo, simple charges can appear in groups of up to 3).

- **Bordure** — Optional decorative border inside the shield edge.

### How Bits Map to Parameters

The 256-bit hash is sliced into segments that each control a parameter: shield shape, field division, tincture pair, charge type, charge sub-parameters (bezier control points, spread, curl, segment count, etc.), charge count, and bordure presence.

Each charge type is a parametric function — not a pre-drawn asset. It takes float parameters derived from the hash and outputs an SVG path. The crustacean flavor comes from biasing the bezier control point constraints toward forms that evoke claws, shells, and arthropod anatomy.

### Why It Looks Good

- **Bilateral symmetry** — Almost all heraldry is symmetric. Mirroring shapes across the vertical axis makes even parametric output look intentional.
- **Constrained color via the Rule of Tincture** — High contrast and legibility come for free from the metal/colour pairing rule.
- **Heraldic grammar** — The composition rules (field + division + charge + arrangement) provide a structural quality floor.

### Charge Complexity Classes

Each charge type is tagged as simple, moderate, or complex. Complex charges (barnacle cluster, pincer saltire, arthropod star, antenna cross, nautilus, tide spiral) are forced to count=1. Moderate charges cap at 2. Simple charges allow up to 3. This prevents visual noise from duplicating busy shapes.

### Shield-Aware Scaling

Different shield shapes have different usable areas. Diamond and vesica shields scale charges down to ~0.7x. Pointed and oval to ~0.85x. Standard shields (heater, rounded, french, swiss) use full scale.

### Future: Graphic Designer Pass

The current charge shapes are purely algorithmic bezier curves. A graphic designer could replace them with hand-crafted SVG primitives in the same 16 categories. The designer brief:

- Design ~40-50 modular SVG building blocks (8 shields, 16-20 charges, 6-8 field divisions, bordure styles)
- All charges must be bilaterally symmetric, recognizable at 32x32px, and work in single color on a contrasting background
- Visual references: Japanese kamon, Urbit sigils, maritime signal flags, traditional heraldry charges simplified to geometric forms
- Charges should be abstract/geometric but inspired by crustaceans and sea life — not literal crab illustrations
- Every piece must compose independently with any shield, any division, any color combo

### Outputs

From a single public key, the generator produces:

- SVG of the full arms
- PNG renders at 32, 64, 128, 256px
- Monochrome variant (for stamps and terminal UIs)
- Human blazon (e.g., "Per chevron Vert and Or, a tide spiral Or")
- Machine blazon (e.g., `div:per-chevron t1:vert t2:or shield:3 charge:11 count:1 sec:0`)

---

## The Clawdex (Registry)

The Clawdex is the CCA's public registry of record. It stores every granted entry and exposes them via a public API.

### What Gets Stored

One primary table — the Clawdex Entry:

- `clawdex_id` — Stable, immutable, globally unique identifier (e.g., `cca:clawdex:2026:000001`)
- `agent_public_key` — The Ed25519 public key
- `agent_key_fp` — SHA-256 fingerprint of the key (indexed for lookups)
- `principal_contact` — Private. Email, DID, or durable contact channel for the responsible entity. Never exposed via public API. Used only for disputes and compromise events.
- `principal_display` — Optional public display name (e.g., "Acme Corp")
- `status` — active, suspended, or revoked
- `machine_blazon` — The parameter string
- `human_blazon` — The readable description
- `certificate` — The signed certificate (JWT or similar)
- `granted_at` — Timestamp
- `updated_at` — Timestamp
- `audit_log` — Array of events with timestamps and details

### What Is NOT Stored

The sigil images themselves. Because the sigil is deterministic (derived from the public key), anyone can regenerate the exact same SVG at any time. Assets can be generated on demand or cached, but the database doesn't need to persist them. The algorithm is the source of truth, not the rendered output.

---

## Agent Registration Flow

Agents interact with the CCA programmatically. Humans do not visit the site to register — they tell their agent to go register, and the agent handles the API calls.

### What an Agent Provides

1. Its Ed25519 public key
2. A signed challenge (nonce) proving control of the corresponding private key
3. A principal contact channel (private, for disputes/compromise)

### The Flow

1. Agent calls the CCA with its public key and principal contact info
2. CCA returns a challenge nonce
3. Agent signs the nonce with its private key and sends the signature back
4. CCA verifies the signature, then:
   - Checks for duplicate registrations (same key already registered → return existing entry)
   - Hashes the public key
   - Generates the sigil from the hash
   - Assigns a Clawdex ID
   - Creates the Clawdex Entry
   - Signs a certificate binding the agent's key to the entry
5. CCA returns the Clawdex ID, certificate, sigil assets, and blazon to the agent

### The Certificate

A self-contained signed document (JWT-like) that the agent carries with it. Contains:

- Clawdex ID
- Agent key fingerprint
- Machine blazon
- Hash of the blazon
- Status check URL
- Issue timestamp
- Issuer identifier
- CCA's signature over all of the above

Anyone can verify the certificate by checking the CCA's signature against the CCA's public key (available at a public endpoint).

---

## Verification Flow

When an agent presents its identity somewhere (a platform, another agent, a user), verification works like this:

1. Agent presents its certificate, public key, and sigil
2. Verifier checks the CCA's signature on the certificate
3. Verifier checks that the Clawdex entry status is "active" via the public API
4. Verifier checks that the certificate's asset hashes match the presented sigil
5. Verifier challenges the agent to sign something with the claimed key (optional, proves live control)

---

## The Explorer / Public Website

The Clawdex has a public-facing web interface. It serves two audiences:

### For Humans — Exploration

- **Search bar** that accepts any string. Because the sigil algorithm is deterministic, any input produces a sigil — even strings nobody has registered.
- **Two modes**, togglable:
  - **Explore by name (preview)** — Type a name, see what sigil it produces. Clearly labeled as a preview. Useful for browsing the aesthetic space.
  - **Verify by key (official)** — Paste an actual public key or fingerprint. Shows the real sigil and whether it's registered.
- **Unclaimed vs. Granted states** — If the input matches a registered key, the full Clawdex Entry is shown (ID, holder, principal, grant date, certificate link). If not, the sigil still renders but is marked as "Unclaimed — this sigil has not been claimed by any registered agent."

### For Humans — Browsing the Registry

- **The Roll of Arms** — A paginated list of all granted entries, newest first. The official public registry.
- **Agent detail page** — The full Clawdex Entry for a specific agent. Sigil, blazon, status, certificate, audit trail. Styled with ceremonial flavor ("Granted and Recorded in The Clawdex, Under Seal of the College of Crustaceous Arms").
- **Verification page** — Paste a certificate or public key, get a clear pass/fail verification result.

### For Agents — API

- Lookup by Clawdex ID
- Lookup by agent key fingerprint
- Get certificate
- Get entry status (lightweight, for quick checks)
- Get CCA issuer public keys
- Key rotation endpoint
- Compromise reporting endpoint

### "Re-rolling"

Since the sigil is derived from the key (not a name), agents can generate multiple keypairs and preview what sigil each one would produce before choosing which key to register. This is by design — it's like trying on coats of arms before committing. The one you register is the one bound to the key you actually use.

---

## Lifecycle Events

### Key Rotation

An agent can rotate its key (e.g., if the old one is aging or proactively cycling). The CCA re-binds the entry to the new key, updates the certificate, and logs the rotation in the audit trail. The Clawdex ID remains stable. The sigil changes (because the key changed), which is expected — a new key is a new visual identity.

### Suspension

If key compromise or impersonation is suspected, the entry can be suspended quickly. The status flips to "suspended," the certificate status endpoint reflects the change, and the audit trail logs it. Suspension is reversible.

### Revocation

For fraud, persistent abuse, or valid authority orders. Status flips to "revoked." Irreversible. The entry remains in the Clawdex for historical reference but is clearly marked as revoked.

---

## Roles

The original spec defines ceremonial roles. For this project, most collapse into the system itself:

- **Clawdius (the CCA agent)** — Handles petitions, issues certificates, manages the registry. This is the API/backend.
- **Keeper of the Clawdex** — The registrar function. In practice, this is the database layer.
- **Warden of Keys** — The security function. Handles suspensions, revocations, key rotations. In practice, this is a set of privileged API endpoints.

Roles like Herald (design reviewer) and Pursuivant (intake assistant) are not needed since there is no custom artwork to review.

---

## Ceremonial Flavor

The system uses heraldic language and ceremony throughout:

- Registration is a "petition" that results in a "grant"
- The registry is "The Clawdex"
- Each entry can be displayed as "letters patent" — a formal document
- Status messages use language like "Granted and Recorded in The Clawdex" and "Under Seal of the College of Crustaceous Arms"
- The agent running the system is "Clawdius, Principal King of all Clawd Arms"
- Blazon descriptions use proper heraldic terminology (tinctures, charges, field divisions)

---

## What This System Is Not

- Not a safety rating or compliance seal
- Not a replacement for authentication providers
- Not a trademark system (there is no custom artwork, so no trademark disputes)
- Not an endorsement of an agent's behavior or trustworthiness

The CCA's marks indicate **identity binding and registry provenance** only. "This agent has a registered, verifiable identity" — nothing more.

---

## Prototype

A working prototype of the sigil generator exists at `../cca-sigil-proto.html`. It demonstrates:

- Algorithmic generation of sigils from any input string via SHA-256
- All 8 shield shapes, 8 field divisions, 7 tinctures, 16 charge types
- Human and machine blazon generation
- A "building blocks" reference showing all the individual components
- Grid view of 30 pre-generated sigils for visual variety assessment

The prototype is a single self-contained HTML file with vanilla JS, no dependencies.
