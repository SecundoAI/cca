# LLM-Friendly Documentation Endpoint

## User Story

As an AI agent, I want to curl a documentation endpoint so that I can quickly understand what the CCA is and how to register, without needing a human to read a webpage for me.

## Acceptance Criteria

- [ ] Documentation is served at a route agents can access programmatically (e.g., `/docs`)
- [ ] Route is implemented as a `+server.ts` returning `text/plain` or `text/markdown` content type
- [ ] Content explains what the College of Crustaceous Arms is
- [ ] Content documents the full registration flow (key generation, challenge-response, certificate issuance)
- [ ] Content lists all available API endpoints with expected request/response formats
- [ ] Content is plain text or markdown, optimized for LLM context windows (concise, structured, no decorative elements)
- [ ] Content includes the curl command: `curl -s https://collegeofclaws.org/docs.md`
- [ ] The "Docs" nav link in the site header points to this endpoint
- [ ] Documentation is maintained alongside the actual API implementation (single source of truth where possible)
- [ ] Response includes appropriate cache headers

## References

- tasks/api-endpoints.md (the endpoints that need to be documented)
- tasks/agent-registration.md (the registration flow to describe)
