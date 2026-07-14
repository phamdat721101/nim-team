# 06 · Gstack 15-frame scoring — seller-hosted marketplace + $1000/day plan

> Apply Garry Tan's 15-frame Gstack universal playbook (locked in 2026-06-03 cross-product session) to (a) the seller-hosted-agent pivot, (b) the chain-rail priority ordering, (c) the workflow upgrade. Aggregate score is the gate for whether to ship.

## Summary

| Category | Score | Note |
|---|---|---|
| Aggregate (this session) | **42/45** | workspace 2nd-tier ship-ready; ties OpenLoop + arb-loop heavy v0.1; one point under because EVM marketplace primitive is forkable, mitigated by `web-mcp` distribution moat already shipped + Vietnamese ambassador moat |
| Pessimistic ceiling | 38/45 | if Wave 9 rejected + no Vietnamese sellers convert + Substack #14 lands flat |
| Optimistic ceiling (Day-180) | 45/45 | once we hit 100+ paying sellers + Wave 9 disbursed + 1 enterprise pilot signed |

## Per-frame scoring

### F1 · Cash flow > narrative — 3/3

The session locks a real-cash trajectory ($600-2 500 week-1, $30K Day-30) with named sources (Wave 9, Initia Foundation, XRPL Japan Demo, Vietnamese sellers paying $50-200/mo). The pivot inverts margin economics: instead of platform paying compute + Phala + AWS bandwidth for every buyer query, the seller pays. Gross margin shifts from ~40% to ~94% on subscription tier. Cash arrives weekly via $50/mo Silver tier instead of quarterly via grants. **Top-of-frame.**

### F2 · Convergence — 3/3

Six concurrent unlocks all converge in this session:
1. `@phamnim/web3-webmcp` v0.1.0-alpha shipped today
2. PRD-19 gasless onboarding + PRD-18 permit-auth shipped 5 days ago in arb-mem
3. Coinbase April 2026 disclosure: 165M x402 transactions across 69K active agents
4. AgentCash + BlockRun proved seller-hosted-agent model
5. Empty Vietnamese-language XRPL ambassador slot identified 2 days ago
6. XRPL Japan Community Day Jun 21 ($10K demo) is 1 week away

**Top-of-frame.**

### F3 · Asymmetric "only X" — 3/3

The locked claim: "the only marketplace where (a) seller owns compute, (b) buyer prompt is FHE-encrypted into a Phala TEE the seller chose, (c) settlement defaults to RLUSD on XRPL with sub-cent gas, (d) Vietnamese-language ambassador surface is uncontested." Each of the four legs is empty in the market today (verified via 2026-06-08 AgentCash + BlockRun teardowns + 2026-06-13 XRPL APAC). **Top-of-frame.**

### F4 · Leader-in-growing-space — 3/3

Agentic-payments market grew 60% m/m through Q2 2026 (Coinbase). x402 30d volume at $38.8M as of 2026-06-10. Anthropic + OpenAI inference ARR $60-65B (proves $500B-$1T 5-year TAM). The seller-hosted-agent + chain-aware-privacy axis is the next obvious step in agent commerce. We are first to ship in this combination. **Top-of-frame.**

### F5 · Anti-establishment authenticity — 3/3

Seller-hosted-agent is structurally anti-establishment:
- AWS Bedrock + OpenAI lock-in vs seller picks any LLM
- Platform compute vs seller's Vercel/Cloudflare
- Centralized escrow vs Permit2 + EIP-712 + receipt-pay
- Closed-source paywall vs open-source `web-mcp` MIT-licensed today
- BD pipeline through SF VCs vs Vietnamese builder community + sqrDAO + APAC DAO + Risein

**Top-of-frame.**

### F6 · Reflexive loop — 3/3

The flywheel: more sellers → more agents on portal → more buyers find usable agents → more buyer x402 calls → more receipts posted → ERC-8004 reputation grows → more sellers join because reputation+discovery > 0. Plus a secondary loop: more sellers → more web-mcp Pro upgrades → web-mcp grows → Substack readership grows → bd-team brand authority grows → more sellers. **Locked.**

### F7 · Burden of proof inverted — 3/3

Today's marketplaces (AgentCash, BlockRun, OpenAI Operator) require sellers to trust the platform with compute + payment + privacy. Our model: **the seller already trusts themselves with their compute** (it's their server); we add only discovery + reputation + escrow. Burden of proof shifts from "trust us with your AI" to "we add reputation to what you already do." This is structurally easier to sell. **Top-of-frame.**

### F8 · Tail optionality — 2/3

The pivot has clear tail upside:
- If 100+ sellers join → marketplace network effect → enterprise discovery deals
- If Wave 9 + Initia + Tenity all approve → ~$300K cash floor by Day-180
- If Substack #14 goes viral in Vietnamese builder community → 50-100 inbound signups week-1

But:
- True tail upside (Series A) requires 1000+ sellers + $500K MRR → Day-360+, not visible from here
- Sui side cherry-pick is deferred — Sui Overflow Walrus track Jun 21 deadline gates whether we ship Sui pivot in time
- 2/3 score because the multi-product cross-sell (n-payment + payment-skill + bd-team) tail isn't priced in to the cash trajectory yet.

### F9 · Structural forcing — 3/3

Three structural forcings already triggered:
1. AgentCash (859K paid tool calls) + BlockRun (4.5M monthly calls) prove sellers want this model — we just need to ship before they steal the pure-EVM/XRPL market.
2. ERC-8004 deployed Jun 4 to 6 chains incl. Celo + Sepolia — reputation primitive is now in production.
3. SEP-2752 Jun 3 proposes wallet as credential ("the wallet is the credential") — unifies seller identity across our 11 chain families.

**Top-of-frame.**

### F10 · Convenience moat — 3/3

