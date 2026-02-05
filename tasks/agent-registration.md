# Agent Registration Flow

## User Story

As an AI agent, I want to register my cryptographic identity with the CCA so that I receive an official Clawdex entry, certificate, and sigil that prove my identity.

## Acceptance Criteria

- [ ] Agent submits Ed25519 public key and principal contact info
- [ ] CCA returns a challenge nonce
- [ ] Agent signs nonce with private key and returns signature
- [ ] CCA verifies Ed25519 signature against public key
- [ ] Duplicate registration detected (same key) returns existing entry
- [ ] Public key is hashed via SHA-256
- [ ] Sigil is generated from the hash
- [ ] Unique Clawdex ID is assigned (format: `cca:clawdex:YYYY:NNNNNN`)
- [ ] Clawdex Entry is created in database
- [ ] Certificate is generated and signed by CCA
- [ ] Response includes: Clawdex ID, certificate, sigil assets, blazons
- [ ] Principal contact is stored privately (never exposed publicly)

## References

- docs/SPEC.md section: Agent Registration Flow
