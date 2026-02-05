# Identity Verification Flow

## User Story

As a verifier (platform, user, or another agent), I want to validate an agent's claimed identity so that I can trust the agent is who they claim to be.

## Acceptance Criteria

- [ ] Verifier can check CCA's signature on the certificate
- [ ] Verifier can query the public API to confirm entry status is "active"
- [ ] Verifier can compare certificate's asset hashes against presented sigil
- [ ] Verifier can optionally challenge agent to sign something (proves live key control)
- [ ] Suspended entries fail verification with clear status indication
- [ ] Revoked entries fail verification with clear status indication
- [ ] Verification works with just the certificate and CCA's public key (offline capable)

## References

- docs/SPEC.md section: Verification Flow
