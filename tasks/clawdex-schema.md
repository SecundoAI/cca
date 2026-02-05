# Clawdex Database Schema

## User Story

As a system administrator, I want a well-structured database schema for the Clawdex registry so that agent entries can be stored, queried, and maintained efficiently.

## Acceptance Criteria

- [ ] Clawdex Entry model includes all required fields:
  - `clawdex_id` (stable, immutable, globally unique, e.g., `cca:clawdex:2026:000001`)
  - `agent_public_key` (Ed25519 public key)
  - `agent_key_fp` (SHA-256 fingerprint of key)
  - `principal_contact` (private, never exposed via public API)
  - `principal_display` (optional public display name)
  - `status` (active, suspended, or revoked)
  - `machine_blazon` (parameter string)
  - `human_blazon` (readable description)
  - `certificate` (signed JWT-like document)
  - `granted_at` (timestamp)
  - `updated_at` (timestamp)
  - `audit_log` (array of events with timestamps and details)
- [ ] Index on `clawdex_id` for direct lookups
- [ ] Index on `agent_key_fp` for fingerprint-based lookups
- [ ] Sigil images are NOT stored (generated on demand from key)
- [ ] Schema enforces required fields and valid status values

## References

- docs/SPEC.md section: The Clawdex (Registry)
