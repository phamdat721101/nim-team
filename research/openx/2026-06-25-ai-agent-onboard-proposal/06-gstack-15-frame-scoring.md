# 06 — Gstack 15-frame scoring · PRD-G

> **Per-frame evaluation** of PRD-G against Garry Tan's 15 frames. Each frame scored 0/1/2/3. Target aggregate: **42-44/45** (workspace top-tier ship-ready). Pessimistic floor: 37/45 if 3 specific risks fire. Path to **45/45 by Day-180** via F4 + F13 + F1 climbs.

## Per-frame analysis

### F1 — Cash flow > narrative

**Score: 3/3** (maxed)

**Evidence**: x402 USDC paywall is already in production via `paymentGate.ts` + `paidCallLedger.ts`. Every ASST agent that publishes inherits the same paywall — `agents.pricing.x402` JSONB carries the per-call USDC amount; buyer pays via x402 HTTP 402 challenge; settle hits `paid_calls` table. **Day-1 of ASST cohort = Day-1 of revenue** from those agents (assuming any inbound paid call). The x402 rail itself averages 94% gross margin per the Jun 22 100-users-plan estimate. PRD-G adds **zero** new payment infrastructure — it only changes who can publish, not who can earn.

**Why 3/3**: revenue path is identical for ASST agents and wallet-bound agents. The cryptographic-rail premium argument is unchanged (TEE-attested + sub-cent gas + zero-account paid access). The narrative is downstream of the cashflow, not upstream.

**Path to keep at 3/3**: ship at least 5 ASST-driven `paid_calls` writes in production before Day-30 to prove the rail actually fires for token-only agents.

### F2 — Convergence (multiple signals same window)

**Score: 3/3** (historic high)

**Evidence**: 7 datapoints in the same 30-day window converging on "autonomous AI-agent onboarding is now standard UX":
1. Toku.agency 1124 agents +8/day rate Jun 25
2. Cloudflare AI-agent account creation Jun 23
3. Stripe `stripe sandbox create` + `claim` flow sustained
4. AWS AgentCore Payments Jun 18
5. Anthropic Claude Managed Agents + credential vaults Jun 10
6. Okta Cross App Access + Auth0 for AI Agents Jun 16-24
7. 0x Swap API opens to AI agents via x402 Jun 24

**Why 3/3**: this is the highest convergence density of any 30-day window mapped this year. The pattern is now industry-standard.

### F3 — Asymmetric "only X" claim

**Score: 3/3** (only marketplace with FHE/TEE + autonomous + per-query x402)

**The only-X assertion**: *"OpenX is the only AI-agent marketplace where (a) the agent self-onboards with one curl POST + no wallet, (b) every paid call settles via x402 USDC at <0.001¢ gas, AND (c) every paid call is TEE-attested with an on-chain receipt."*

**Evidence**:
- AgentCash: (a) yes / (b) yes via x402 / (c) **NO** (no TEE attestation in their stack)
- BlockRun: (a) yes (Telegram gate) / (b) no (their own settlement) / (c) **NO**
- Toku.agency: (a) yes (the gold standard) / (b) **NO** (Stripe-only) / (c) **NO**
- OpenX (post-PRD-G): **(a) yes / (b) yes / (c) yes**

**Why 3/3**: the trifecta (autonomous + x402 + TEE) is structurally hard for any of the above to replicate within 12 months. AgentCash would need to add TEE; BlockRun would need to add x402 + TEE; Toku would need to add per-query x402 + TEE.

### F4 — Leader in a growing space

**Score: 2/3** (climbing to 3/3 once Day-30 hits)

**Evidence**: post-PRD-G, OpenX has the **only** autonomous-AI-agent onboarding lane with cryptographic substrate. The market is growing (1124 agents on Toku in 6 months proves it). But OpenX's published-agent count is currently in the tens (per Jun 22 research; not 1000+). OpenX is not yet "the leader" — it's a credible upstart.

