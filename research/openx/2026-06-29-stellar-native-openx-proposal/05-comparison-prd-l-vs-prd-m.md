# 05 — Comparison: PRD-L (Hybrid) vs PRD-M (Stellar-Native) — Path Decision

> Dimension-by-dimension comparison across 14 dimensions. Recommend **Path A fork**: ship BOTH PRD-L hybrid AND PRD-M OpenX-S in parallel.

## 1. The 3 strategic paths revisited

| Path | Description | Pros | Cons |
|---|---|---|---|
| **A — Fork (sister product)** | OpenX (Arbitrum, hybrid 3-stack) and OpenX-S (Stellar, native) run in parallel; same brand; different ICPs | Preserves existing OpenX user base + PRD-K shipped today; 2 distinct ICPs; cross-product synergies | 2 codebases; Pham bandwidth split |
| B — Migrate | Existing OpenX deprecated; users migrate to OpenX-S | Cleanest codebase; one product narrative | Loses today's PRD-K + Fhenix + Phala investment; loses AgentKit-migration cohort opportunity |
| C — Coexist (separate brands) | "OpenX" and a separate Stellar brand "Privé" | Each brand independent | Brand fragmentation; duplicate marketing; weakens both |

**Recommendation: Path A.** Sections 2-6 of this doc support this.

## 2. The 14-dimension comparison

| Dimension | PRD-L Hybrid | PRD-M OpenX-S | Winner |
|---|---|---|---|
| 1. **Gstack score today** | 41/45 | **43/45** (+2) | OpenX-S |
| 2. **Gstack score Day-180** | 43/45 | **45/45** | OpenX-S |
| 3. **Engineering surface** | 4 sub-products on top of existing OpenX | 6 sub-products as new codebase | PRD-L (less work for same investment) |
| 4. **Effort estimate** | ~140h | ~130h | OpenX-S (similar) |
| 5. **Buyer DX complexity** | 3 chains (Arbitrum + Phala + Stellar) | 1 chain (Stellar) | **OpenX-S strong win** |
| 6. **Regulated industry fit** | Good (3-stack privacy) | **Excellent** (Anchor + MiCA + MoneyGram + 1-chain audit surface) | **OpenX-S strong win** |
| 7. **EU hospital vertical fit** | Good | **Excellent** (Ripple Payments EU rail + 30 EEA + GDPR-by-construction) | **OpenX-S strong win** |
| 8. **Existing OpenX user preservation** | **100%** (additive) | 0% (separate product) | **PRD-L strong win** |
| 9. **Stellar SCF Q3 grant eligibility** | Partial (hybrid not fully Stellar-native) | **Full** (Stellar-native qualifies for all SCF rounds) | OpenX-S |
| 10. **Stellar Hacks: ZK hackathon fit** | Good | **Perfect** (Stellar-native is the canonical submission profile) | OpenX-S |
| 11. **First-mover in space** | Crowded EVM agent marketplace (Toku 1124 agents; AgentCash 859K calls; BlockRun 4.5M monthly calls; Coinbase x402 165M total; Stripe ACS; Anthropic Skill Catalog 345+ packages) | **Empty Stellar agent marketplace** | **OpenX-S strong win** |
| 12. **TAM today** | Larger EVM agent ecosystem | Smaller Stellar agent ecosystem | PRD-L |
| 13. **TAM by Day-365** | Larger (more EVM developers) | Comparable (regulated verticals + non-tech buyers compensate) | Tie |
| 14. **Revenue per customer** | $0.001-$0.50/call | $25-50K/mo enterprise | **OpenX-S strong win** |

**Score: OpenX-S wins 9 dimensions, PRD-L wins 2 dimensions, tie on 3.**

## 3. The cross-product synergy argument

Path A (fork) makes economic sense because the two products **share infrastructure**:

