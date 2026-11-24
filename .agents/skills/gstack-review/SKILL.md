---
name: gstack-review
description: Apply Garry Tan's Gstack 15-frame quality gate + 5-Tigers/Paper-Tigers/Elephants pre-mortem to every research proposal, product PRD, or upgrade design. Single source of truth for research quality scoring across the bd-team workspace.
disable-model-invocation: true
applies_to:
  - daily-research (Phase 3 quality gate)
  - product PRD packages (design scoring)
  - upgrade proposals (this workspace + product monorepos)
  - Substack pillar outlines (before publish)
---

# Gstack review skill

This is the single source of truth for research quality scoring across bd-team. It is imported by `/daily-research` (Phase 3 proposal review) and referenced from every product PRD design + upgrade proposal + Substack pillar outline.

If a scoring rule is here, it overrides anything older or inconsistent elsewhere.

---

## 1. The 15 frames (Gstack universal playbook per Garry Tan / Capital Flows × James Rosenthal · PURR canonical)

Score every proposal/design/PRD on these 15 frames. Each frame is 0/1/2/3:

| Frame | Name | 3/3 requirement |
|---|---|---|
| **F1** | Cash flow > narrative | Direct path to revenue (weighted EV) with named customer segment |
| **F2** | Convergence | ≥4 concurrent trends align in same window (market signals, competitor moves, protocol upgrades) |
| **F3** | Asymmetric "only X" | Only-1-of-1 composition; no incumbent can replicate within 12-18 months |
| **F4** | Leader in growing space | ≥3 external adopters / cohort members / partners publicly confirmed |
| **F5** | Anti-establishment authenticity | Not a corporate-consensus product; edge/community-authenticity signal |
| **F6** | Reflexive loop | Product usage generates data/effects that improve product for next user |
| **F7** | Burden of proof inverted | Onus is on doubter to falsify, not on builder to prove |
| **F8** | Tail optionality | ≥3 named future paths beyond primary play (M&A, adjacency, pivot) |
| **F9** | Structural forcing | Regulatory / market-force / demographic tailwind that compels adoption |
| **F10** | Convenience moat | 10x lower friction than incumbent alternative for user's primary job |
| **F11** | Composability | Product composes with ≥3 external primitives (protocols, chains, SDKs) |
| **F12** | Contrarian-defensible | Non-obvious to consensus; hard to replicate once obvious |
| **F13** | Low-float | Small circulating supply relative to demand potential (N/A for non-token products) |
| **F14** | Rebalancing | ≥3 distribution channels active with growing weight over time |
| **F15** | Anti-establishment OSS | Open source / MIT / community-native vs closed corporate |

## 2. Scoring rules

- **3/3** = frame maxed (all criteria met + measurable evidence)
- **2/3** = frame partially met (some evidence + growing)
- **1/3** = frame identified but not delivered (aspiration only)
- **0/3** = frame absent (no evidence)
- **N/A** = frame doesn't apply (F13 for non-token products; F5 for pure-B2B products)

**Aggregate scoring**:
- Workspace top-tier ship-ready: **≥44/45** (or ≥42/42 if F13 N/A + F5 N/A)
- Workspace 2nd-tier ship-ready: **40-43/45** (or 38-41/42)
- Workspace 3rd-tier ship-ready: **36-39/45**
- Below 36/45: propose descoping or re-design before ship

## 3. When to apply Gstack review

- **Every daily-research Phase 3 proposal** — score the day's 3 KILLER new signals on frames F2 + F3 + F7 (are they actually convergent + only-X + burden-of-proof-inverted?)
- **Every product PRD package** — full 15-frame scoring; require ≥40/45 aggregate before greenlighting the sprint
- **Every workspace upgrade proposal** — score current + post-upgrade delta; must lift by ≥5 points to justify sprint
- **Every Substack pillar outline** — score before publish; if pillars don't sum to ≥5/5 F2 convergence, re-outline

## 4. Pre-mortem — 5 Tigers + 5 Paper Tigers + 5 Elephants

After Gstack scoring, run the 3-part pre-mortem for every ship-it proposal:

### 5 Tigers (real risks weighted probability × impact = 0-15)

For each Tiger:
- **T1-T5**: Name a specific failure mode
- Assign probability (0-100%) × impact (LOW=1 / MEDIUM=2 / HIGH=3)
- Weighted score = probability × impact

**Aggregate weighted risk** across 5 Tigers:
- ≤3/15 = healthy ship-it zone
- 3-6/15 = ship-it with named mitigations
- >6/15 = descope OR add explicit user go/no-go gate

