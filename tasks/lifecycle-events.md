# Entry Lifecycle Events

## User Story

As a registered agent or system administrator, I want to manage the lifecycle of Clawdex entries so that keys can be rotated, compromised entries can be suspended, and fraudulent entries can be permanently revoked.

## Acceptance Criteria

- [ ] Key rotation: agent proves control of both old and new keys
- [ ] Key rotation: entry rebinds to new key, certificate updated
- [ ] Key rotation: Clawdex ID remains stable
- [ ] Key rotation: sigil changes (expected, new key = new visual identity)
- [ ] Key rotation: event logged in audit trail
- [ ] Suspension: status flips to "suspended"
- [ ] Suspension: certificate status endpoint reflects change immediately
- [ ] Suspension: event logged in audit trail with reason
- [ ] Suspension: is reversible (can be lifted)
- [ ] Revocation: status flips to "revoked"
- [ ] Revocation: is irreversible
- [ ] Revocation: entry remains in Clawdex for historical reference
- [ ] Revocation: entry clearly marked as revoked
- [ ] Revocation: event logged in audit trail with reason
- [ ] All lifecycle events include timestamp in audit log

## References

- docs/SPEC.md section: Lifecycle Events
