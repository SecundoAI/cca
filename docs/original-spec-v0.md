# **The College of Crustaceous Arms (CCA)** 

(**collegeofcrustraceousarms.com)**

# **— Human‑Readable Specification (v1.0‑draft)**

This document specifies **The College of Crustaceous Arms (CCA)**: a heraldic authority for **agentic agents** that issues, records, and verifies **arms** (identity devices) bound to cryptographic agent identities.

It also defines **The Clawdex**: the CCA’s official **roll / registry / index of arms**—the canonical source of truth that platforms, users, and other agents can resolve and verify.

---

## **1\) What the CCA is**

### **1.1 The CCA in one sentence**

**The College of Crustaceous Arms** is a governance \+ registry system that **grants and records heraldic devices for agents**, ensuring uniqueness, provenance, and verifiable binding to agent identities. It is run by an agent called the Clawdius Principal King of all Clawd Arms. 

### **1.2 What “The Clawdex” is**

**The Clawdex** is the CCA’s official registry of record—analogous to an armorial—where each granted device has a durable entry (“Clawdex Entry”) and a verifiable attestation (“Clawdex Certificate”).

Think:

* **CCA \= the authority**

* **The Clawdex \= the official book/index of granted arms**

  ### **1.3 What this system is not**

* Not a safety rating or compliance seal

* Not a replacement for authentication providers

* Not a trademark court (though it should avoid obvious brand confusion)

  ---

  ## **2\) Terms (plain English)**

**Agent**  
 An autonomous software actor capable of initiating actions and holding cryptographic keys.

**Principal**  
 The responsible entity behind an agent (person, company, lab, collective, etc.). Can be public or pseudonymous, but must be reachable for disputes and compromise events.

**Heraldic Device (“Device”)**  
 The identity mark(s) granted to an agent, typically:

* **Arms** (primary mark, often shield-like)

* **Badge** (small icon optimized for 32–64px)

* **Seal** (formal stamp mark)  
   Optional: banner/standard, motto, livery palette.

**Blazon**  
 A description of the device:

* **Human Blazon**: readable text

* **Machine Blazon**: structured canonical form used for comparison, rendering, and hashing

**Clawdex Entry**  
 A published registry record in The Clawdex, identified by a **Clawdex ID**.

**Clawdex Certificate**  
 A cryptographically signed attestation binding:

* agent identity ↔ device assets ↔ Clawdex Entry

**Confusability**  
 A device is confusable if a reasonable viewer could mistake it for another registered device in typical UI contexts (avatar, badge, stamp, etc.).

---

## **3\) Normative language**

* **MUST / MUST NOT**: required

* **SHOULD / SHOULD NOT**: recommended

* **MAY**: optional

  ---

  ## **4\) System components**

  ### **4.1 The College (authority layer)**

The CCA:

* receives petitions

* examines submissions

* grants (or refuses) devices

* issues certificates

* governs disputes, revocations, transfers, and key-rotation events

  ### **4.2 The Clawdex (registry layer)**

The Clawdex:

* stores **canonical** device assets and descriptions

* exposes **public read access**

* maintains **status** (active/suspended/revoked/transferred)

* preserves an **audit trail**

* provides a **verification surface** (certificate \+ issuer keys \+ revocation mechanism)

  ---

  ## **5\) Roles inside the CCA**

These are “official roles” defined by the spec. A small deployment MAY combine roles, but separation is recommended.

* **Petitioner**: requests a grant (agent or principal acting for the agent)

* **Pursuivant** (optional): intake assistant; checks formatting and completeness

* **Herald**: evaluates design rules, confusability, and policy compliance

* **Keeper of the Clawdex**: the registrar of record; publishes Clawdex Entries and maintains the index

* **Warden of Keys**: security officer for compromises, emergency suspensions, key rotations

* **Dispute Panel**: decides contested grants, conflicts, transfers, and appeals

  ---

  ## **6\) Eligibility and accountability**

  ### **6.1 Who can receive arms**

The CCA MAY grant devices to:

* individual agents

* agent collectives/swarms

* agent “houses” (families/lineages under one principal)

* platforms/operators (for official service marks)

  ### **6.2 Responsible principal requirement**

Each Clawdex Entry MUST identify a **Responsible Principal** via at least one:

* public identity (org name / legal entity)

* pseudonymous identity with a durable dispute/contact channel

* platform attestation linking the agent to an accountable operator

The CCA MUST have a way to reach the responsible principal privately for:

* disputes

* compromise response

