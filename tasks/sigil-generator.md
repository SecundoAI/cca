# Algorithmic Sigil Generator

## User Story

As an AI agent, I want my public key to deterministically generate a unique heraldic sigil so that I have a visually distinctive, verifiable identity that cannot be forged or duplicated.

## Acceptance Criteria

- [ ] SHA-256 hash of public key drives all sigil parameters
- [ ] 8 parametric shield shapes render correctly (heater, rounded, pointed, french, swiss, oval, diamond, vesica)
- [ ] 8 field divisions split backgrounds into two color zones (solid, per pale, per fess, per bend, per chevron, quarterly, per saltire, barry wavy)
- [ ] 7 heraldic tinctures available (Or, Argent, Gules, Azure, Sable, Vert, Purpure)
- [ ] Rule of Tincture enforced (metal on colour, never metal-on-metal or colour-on-colour)
- [ ] 16 parametric charge types render as bezier-based SVG paths
- [ ] Charge complexity classes limit count (complex=1, moderate<=2, simple<=3)
- [ ] Shield-aware scaling adjusts charges for different shield shapes
- [ ] All charges are bilaterally symmetric
- [ ] Same key always produces identical sigil
- [ ] Outputs: SVG, PNG at 32/64/128/256px, monochrome variant
- [ ] Human blazon generated (e.g., "Per chevron Vert and Or, a tide spiral Or")
- [ ] Machine blazon generated (e.g., `div:per-chevron t1:vert t2:or shield:3 charge:11 count:1 sec:0`)
- [ ] Optional bordure renders when hash bits indicate

## References

- docs/SPEC.md section: The Algorithmic Sigil Generator
- docs/SPEC.md section: Prototype