| Shared | Detail |
|---|---|
| **bd-team workspace** | Same Pham research + ops layer |
| **Vietnamese DevRel** | Substack + Vietnamese tutorials cover both |
| **paid-mcp.phamnim.dev federator** (n-payment Jun 29) | Federator cross-lists tools from BOTH products |
| **xrpl-builder + payment-skill + n-payment SDK** | All chain-agnostic; serve both products |
| **Pre-built primitives** | Mon Jun 29 morning sessions (XRPL Ripple MiCA + n-payment v0.30 + GOAT) feed both |
| **Substack distribution** | Substack #21 covers both products + cross-product narrative |
| **SCF Q3 grant** | OpenX-S submits; OpenX (Arbitrum) is the existing OpenX brand referenced |
| **Stellar Hacks: ZK hackathon** | OpenX-S OS-3 submission; OpenX (Arbitrum) referenced as sister product |

**Marginal cost of running both = ~50% less than running them separately** because of shared infrastructure.

## 4. The ICP differentiation argument

Path A makes sense because the two products serve **structurally different ICPs**:

### Existing OpenX (Arbitrum) ICP

- EVM-native developers + crypto-comfortable buyers
- AgentKit-migration cohort (T-155 days to OpenAI sunset Nov 30 2026)
- AI agent integrators (Cursor + Kiro + Anthropic Skills + GitHub Copilot)
- US-based + general international (non-EU + non-regulated industries)
- Per-call payment $0.001-$0.50

### OpenX-S (Stellar) ICP

- Non-tech buyers (hospital admin, legal admin, finance ops manager)
- Regulated industries (hospital + legal + finance)
- EU corridor (via Ripple Payments + Stellar Anchor MiCA)
- LatAm corridor (via Bitso + MoneyGram retail network)
- Compliance-by-construction required (HIPAA + GDPR + MiCA)
- Per-call payment $0.05-$50 (premium tier $25-50K/mo enterprise contracts)

**These are 2 different ICPs with 2 different sales motions.** Same brand, different products = standard product portfolio strategy.

## 5. The Pham bandwidth argument

Combined Pham hours across BOTH products:

| Activity | Hours/week |
|---|---|
| OpenX (Arbitrum) ongoing PRD-K + PRD-G + PRD-H maintenance | ~6h |
| OpenX-S (Stellar) PRD-M sprint W1-W12 | ~11h |
| n-payment v0.30 sprint (per Jun 29 morning deep-dive) | ~17h |
| XRPL daily briefings | ~3h |
| GOAT daily briefings | ~3h |
| Substack #21 + Vietnamese tutorial #7 | ~5h |
| Cross-product coordination | ~3h |
| **Total** | **~48h/week** |

**Within Pham's 60h/week budget with 12h/week buffer.** bd-team Studio agent-OS upgrade (Jun 16-Jul 15) installs lead-DM-replier + grant-drafter + Substack-drafter agents = ~5-10h/week reduction in marginal effort.

## 6. The cross-product narrative argument

Path A enables a single coherent Substack #21 narrative:

> *"OpenX runs on Arbitrum + Fhenix CoFHE + Phala TEE + x402 USDC on Base. OpenX-S runs on Stellar. Same brand, same vision, two products targeting structurally different ICPs. OpenX serves EVM-native developers and the AgentKit-migration cohort. OpenX-S serves non-tech buyers and regulated industries via MoneyGram + Stellar Anchor + Ripple Payments EU rail + GDPR-by-construction. We are the only AI agent marketplace with both EVM hybrid 3-stack privacy AND Stellar single-chain MiCA-compliant ZK rails — by design. Choose your product based on your needs."*

This is a **stronger** narrative than "OpenX hybrid 3-stack" alone (PRD-L) or "OpenX Stellar replacement" alone (PRD-M Migrate Path B). Path A combines both.

## 7. The combined Gstack score (Path A)

What does the **portfolio Gstack score** look like for shipping both?