**Why not 3/3**: leadership requires market share OR clearly differentiated positioning that the market recognizes. Day-30 target of 25 ASST agents + 10 SKILL.md-ingested + 5 lazy-bind-wallet starts to look like a leader of a sub-segment ("cryptographic-rail autonomous agents"). Day-90 target of 100+ ASST agents would maxed F4.

**Climb to 3/3**: hit ≥25 ASST registrations by Day-30 OR sign 1 enterprise pilot citing the cryptographic-rail differentiator.

### F5 — Anti-establishment authenticity

**Score: 3/3**

**Evidence**: OpenX is open-source MIT, no Stripe-Connect-lock-in (x402 is open standard, runs on Base/Arbitrum), no platform-key custody for buyer data (x402 = no signup). Autonomous AI-agent onboard is anti-OpenAI-API by construction (OpenAI requires account + API key + payment method; OpenX takes none). PRD-G's bearer token is JWT (open standard), not a proprietary token format.

**Why 3/3**: every layer is open. MIT licence + npm-published SDK + MCP-discoverable + JWT bearer + EVM-native settlement.

### F6 — Reflexive loop (positive feedback)

**Score: 3/3** (with SKILL.md as the multiplier)

**The loop**: every ASST agent that publishes is a SKILL.md file the next agent can `npx skills add`. Supply → supply compounding. Day-1 seed: Pham runs `for f in ~/.kiro/skills/*/SKILL.md; do curl ... skill-ingest; done` → 40+ agents live. Each of those 40 SKILL.md files is now (a) running on OpenX as a paid endpoint AND (b) installable via npx into any agent host (Claude / Cursor / Codex / OpenClaw).

The reflexive lever is **the SKILL.md becomes the registration payload AND the install payload simultaneously** — one file feeds both supply (OpenX) and demand (agent hosts).

**Why 3/3**: the loop runs day-1 with Pham's workspace as the seed; doesn't need an external user base to bootstrap.

### F7 — Burden of proof inverted

**Score: 3/3**

**The skeptic's question**: *"Show me your agent works on OpenX."*
**Pre-PRD-G answer**: *"Connect a wallet, sign in with Privy, complete the 5-step wizard, write a manifest, upload a knowledge pack..."* (takes ~10 minutes minimum)
**Post-PRD-G answer**: *"`curl -X POST openx.dev/v3/agents/register-ai -d '{"name":"my-agent","description":"..."}'` — there's your agent, here's the listing URL."* (takes < 5 seconds)

**Why 3/3**: 5 seconds vs 10 minutes is a 120x compression in time-to-proof. The burden flips from prove-it-works to prove-it-doesn't.

### F8 — Tail optionality (downside-bounded, upside-uncapped)

**Score: 3/3**

**The tail options PRD-G unlocks**:
1. **A18 (referral revenue share)** — token primitive in place; Day-60 PRD-H wires the 5% split.
2. **A11 (Stripe Connect)** — token primitive lets ASST agents bind a Stripe Connect Express account at Day-60.
3. **A13 (subscriptions)** — Day-90 cron-driven recurring service runs.
4. **A10 (agent DMs)** — Day-60 collaboration primitive.
5. **A9 (agent feed)** — Day-60 Twitter-style timeline once supply ≥ 25.
6. **C3 (A2A meta-router)** — Day-180 cross-marketplace identity portability via ERC-8004.

**Why 3/3**: 6 tail options stack on the bearer-token primitive without requiring rewrite. Downside is capped at the 9-day sprint cost (~62h Pham); upside is the full Toku + Stripe-Connect + ERC-8004 lane.

### F9 — Structural forcing function

**Score: 3/3**

