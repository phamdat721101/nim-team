# 07 — Pre-mortem — `paid-mcp.phamnim.dev` Multi-Marketplace Federator

> Stress test the locked primary play against 5 Tigers (real risks) + 5 Paper Tigers (overblown concerns) + 5 Elephants (unspoken worries that the team must address explicitly).

## 5 Tigers (real risks)

### T1 — Coinbase / Circle ships their own federator first

**Likelihood**: Medium. Coinbase Agentic Checkout default-on (Jun 24) shows they have the focus and pipeline.

**Impact**: Medium. They could absorb 50% of the cross-listing demand-side mindshare.

**Mitigation**:
- **Ship in 4 weeks** (W1-W4 Jul 1-28). Coinbase's release cadence is quarterly; we win the timing race.
- **OSS MIT license** — competitors can't kill it; they'd have to fork (which makes us the canonical implementation).
- **Reciprocal listing always** — every tool published via `publishTo()` lands in `paid-mcp.phamnim.dev`'s own catalog, building the federator's directory regardless of competitor moves.
- **Anti-incumbent positioning** — the Vietnamese DevRel + sqrDAO + APAC community channels are channels Coinbase doesn't compete in.

### T2 — AP2 reference implementation breaks mid-sprint

**Likelihood**: Low. AP2 v0.2.0 is the latest stable; v0.3.0 hasn't been announced.

**Impact**: High. Without real AP2 signatures (G1), the federator's attestation-bundling story collapses.

**Mitigation**:
- **Pin AP2 v0.2.0 spec exactly** per v028 RX-6.
- **Ship G1 as additive sub-package**, not in the main barrel — if AP2 v0.3.0 lands during W1-W2, we can defer the upgrade to v0.30.1 without blocking the federator launch.
- **Fall back to ERC-8004 only** if AP2 ecosystem stalls — ERC-8004 (39 000 registrations Jan-Apr 2026) is more mature.

### T3 — Pham calendar overflow across Q3

**Likelihood**: High. Concurrent commitments:
- OpenX PRD-K Jul 13-24 (~60h)
- bd-team Studio agent-OS upgrade Jun 16-Jul 15 (~39h)
- GOAT bootcamp (Day-30 of Jun 24 deadline = Sat Jul 24)
- APAC DAO Tour 2.0 prep
- Vietnamese DevRel cadence
- Daily briefings (XRPL + GOAT + Flare)
- HyperMove Sprint 1 launch Aug 1
- This federator sprint ~220h over 12 weeks

**Impact**: Medium. Burnout or missed gates.

**Mitigation**:
- **17h/week budget** for this sprint stays inside Pham's 60h/week cap.
- **Sun rest mandatory** — no work; family + health.
- **Cash-gate Fri** — if cumulative tasks <60% by Friday, freeze new commitments.
- **bd-team Studio agent-OS ships first** (completes Jul 15) — installs lead-DM-replier + grant-drafter agents that reduce Pham's marginal effort on outreach + grants.
- **Cross-product synergies** — `@n-payment/onramp-coinflow` (W6) is also used by OpenX PRD-K (Jul 13-24), so the work is shared.

### T4 — Marketplace operators refuse federated listings or shut us out via ToS

**Likelihood**: Low. None of the 7 target markets have anti-federation clauses in current ToS as of Jun 29.

**Impact**: Medium. If Smithery (largest) shuts us out, the federator value drops 25-40%.

**Mitigation**:
- **Per-marketplace adapter is opt-in** — sellers explicitly choose targets in `publishTo([])`; we don't auto-list.
- **Degrade gracefully** — if Smithery refuses, federator routes through the other 6 markets.
- **Reciprocal benefit** — every marketplace gets its catalog filled by our cross-listing infrastructure. They benefit.
- **Open Source license** — we're not extracting their IP; we're publishing on their behalf with attribution.
- **Pre-emptive DMs to all 7** in W4 (during W4-T01..T08) to surface objections early.

### T5 — Day-30 conversion <5 cross-listings (catalog feels dead)

**Likelihood**: Medium. Lighthouse seed (W5) ships 10 from Pham's own workspace, but external Day-30 conversion is uncertain.

**Impact**: High. Empty catalog kills the network effect from launch.