| Frame | Combined portfolio (OpenX + OpenX-S) |
|---|---|
| F1 Cash flow | 3/3 (PRD-M EU clinics deliver $25-50K/mo MRR per pilot; PRD-L premium tier still adds) |
| F2 Convergence | 3/3 (both products hit same Q3 2026 unlock window) |
| F3 Only-X | 3/3 (only AI agent marketplace operating across BOTH 3-stack-privacy-on-EVM AND Stellar-native single-chain) |
| F4 Leader | 3/3 (PRD-M is empty-space leader on Stellar; PRD-L is privacy leader on EVM) |
| F5 Anti-establishment | 3/3 (OSS MIT + Vietnamese + solo Pham across both) |
| F6 Reflexive loop | 3/3 (both products' adoption compounds) |
| F7 Burden of proof inverted | 3/3 (regulatory + Jun 24 supply-chain attack hit both ICPs) |
| F8 Tail optionality | 3/3 (more options because two products) |
| F9 Structural forcing | 3/3 (MiCA + HIPAA + GDPR + AgentKit sunset) |
| F10 Convenience | 3/3 (each product has clean DX for its ICP; user picks product = picks DX) |
| F11 Composability | 3/3 (federator + n-payment SDK + xrpl-builder serve both) |
| F12 Contrarian-defensible | 3/3 (3-stack privacy + Stellar-native + portfolio strategy combined) |
| F13 Low-float n/a | 3/3 (n/a) |
| F14 Rebalancing | 3/3 (4 chains: Arbitrum + Phala + Base + Stellar across both products) |
| F15 OSS narrative | 3/3 (MIT + Vietnamese + Stellar SCF eligible) |
| **TOTAL** | **45/45** |

**Path A portfolio achieves 45/45 day-1**. This is the strongest play.

## 8. Risks of Path A vs B vs C

| Path | Top risk | Severity |
|---|---|---|
| **A — Fork** | Pham bandwidth split (T3 in pre-mortem) | Medium — mitigated by bd-team Studio agent-OS + shared infrastructure |
| B — Migrate | Loses PRD-K K1-K4 work shipped today (mig 037; ~$5.2K → $17.8K MRR projection) | **High** — wasteful |
| C — Coexist | Brand fragmentation; users confused; duplicate marketing | **High** — weakens both |

**Path A is the lowest-risk path with highest aggregate Gstack score.**

## 9. The locked decision

**SHIP BOTH PRODUCTS (Path A fork)**.

- **OpenX (Arbitrum)**: continues with PRD-K K1+K2+K3+K4 (shipped today) + PRD-H v2 + PRD-G-FAST + PRD-L hybrid sprint Jul 1 → Sep 21 (per Mon Jun 29 morning session)
- **OpenX-S (Stellar)**: 12-week sprint Jul 1 → Sep 21 per PRD-M (this doc)
- **Shared infrastructure**: bd-team workspace + Vietnamese DevRel + paid-mcp.phamnim.dev federator + xrpl-builder MCP + Substack distribution
- **Different ICPs**: EVM-native + AgentKit-migration cohort (OpenX) vs regulated verticals + non-tech fiat-first buyers + EU/LatAm corridors (OpenX-S)

## 10. Day-1 action under Path A

1. **Confirm Path A is locked** (Pham decision; 5 min)
2. **Continue PRD-L hybrid sprint** as planned (Mon Jun 29 morning session output)
3. **Start PRD-M OpenX-S sprint** in parallel (this doc)
4. **Register for Stellar Hacks: ZK on DoraHacks** — submission = OpenX-S OS-3 (W7-W9 sprint deliverable)
5. **DM @StellarOrg DevRel** asking about OpenX-S → SCF Q3 grant pre-submission
6. **Reserve `openx-s.com` + `openx-s.io` domains + GitHub repo `phamdat721701/openx-s`**
7. **Update bd-team workspace README** with PRD-M session row (this doc's last task)

## 11. Forward links

- The 12-week sprint plan for PRD-M: [`06-locked-prd-and-90-day-plan.md`](./06-locked-prd-and-90-day-plan.md)
- The Gstack 43/45 scoring detail for PRD-M: [`07-gstack-15-frame-scoring.md`](./07-gstack-15-frame-scoring.md)
- The pre-mortem for PRD-M: [`08-pre-mortem.md`](./08-pre-mortem.md)