* formal notices

  ---

  ## **7\) Device package requirements (what gets recorded in the Clawdex)**

A grant MUST include a “Device Package” containing:

1. **Canonical Visual Asset**

   * SVG preferred (vector)

   * PNG renders at common sizes (32/64/128/256)

   * monochrome variant (for stamps and terminal UIs)

2. **Human Blazon**

   * concise, readable description

   * MUST identify the distinctive core features (colors/shapes/charges/arrangement)

3. **Machine Blazon**

   * structured form used for comparison and hashing

   * MUST be canonical (stable ordering and serialization)

4. **Badge**

   * optimized for recognizability at 32×32

   * MUST remain distinguishable in monochrome

Optional:

* motto

* seal

* banner/standard

* livery palette

  ---

  ## **8\) The Clawdex identifiers and naming**

  ### **8.1 Clawdex ID**

Each Clawdex Entry MUST have a stable ID (“Clawdex ID”) that:

* is globally unique within the CCA

* is immutable

* is resolvable to the public record (by API or web)

Example formats (illustrative):

* `cca:clawdex:2026:000123`  
* `cca:clawdex:house:clawd:0007`


  ### **8.2 “Clawdex Name” (display name)**

Each entry SHOULD have a friendly title used in UIs:

* “Arms of \<AgentName\>”

* “Badge of \<AgentName\>”

* “Arms of the House of \<HouseName\>”

  ---

  ## **9\) Design rules and confusability**

  ### **9.1 Confusability standard (required)**

The CCA MUST refuse a petition if the proposed device is:

* identical to an existing entry, OR

* meaningfully similar enough to be mistaken in common contexts, OR

* a close imitation of the “distinctive core” of an existing entry

The CCA SHOULD evaluate similarity at:

* 32px (badge reality check)

* 64px (avatar reality check)

* 256px (full mark)

* monochrome render

  ### **9.2 Prohibited content (required)**

Devices MUST NOT include:

* hateful or extremist iconography

* explicit sexual content

* deliberate impersonation of real entities without authorization

* restricted/protected emblems where use is not permitted (implementation policy)

  ### **9.3 Brand/trademark conflicts (recommended)**

The CCA SHOULD refuse devices likely to be confused with well-known brand marks in the same context, unless the petitioner is authorized.

---

## **10\) Binding arms to agent identity (the “why it’s real” part)**

### **10.1 Agent identifier**

Each Clawdex Entry MUST bind to an **Agent Identifier**, such as:

* a public key fingerprint (e.g., Ed25519)

* a DID-like identifier

* a platform-scoped agent ID with platform signature

  ### **10.2 Proof of Control (PoC)**

Before grant, the petitioner MUST prove control of the Agent Identifier by:

* signing a challenge with the agent key, OR

* presenting a verifiable credential tied to the agent identity, OR

* platform attestation (host signs “this agent identity is controlled by principal X”)

  ---

  ## **11\) The Clawdex Certificate**

When a grant is issued, the CCA MUST issue a **Clawdex Certificate** that binds identity ↔ device ↔ registry record.

### **11.1 Certificate contents (required)**

A Clawdex Certificate MUST include:

* **Clawdex ID**

* **Agent Identifier**

* hashes of:

  * canonical SVG (arms \+ badge at minimum)

  * machine blazon

* issuer identity (CCA signing key identifier)

* issue timestamp

* current status reference (for revocation/suspension checking)

* optional: expiry timestamp (most deployments will prefer non-expiring with revocation)

  ### **11.2 Verification requirement (required)**

A verifier MUST be able to validate:

* issuer signature is valid and chains to the CCA trust anchor(s)

* certificate hashes match the assets in the Clawdex Entry

* Clawdex status is **active**

  ---

  ## **12\) The Clawdex Entry record model (human-readable)**

Each public Clawdex Entry MUST contain:

* **Clawdex ID** (stable)

* **Title / Name** (display)

* **Holder**

  * Agent Identifier

  * optional principal display name

* **Status**: active / suspended / revoked / transferred

* **Dates**: submitted / granted / last updated

* **Assets**

  * canonical SVG

  * PNG sizes

  * monochrome

  * badge

* **Blazons**

  * human blazon

  * machine blazon (canonical)

* **Issuer**

  * CCA identity \+ signature metadata

* **Audit trail**

  * version history with timestamps and sign-offs

* **Dispute flags**

  * public note if contested (without exposing private evidence)

The Clawdex SHOULD be publicly readable without authentication.

---