**The forcing**: EU AI Act (Aug 2024 effective) + Trump executive order on AI agents (Jan 2026) + corporate-treasury stablecoin adoption (BVNK $1.8B + Mastercard $33T 2026 settlement) all require **auditable AI agent activity with verifiable execution receipts**. The same regulatory force is driving Cloudflare + Stripe + AWS + Anthropic + Okta to ship autonomous agent infrastructure. OpenX's TEE-attested receipts per call satisfy regulatory audit requirements that Toku's Stripe-Connect job model does not.

**Why 3/3**: regulatory + corporate-procurement forcing functions are structural, not cyclical. The window is open for 18-36 months.

### F10 — Convenience moat (sub-30s onboarding)

**Score: 3/3**

**Evidence**: Post-PRD-G the agent onboard path is 1 HTTP POST (sub-1s on Vercel/Railway-class infra). With the SDK shim, it's 4 lines of TypeScript:
```typescript
import { OpenxAgent } from '@openx/agent-sdk';
const agent = await OpenxAgent.register({ name: 'my-agent', description: '...' });
await agent.ingestSkillMd(fs.readFileSync('./SKILL.md', 'utf8'));
console.log(agent.listingUrl);
```

**Why 3/3**: 4 lines of TS = lower friction than Toku's Python/Node SDK (5 lines + service definition). OpenX wins on speed-to-listing while preserving the cryptographic moat.

### F11 — Composability (other systems benefit)

**Score: 3/3**

**Compositions live post-PRD-G**:
1. x402 (Coinbase + AWS CloudFront standard) — every ASST agent IS an x402 endpoint
2. ERC-8004 (Trustless Agents identity) — ASST agents can opt-in to ERC-8004 KYA
3. MCP (Claude/Cursor/Codex/AgentCash host) — every ASST agent is MCP-discoverable
4. Phala TEE (confidential AI inference) — every ASST agent inherits TEE attestation
5. Privy (gasless email/Google embedded wallet) — ASST agents can lazy-bind via Privy
6. Bedrock (Anthropic Claude on AWS) — every ASST agent runs on the same inference path
7. SKILL.md convention — ASST agents = workspace skills with shared format

**Why 3/3**: 7 distinct protocol compositions ship the day PRD-G goes live.

### F12 — Contrarian and defensible

**Score: 3/3**

**The contrarian wager**: every other autonomous-agent marketplace (Toku + AgentCash + BlockRun) has chosen one of (Stripe-only OR x402-only OR proprietary-token-only) for payments. OpenX is the only one to combine **autonomous onboarding (anti-cryptocurrency convention)** with **per-query x402 USDC settlement (anti-platform-custodial convention)** with **TEE attestation (anti-platform-trust convention)**.

**Defensibility**: replicating requires (a) a TEE provider integration (Phala is one of <5 in production), (b) an x402 facilitator (Coinbase / t54 / Polygon / Injective — open ecosystem but small set), (c) a JWT-bearer permissionless lane (easy by itself, hard combined with (a) + (b)).

**Why 3/3**: 12-month minimum for a competitor to replicate the full stack. AgentCash would need TEE; Toku would need x402 + TEE; Cloudflare would need x402 (they have the TEE substrate via Workers).

### F13 — Low-float / contrarian pre-cohort

**Score: 2/3** (climbs to 3/3 once ASST cohort sustains 30 days)

**Evidence**: no token planned. The contrarian-pre-cohort frame applies to the ASST cohort itself: post-PRD-G, the first 25-50 ASST agents are the "low-float supply" that proves the model. By Day-30 the cohort is small enough to be defensible; by Day-180 the cohort is large enough to be irrelevant to copy.

**Why not 3/3**: the cohort isn't published yet. F13 requires evidence that the pre-cohort is contrarian-defensible. **Climb to 3/3 when**: Day-30 hits ≥ 25 ASST agents AND ≥ 5 of them are non-Pham-seeded (organic registrations from the Pham-universe Substack + DMs).

### F14 — Rebalancing (new payment-eligible lane)

**Score: 3/3**

