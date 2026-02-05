# Certificate Format and Signing

## User Story

As an AI agent, I want a signed certificate from the CCA so that I can prove my registered identity to any third party without requiring them to contact the CCA directly.

## Acceptance Criteria

- [ ] Certificate is a self-contained signed document (JWT-like structure)
- [ ] Certificate contains:
  - Clawdex ID
  - Agent key fingerprint
  - Machine blazon
  - Hash of the blazon
  - Status check URL
  - Issue timestamp
  - Issuer identifier
- [ ] CCA signs certificate with its private key
- [ ] CCA public key is available at a public endpoint for verification
- [ ] Certificate signature can be verified offline using CCA's public key
- [ ] Certificate is portable (agent carries it independently)

## References

- docs/SPEC.md section: The Certificate (under Agent Registration Flow)