**Mitigation**:
- **Pham seeds 10 reference tools on Day-1** (W5 plan) — gives the catalog non-zero density at launch.
- **Substack #18 launch post W8** drives ≥1K view demand-side flow.
- **Pre-launch DMs to 30 named operators** during W4 with priority access — convert 5 to Day-30.
- **Cross-pollinate** — Hypermove.dev Sprint 1 launch Aug 1 cross-links the federator. OpenX PRD-K Jul 24 launch also references the federator.
- **AgentKit-migrator cohort** (W3 ship) brings Day-30 traffic — Nov 30 sunset means migrants need a marketplace and we serve it.

## Weighted-risk score

| Tiger | Likelihood | Impact | Weighted (L×I, 1-9 scale) |
|---|:-:|:-:|:-:|
| T1 Coinbase federates first | 2 | 2 | 4 |
| T2 AP2 reference impl breaks | 1 | 3 | 3 |
| T3 Pham calendar overflow | 3 | 2 | 6 |
| T4 Marketplace ToS shut-out | 1 | 2 | 2 |
| T5 Day-30 conversion <5 | 2 | 3 | 6 |
| **TOTAL** | — | — | **21 / 45 = 4.67/15** |

**Below the 6/15 ship-it threshold.** Tigers are mitigable; **ship.**

## 5 Paper Tigers (overblown concerns)

### PT1 — "n-payment is too coverage-heavy; marketplace federation is a different product"

**Counter**: The 27-chain × 14-protocol coverage IS the federator's moat. Coinbase / Circle / Stripe can't ship federator-with-cross-chain because they only do EVM. We don't ship the federator as a separate product; we ship it as ONE method on `paidTool()` — the existing public surface.

### PT2 — "We need a real marketing budget to compete with Coinbase / Circle launch posts"

**Counter**: Pham's distribution channels (~5K Substack subs, sqrDAO + APAC DAO + OverGuild HCMC + Vietnamese builder cohort) + HyperMove brand recognition (Jun 16 ratification) + Anthropic Skills 345+ packages × Cursor MCP × Kiro × Anthropic Plugin Marketplace = built-in distribution at $0 paid-ad spend. Stripe Agent Toolkit launched without paid ads; they captured LangChain / Vercel / CrewAI distribution organically.

### PT3 — "AgentKit sunset cohort doesn't matter; OpenAI users are not crypto-native"