### 5 Paper Tigers (concerns that look scary but don't matter)

Name 5 concerns that will get raised in review — and dismiss each with reasoning. Prevents post-ship second-guessing.

### 5 Elephants (unspoken risks / systemic worries)

Name 5 elephants-in-the-room: Pham SPOF, calendar overflow, brand reputation risk, incumbent counter-move, regulatory shift. Each elephant gets an explicit mitigation.

## 5. Frame-scoring rubric with examples

**F1 Cash flow > narrative**:
- 3/3: "Weighted EV $18-28K Q3 with 3 named customer segments" (n-payment 100-users plan Jun 22)
- 2/3: "Substack ad revenue $2K weighted 50% + Vietnamese community warmth" (research topic proposal)
- 1/3: "Distribution channel unlocked, revenue Day-90+" (bd-team workspace upgrade Day-0)

**F2 Convergence**:
- 3/3: "Wed Jul 8 workspace triple-cross-product day: XRPL v3.2.0 55% + Stellar Protocol 27 vote + Flare STP.13 Day-3" (today's XRPL v4.7 patch = F2 5/5)
- 2/3: "2 signals aligned in same 30-day window"
- 1/3: "1 signal identified"

**F3 Asymmetric only-X**:
- 3/3: "First agentic-payment SDK where PMW-signed XRPL transactions autonomously pay XRPL x402 endpoints via t54.ai facilitator through Flare consensus — no other stack ships this composition"
- 2/3: "Composition is rare (Pham + 2 others)"
- 1/3: "Composition exists in fragments, not integrated"

**F10 Convenience moat**:
- 3/3: "One `<script>` tag + `<meta name=x402-facilitator>` = paid MCP live in 5 min (HyperMove Sprint 1)"
- 2/3: "5-step wizard, ~15 min setup"
- 1/3: "Custom integration required, ~2h setup"

## 6. Integration with `/daily-research`

The `/daily-research` skill's Phase 3 (propose signals) MUST:

1. Score the day's 3 KILLER new signals on **F2 convergence** (are they aligning with 3+ prior signals?)
2. Score on **F3 asymmetric only-X** (are they specific enough to be quotable, not generic market updates?)
3. Score on **F7 burden-of-proof-inverted** (does the signal cluster shift narrative onto the doubter?)
4. Print `F2 = <N>/5 effective unlocks` in the proposal

If F2 <3/5, the signals are too weak — re-scope before shipping. This is a hard quality gate.

## 7. Integration with product PRDs

Every product PRD package (like OpenX PRD-K, n-payment v0.27, HyperMove Sprint 1) MUST include:

- 15-frame Gstack scoring file (usually `06-gstack-scoring.md` or similar)
- Aggregate score with explicit frame-by-frame reasoning
- Pre-mortem file (usually `07-pre-mortem.md`) with 5 Tigers + 5 Paper Tigers + 5 Elephants
- Path-to-45/45 statement (which frames need to climb and by when)

## 8. Never fake a score

The scoring is Pham's internal calibration. Faking a 3/3 on a frame that's actually 1/3 destroys the calibration signal. When in doubt, score LOWER. A workspace 2nd-tier product (40-43/45) is honest and shippable; a fake workspace top-tier score (44+/45) creates confidence that doesn't map to reality.

## 9. Frame-by-frame update cadence

- Frames F1 + F4 + F14 = update after every session (revenue + cohort + channels shift)
- Frames F2 + F9 = update weekly (market signals + regulatory)
- Frames F3 + F7 + F10 + F12 = update on major product releases
- Frames F5 + F6 + F8 + F11 + F15 = mostly stable; update on structural changes

## Authority

Centralised 2026-07-08 as part of bd-team workspace v0.1 upgrade. Supersedes ad-hoc Gstack scoring language previously scattered across session files. Every future session's Gstack scoring imports this file rather than re-defining frames.

## Cross-references

- Foundational session: [`research/cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../../../research/cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/) — brain-skill ingest of the Capital Flows × James Rosenthal × PURR 45KB transcript that extracted the 15 universal frames
- Applied examples: workspace top-tier ship-ready sessions Venice v0.27 (44/45), HyperMove v2.0 platform layer (44/45), OpenX PRD-U OAP v2 (44/45), OpenX-S PRD-M1/M2 MGUSD (44/45), Jul 3 GTM Funnel v1.0 (44/45)