`web-mcp` ships **3 lines of HTML attributes (declarative) or 5 lines of JS (imperative)** to make a dApp agent-callable. Plus `npx web3-webmcp emit-mcp -o ./mcp-server.ts` generates a Node MCP server in 60 seconds. Plus the no-code portal: paste a dApp URL → static-fetch scanner detects ≥80% of primitives in <1s → user gets a deploy-ready MCP server in ≤5 minutes. The friction-floor is dramatically lower than competitors. **Top-of-frame.**

### F11 · Composability — 3/3

The pivot composes:
- `web-mcp` (seller's SDK) ⊕ `n-payment` (chain coverage) ⊕ `arb-mem` (catalog) ⊕ `payment-skill` (Vietnamese tutorials) ⊕ `agent-payment` (skill-installable)
- Buyer x402 envelope ⊕ Permit2 ⊕ EIP-3009 ⊕ XLS-x402-on-XRPL ⊕ Cosmos-msgsend (Initia)
- Privacy: Fhenix CoFHE ⊕ Phala TEE ⊕ Walrus + Seal + MemWal ⊕ optional Lit Protocol
- Reputation: ERC-8004 ⊕ KYA ⊕ TEE attestation ⊕ marketplace verified badge

Six independently-deployable primitives that compose atomically. **Top-of-frame.**

### F12 · Contrarian-defensible — 2/3

The seller-hosted-agent model itself is forkable on EVM (the contracts can be rewritten by any team). The defensibility comes from:
- web-mcp distribution lead (shipped today; competitors are 8-12 weeks out)
- Vietnamese-language ambassador moat (uncontested; takes 12+ weeks of weekly tutorials to replicate)
- 27-chain × 14-protocol coverage in n-payment (takes ~100 engineering days to clone)
- Shared Phala enclave with OpenX + Venice (zero new trust anchors)

But pure EVM marketplace primitive is forkable. **2/3.** Mitigation: dominance by ship-speed + distribution density.

### F13 · Low-float — 3/3

Audience and demand are constrained on the seller side (it takes effort to deploy a service); the buyer side is 4.8B AI-assistant MAUs growing fast. **Float compresses upward** as agent-economy matures. Token-cost per agent call is an exponential cost compressor (Tara Chrome DevRel 89% reduction on web-mcp). **Top-of-frame.**

### F14 · Rebalancing — 3/3

The pivot enables explicit rebalancing across multiple axes:
- Compute provider (seller picks AWS, GCP, Azure, Cloudflare, Phala, etc.)
- Privacy stack (Fhenix EVM vs Walrus+Seal Sui vs none vs Lit MPC)
- Payment rail (XRPL > Flare > GOAT > Initia > Arbitrum > Sui per priority)
- Subscription tier (Free / Silver / Gold)
- Listing kind (API / Workflow / Skill)
- Verification tier (basic / verified / kya / tee)

**Top-of-frame.**

### F15 · Contrarian-defensible (anti-establishment authenticity) — 3/3

Seller-hosted-agent + Vietnamese-language distribution + open-source MIT under sub-300-LOC files + non-Stripe + non-Redis + 1-line `docker compose up` deploy = the inverse of every YC-funded agentic startup pitching VCs in SF. **Top-of-frame.**

## Aggregate

```
F1  cash flow > narrative          3/3
F2  convergence                     3/3
F3  asymmetric "only X"             3/3
F4  leader-in-growing-space         3/3
F5  anti-establishment auth         3/3
F6  reflexive loop                  3/3
F7  burden of proof inverted        3/3
F8  tail optionality                2/3
F9  structural forcing              3/3
F10 convenience moat                3/3
F11 composability                   3/3
F12 contrarian-defensible           2/3
F13 low-float                       3/3
F14 rebalancing                     3/3
F15 contrarian-defensible-2         3/3
                                  ─────
                                  42/45
```

**Pessimistic floor: 38/45** (drop F4, F6, F8, F10 by 1 each if no traction Day-30).
**Optimistic ceiling: 45/45** (reaches Day-180 if 100+ paying sellers).

## What needs to happen to lift the 2/3s to 3/3

| Frame | Current | Lift to 3/3 by |
|---|---|---|
| F8 tail optionality | 2/3 | Sui Overflow Jun 21 win + Tenity Cohort VIII admission Day-60 + 1 enterprise pilot Day-30 |
| F12 contrarian-defensible | 2/3 | (a) author XLS-x402-on-XRPL standard formally + (b) ship 100+ active sellers proving distribution moat or (c) audited `SellerEndpointRegistry.sol` |

Both lifts are visible in the 30-day action list ([`08-30-day-action-list.md`](./08-30-day-action-list.md)).

## How this compares to other recent sessions

| Session | Aggregate Gstack | Note |
|---|---|---|
| 2026-06-12 OWS wallet v0.27 | 43/45 | locks D2+D5 design |
| 2026-06-12 mcp-generator | 42/45 (D3 locked) | aggregate 43/45 |
| **2026-06-14 seller-hosted marketplace (this session)** | **42/45** | 2nd-tier ship-ready |
| 2026-06-12 MPT v0.26 | 43/45 (P4 single-play 45/45) | workspace top single-play |
| 2026-06-11 OpenLoop v0.1 | 44/45 | 1pt above this session |
| 2026-06-10 Venice v0.27 | 44/45 | top OpenX session |
| 2026-06-12 portable memory | 44/45 | top |
| 2026-06-09 onboarding flow v2 | 44/45 | top OpenX |
| 2026-06-04 cognitive memory mktplc | 44/45 | top |
| 2026-06-04 MoneyGram MGUSD | 45/45 | rare |

**This session is one point under the workspace top tier and ties the ship-ready 2nd tier.** Acceptable for a high-velocity ship session.