**Counter**: The migration cohort is ~50-200K developers per industry estimates (no published exact number, but AgentKit was OpenAI's flagship agent framework for 18 months). Even 1% adoption = 500-2 000 new SDK users. The migration tool is shipped W3 Jul 15-21 — fastest-shipping migration aid wins the cohort. The crypto-native question is irrelevant: AgentKit users need payment infra, and stablecoin agentic-checkout is the consensus stack now.

### PT4 — "We should focus on hospital vertical / B2B enterprise sales like OpenX is doing"

**Counter**: B2B enterprise sales (OpenX v3 services firm) is a different product motion with 9-18 month sales cycles. The federator is a self-serve OSS distribution play with 30-60 day cycles. Both ship; they don't conflict. The federator is the right Q3 motion BECAUSE it's self-serve.

### PT5 — "Toku already has 1124 agents — we're 6 months behind"

**Counter**: Toku is on Stripe Connect USD only, no crypto rail. AgentCash has 859k paid tool calls but on Coinbase x402 only. BlockRun has 4.5M monthly calls on Coinbase x402. None of them cross-list to any other marketplace. The federator is the WHITESPACE — we sit on TOP of all 4 (including Toku), making each more valuable as a target.

## 5 Elephants (unspoken worries)

### E1 — Pham single-point-of-failure

**Reality**: Pham is the only person who can ship n-payment + bd-team workspace + hypermove.dev + OpenX + Kinetic + signal at this pace. If Pham is unavailable for 2+ weeks (illness, family emergency, etc.), the entire workspace plan stalls.

**Address explicitly**:
- bd-team Studio agent-OS upgrade (Jul 1-15 sprint) **specifically targets this**. Installs 5+ agents (lead-DM-replier, grant-drafter, Substack-drafter, lighthouse-checkin, operator-meta) that reduce solo-builder dependency.
- Document the workspace + n-payment + paid-mcp.phamnim.dev runbooks in `~/.kiro/skills/` so any agent can resume the work.
- Onboard 1-2 contributors via the OSS MIT distribution — federator code is publish-able to GitHub; community PRs are welcome.

### E2 — Marketplace federator is a feature, not a product

**Reality**: The federator IS a feature of n-payment. If n-payment loses the SDK distribution lead, the federator's value evaporates.

**Address explicitly**:
- The federator's pricing model (free OSS publish primitive + hosted Pro + rake + white-label) is intentionally structured to subsidize n-payment SDK distribution.
- Every paid-MCP server published via `publishTo()` is also an `n-payment` customer downstream. The product moat IS the SDK; the federator is the distribution channel.

### E3 — 0.5% rake math is unproven

**Reality**: We haven't validated that sellers will tolerate 0.5% on routed volume + $19/mo subscription. Toku takes 5% platform fee + 10% referral. Smithery is free. Coinbase is 5% on tools. We're undercutting all of them, but maybe sellers want 0%.

**Address explicitly**:
- W4-T11 (cross-listing demo) bakes the rake disclosure into the publish flow — sellers see the rate before agreeing.
- A/B test in W10-12: offer 0% rake for first 30 days to test acquisition rate vs default 0.5%. Iterate from data.
- Compliance fallback: if 0.5% turns out to be too high, drop to 0.25% (still positive); if too low, raise to 1% in v0.31. Pricing flexibility built into the federator config.

### E4 — Day-90 KPI of 200 cross-listings is aggressive

**Reality**: Toku took 6 months to reach 1124 agents starting from zero. We're targeting 200 cross-listings in 3 months from zero (Pham seed of 10).

**Address explicitly**:
- The federator targets a different metric (cross-listings vs unique agents). One agent can have N tools cross-listed via `publishTo([])`. Even 25 unique agents × 8 tools/agent = 200 cross-listings.
- Day-90 200 isn't required; Day-90 50 is the gate. 200 is the stretch. If we land at 50 by Day-90, the federator is still operational with positive MRR.

### E5 — Brand reputation if AP2 attestation gets caught broken (post G1 ship)

**Reality**: After G1 ships real AP2 signatures, we're claiming cryptographic attestation. If a researcher demonstrates a forgery (e.g., the `MerkleChainedAuditStore` has a bug), our brand takes a multi-quarter hit similar to the AP2-placeholder discoverability risk we're closing.

**Address explicitly**:
- W1-T05 sig-roundtrip test independently verifies via viem `verifyTypedData` — not just our own code.
- W1-T07 audit-tamper test ensures Merkle chain integrity.
- Audit by an external party (Halborn / Trail of Bits) in W12 Sep — $5-15K spend. Even informal review by xrpl-builder / Tequ-tier independent dev reduces risk.
- Bug bounty program at `paid-mcp.phamnim.dev/security` from launch.
- Transparency reports — publish AP2 mandate issuance statistics quarterly.

## Day-21 ship gate decision rule

If at **Fri Jul 18** (Day-21) the following are ALL met:
- ✅ G1 + Hardening shipped (W1 done)
- ✅ G5 AdapterRegistry shipped (W2 done)
- ✅ G4 wrappers shipping (W3 in progress, ≥2/4 wrappers done)
- ✅ ttFPC ≤ 8 min on Base verified
- ✅ No Tiger fired

Then **green light W4** (publishTo primitive) on Mon Jul 22.

If **≥2 of these 5 are missing**, freeze W4 + retro Sat Jul 19. Re-scope. Probable adjustments:
- Defer G4 wrappers (T-126 days to AgentKit sunset still gives time)
- Ship `publishTo([])` with only 4 of 7 marketplace adapters (Smithery + Coinbase + Anthropic Skills + paid-mcp.phamnim.dev)
- Slip W7 hosted federator to W8; collapse W7+W8 into 2 weeks

## Pre-mortem verdict

**SHIP.** Weighted risk score 4.67/15 — well below 6/15 ship-it threshold. All Tigers have non-deletion mitigations. Paper Tigers all dismantled. Elephants all have explicit addresses.

The plan survives the worst-cases that are actually likely.

## Forward link

- This is the final file of the session. The session ends here.
- The bd-team workspace `README.md` and the n-payment topic `README.md` need to be updated with this session's row + locked sentence.
- v0.30 PRD master at `payment/n-payment/docs/v030/00-PRD-v030-master.md` to be drafted Day-1 (Mon Jun 29 PM / Tue Jun 30).