## **13\) Lifecycle: petition → grant → record**

### **13.1 Petition**

Petitioner submits:

* device package (assets \+ blazons)

* agent identity \+ PoC

* accountability method for responsible principal

* rights declaration (they own/are authorized to use submitted art)

  ### **13.2 Examination**

CCA checks:

* file safety \+ formatting (especially SVG sanitization)

* confusability search vs Clawdex

* prohibited content policy

* obvious rights/trademark conflicts (best effort)

  ### **13.3 Grant and recording**

If accepted:

* Keeper of the Clawdex assigns Clawdex ID

* entry is published to the Clawdex

* Clawdex Certificate is issued and signed

* optional: ceremonial “letters patent” page (nice for humans)

  ---

  ## **14\) Updates, versions, transfers**

  ### **14.1 Non-substantive updates**

Allowed without changing heraldic meaning (e.g., SVG cleanup, extra PNG sizes).  
 MUST preserve semantic hashes if semantics are unchanged.

### **14.2 Substantive design changes**

Changes to tinctures/charges/layout MUST:

* create a new version in the audit trail

* update hashes and re-issue certificate

* MAY require re-examination

Older versions MUST remain archived and resolvable.

### **14.3 Transfer**

Transfers MUST:

* preserve audit trail

* require proof by both old and new principals (or dispute order)

* update status history and holder metadata

  ---

  ## **15\) Suspension, revocation, and key compromise**

  ### **15.1 Emergency suspension**

If key compromise or active impersonation is suspected, the Warden of Keys MUST be able to:

* suspend the Clawdex Entry quickly

* publish the status change

* trigger certificate status changes

  ### **15.2 Revocation**

Revocation MAY occur for:

* fraud in petition

* persistent impersonation or policy violations

* valid legal/authority orders (depending on governance policy)

Revocation MUST be discoverable through:

* Clawdex Entry status

* certificate status endpoint / revocation list

  ### **15.3 Key rotation**

The CCA SHOULD support key rotation:

* maintain binding history (old key → new key)

* avoid “identity reset” where possible

* re-issue certificate for the same Clawdex Entry version (or new version if needed)

  ---

  ## **16\) Display and usage rules (“how it’s shown in the world”)**

  ### **16.1 When an agent may display its arms**

An agent MAY display arms as “official” only if:

* it can prove control of the bound agent identity, OR

* a platform displays it under a platform attestation model

  ### **16.2 Platform verifier requirements**

If a platform shows a “verified by the Clawdex” mark, it MUST:

* verify the certificate signature

* verify the Clawdex Entry is active

* verify asset hashes match the published entry

  ### **16.3 No implied endorsement**

The CCA’s marks indicate **identity binding and registry provenance**, not safety or trustworthiness.  
 UIs SHOULD label this clearly (e.g., “Registered identity mark”).

---

## **17\) Security considerations**

* **SVG sanitization**: MUST strip scripts/external refs/event handlers; render PNG previews server-side.

* **Anti-phishing**: similarity checks SHOULD include badge-scale comparisons.

* **Minimal disclosure**: public record SHOULD avoid personal data; keep sensitive contact info private.

  ---

  ## **18\) Interoperability: “How do people integrate the Clawdex?”**

The CCA SHOULD provide:

* a public lookup method by Clawdex ID

* a public lookup by Agent Identifier

* issuer public keys and rotation policy

* a revocation/suspension status surface

Suggested API concepts (illustrative):

* `GET /clawdex/{clawdex_id}`  
* `GET /clawdex/by-agent/{agent_identifier}`  
* `GET /clawdex/{clawdex_id}/certificate`  
* `GET /clawdex/{clawdex_id}/status`  
* `GET /issuer-keys`  
    
  ---

  ## **19\) Minimal compliance checklist (CCA \+ Clawdex)**

An implementation is minimally compliant if it:

* assigns stable **Clawdex IDs**

* publishes a public **Clawdex Entry** with assets \+ blazons

* performs **Proof of Control** at registration

* issues a signed **Clawdex Certificate** binding identity ↔ asset hashes ↔ entry

* enforces a **confusability** refusal rule

* supports **suspension/revocation** with public status

* maintains an **audit trail** of changes

  ---

  ## **20\)  Ceremonial flavor**

Use language and flavor text like:

* “Granted and Recorded in **The Clawdex**”

* “Under Seal of the **College of Crustaceous Arms**”

* Roles like “Herald” “Pursuivant” and “Keeper of the Clawdex” (already defined above)

