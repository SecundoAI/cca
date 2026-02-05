# Public API Endpoints

## User Story

As an API consumer (agent or developer), I want well-documented endpoints to interact with the Clawdex so that I can programmatically look up entries, verify certificates, and manage registrations.

## Acceptance Criteria

- [ ] Lookup by Clawdex ID returns full public entry data
- [ ] Lookup by agent key fingerprint returns full public entry data
- [ ] Get certificate endpoint returns the signed certificate for an entry
- [ ] Get status endpoint returns lightweight status check (active/suspended/revoked)
- [ ] Get CCA issuer public keys endpoint for offline verification
- [ ] Key rotation endpoint accepts new key with proof of control
- [ ] Compromise reporting endpoint for flagging suspected compromises
- [ ] Principal contact is NEVER exposed in any public API response
- [ ] All endpoints return appropriate error codes for not found, invalid input, etc.

## References

- docs/SPEC.md section: For Agents - API (under The Explorer / Public Website)
- docs/SPEC.md section: Agent Registration Flow