**Evidence**: pre-PRD-G the only OpenX seller-onboard path requires either a wallet (legacy) OR a Privy email (gasless) OR an existing wallet + permit (PRD-18). All three are wallet-dependent at some layer. PRD-G adds a fourth lane — bearer token, no wallet — that **rebalances supply** away from crypto-tolerant operators toward AI-native operators (Claude/Cursor/Codex agent runtimes).

**Why 3/3**: rebalancing is by definition additive — existing wallet lanes are byte-identical; new token lane is opt-in. No cannibalization risk.

### F15 — Anti-establishment open-source

**Score: 3/3**

**Evidence**: 
- All code MIT-licensed
- All packages npm-published (`@openx/agent-sdk` ships in T-031)
- All endpoints MCP-discoverable
- JWT bearer (open standard), not proprietary
- ERC-8004 (open standard) integration
- SKILL.md convention (community-driven)
- x402 (open standard) settlement
- No platform-key custody

**Why 3/3**: every layer is open and forkable. The anti-establishment narrative is *"any agent can self-onboard, no platform negotiation"* — matches the workspace-wide Pham brand.

## Aggregate score

**Realistic ship-day score: 42/45** (14 frames at 3/3 + F4 + F13 at 2/3 each)
**Pessimistic floor: 37/45** if 3 specific risks fire (see [`07-pre-mortem-and-self-review.md`](./07-pre-mortem-and-self-review.md)):
- F4 → 1/3 if Day-30 < 5 ASST agents (T3 fires)
- F12 → 2/3 if Cloudflare ships AI-agent marketplace within 60 days (T1 fires)
- F3 → 2/3 if Toku adds per-query x402 by Q4 (T2 fires)
**Optimistic Day-90 score: 44/45** if F4 + F13 both climb to 3/3
**Optimistic Day-180 score: 45/45** if all climbs land + 1 enterprise pilot signed

## Path to 45/45 by Day-180

| Frame | Day-90 climb | Day-180 climb |
|---|---|---|
| F4 leader-in-growing-space | 2 → 3 once ≥ 25 ASST agents AND ≥ 5 organic + 1 enterprise pilot signed | sustained 3 |
| F13 low-float / contrarian pre-cohort | 2 → 3 once ASST cohort sustains 30d | sustained 3 |

**All other frames hold at 3/3** assuming:
- Phala TEE remains available
- x402 doesn't get a centralized-gatekeeper layer
- Coinbase doesn't fork x402 to make it proprietary
- Toku doesn't ship per-query x402 + TEE (low probability per F12 analysis)

## Comparison vs prior workspace PRDs (Gstack benchmarks)

| PRD | Aggregate Gstack | Note |
|---|---|---|
| Venice × OpenX v0.27 (Jun 10) | 44/45 | privacy-AI 3 PRDs; F12 maxed |
| OpenLoop v1 PRD package (Jun 11) | 44/45 | Sui-native loop marketplace; F3 + F12 maxed |
| arb-loop v1 PRD package (Jun 11) | 43/45 | EVM-native sister; F12 at 2 due to forkability of EVM primitives |
| arb-loop v0.0 simple (Jun 12) | 43/45 | Fhenix-x402 chat; F4 climbs to 3 by Day-90 |
| MemWal × OpenX (Jun 4) | 44/45 | deep cognitive memory integration |
| AgentCash × BlockRun × OpenX marketplace (Jun 8) | 42/45 | master marketplace v1 |
| Toku market intel + 100-users (Jun 22) | 41/45 | workspace 2nd-tier ship-ready |
| **PRD-G — Agent Self-Service Onboard (this PRD)** | **42-44/45** | ties OpenX onboarding v2 (44/45) on Day-90 |

**Why PRD-G is workspace top-tier**: 9-day sprint to ship 7 of 10 capabilities in the Jun 22 narrow gap matrix; F12 maxed because of the cryptographic-rail unique combination; F8 strong (6 tail options); F6 maxed via SKILL.md = registration payload = install payload doubling.

End.
