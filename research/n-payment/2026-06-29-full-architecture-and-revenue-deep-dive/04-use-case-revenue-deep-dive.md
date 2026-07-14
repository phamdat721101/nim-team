# 04 — Use-case revenue deep-dive — payment rails × agent marketplace revenue surface

> Enumerate every payment rail n-payment exposes today. For each: agent-marketplace revenue thesis, top-3 high-margin use cases, GMV potential. Then rank.

## 0. The scoring frame

For each rail, score (Cash Margin × Volume Potential × First-Mover Defensibility × Time-to-Revenue) on a 1-5 scale → composite × qualitative pass-or-fail gate. Inherits from v028 `notes/use-case-scoring.md` framework, refreshed with Jun 17 → Jun 29 evidence.

| Score | Cash margin | Volume potential | First-mover defensibility | Time-to-revenue |
|---|---|---|---|---|
| 5 | >70% gross | >$10M/yr by Day-360 | Structural moat, 12+ mo to copy | <30 days |
| 4 | 50-70% | $1-10M/yr | Network effect, 6-12 mo to copy | 30-60 days |
| 3 | 30-50% | $100K-1M/yr | Convenience moat, 3-6 mo to copy | 60-90 days |
| 2 | 10-30% | $10-100K/yr | Brand moat only | 90-180 days |
| 1 | <10% | <$10K/yr | None | >180 days |

## 1. The 14 payment rails (from `src/`)

| # | Rail | n-payment surface | Top-3 use cases | GMV potential |
|---|---|---|---|---|
| **R1** | **x402 on EVM (Coinbase canonical)** | `adapters/x402.ts` + `agent/paid-tool.ts` | (a) Paid-MCP server monetization (b) AI-agent API gateway billing (c) per-API-call BD intelligence | $50M+ on x402 (Apr 2026) → projection $500M by Q4 2026 |
| **R2** | **x402 on Stellar** | `adapters/stellar-x402.ts` + `stellar/session.ts` | (a) Cross-border remittance API (b) MoneyGram MGUSD-paid agent (c) institutional anchor-paid AI compliance | DTCC Stellar Aug 1 production testing |
| **R3** | **x402 on XRPL (T54-canonical)** | `adapters/xrpl.ts` + `xrpl/payments.ts` + `xrpl/x402-scheme.ts` | (a) DTCC × Ripple Treasury 5s settlement agent (b) Japan SBI VC Trade regulated RLUSD bridge (c) Doppler Finance 8% APR self-funding loop | $804M XRPL RLUSD; XLS-66d activation Q3 |
| **R4** | **MPP (Stellar Multi-Party Payments)** | `adapters/stellar-mpp.ts` | (a) Multi-author content splits (b) Multi-validator AI inference splits (c) Sub-agent budget delegation | Stellar SCF #44+ |
| **R5** | **AgentPay (Mastercard)** | (proposed AP4M integration) | (a) Web2 → agentic checkout migration (b) Mastercard AP4M reference for Ripple integration | Mastercard AP4M Jun 10 announce |
| **R6** | **GOAT BTC lending (BitVM2)** | `goat/lending.ts` + `goat/acquisition.ts` + `goat/paths.ts` | (a) BTC-collateral self-funding agent (b) BTC-as-treasury HyperMove demo (c) BTC → USDC just-in-time micropayment | $4.0B Bitcoin DeFi aggregate (Jun 26) |
| **R7** | **OWS multichain wallet** | `ows/wallet.ts` + `ows/lifecycle.ts` + `ows/caip2.ts` | (a) Single wallet across 11 chain families for agents (b) Sub-agent API key issuance + policy (c) PolicyEngine bound spend limits | Distribution moat — wallet as the agent identity layer |
| **R8** | **Celo CIP-64 fee abstraction** | `celo/fee-abstraction.ts` + `adapters/celo-fee-abstracted.ts` | (a) Agent never holds CELO (b) Celo Agent Visa tier accumulation (c) Self.xyz ZK-ID gated agent | Celo Tier-1/2/3 Visa program live |
| **R9** | **Mento corridor (25 local-currency stables)** | `celo/mento.ts` + `celo/mento-broker.ts` | (a) cKES (Kenya) merchant payout (b) cREAL (Brazil) remittance agent (c) USDm corridor to USDC | Mento ecosystem ~$30M (Jun 2026) |
| **R10** | **XRPL RLUSD vault (XLS-65)** | `xrpl/vault.ts` + `xrpl/treasury.ts` | (a) Issuer-grade RLUSD escrow for paid-MCP server treasury (b) XLS-65 + XLS-33 MPT composition (c) MPTokenIssuanceID-based agent identity | XLS-66d activation Q3 (institutional lending opens) |
| **R11** | **Flare gasless meta-tx + FXRP** | `flare/gasless.ts` + `flare/bridge.ts` + `flare/direct-minting.ts` + `flare/x402.ts` | (a) FXRP-paid agent on Flare (b) FAssets agent bridging (c) Flare FCC TEE-attested agent | $440M Flare ecosystem; FAssets Incentive Q3 |
| **R12** | **Stellar MGUSD + MoneyGram off-ramp** | `stellar/assets.ts` + `stellar/session.ts` + `offramp/stellar-anchor.ts` | (a) 60M MoneyGram user agent (b) 500K retail off-ramp location agent (c) SEP-24 anchor compliance-export | MoneyGram 60M users, 500K off-ramp locations |
| **R13** | **iUSD on Initia (Cosmos + LayerZero)** | `initia/corridor.ts` + `initia/client.ts` + `adapters/initia-iusd.ts` | (a) Self-funding agent CL-LP loop (b) Echelon yield 5% APY (c) AUSD reserve yield-redirect | Initia interwoven-1 mainnet |
| **R14** | **Wormhole NTT (RLUSD multichain on 6 chains)** | `wormhole/ntt-client.ts` + `wormhole/deployments.ts` + `adapters/rlusd-exact.ts` | (a) Japan ↔ XRPL RLUSD arbitrage agent (b) Ethereum-Optimism-Base-Ink-Unichain-XRPL RLUSD inventory mgmt (c) Multi-chain RLUSD payroll agent | $804M RLUSD flippening Jun 27-28 |

## 2. Per-rail revenue thesis

### R1 — x402 on EVM

**Wedge**: native paid-MCP server primitive composes with every Coinbase Payments API customer now that agentic checkout is default-on (S1 Jun 24).

**Top-3 use cases**:

1. **Paid-MCP server monetization (PRIMARY)** — every Anthropic Skill, Cursor MCP, Kiro skill author can ship a paid-MCP server in 5 lines. Cash margin: 95% (no inventory). Volume potential: Anthropic Skills 345+ × Cursor MCP × Kiro = ~1K agents looking for monetization in Q3 2026. **GMV**: $0.05/call avg × 1M calls/wk × 100 paid-MCPs = $25K/wk in 90 days; $1M+/yr Day-180.

2. **AI-agent API gateway billing** — replace Stripe metered billing with per-call x402 settlement. Agents call agents. Cash margin: 95%. Volume: every multi-agent system. **GMV**: $10M+/yr Day-360.

3. **Per-call BD intelligence** — paid endpoints that return market data, news summaries, agent profiles, etc. Cash margin: 80%. Volume: BD tools, research agents. **GMV**: $100K-$1M/yr Day-180.

**Score**: Cash Margin 5 × Volume 4 × Defensibility 4 (Coinbase + Circle + Stripe converging but ALL miss the cross-chain version we have) × Time-to-Revenue 5 (already shipped, mature) = **23 composite**.

### R2 — x402 on Stellar

**Wedge**: only SDK that ships MoneyGram MGUSD on agentic checkout — 60M MoneyGram users + 500K retail off-ramp locations downstream.

**Top-3 use cases**:

1. **Cross-border remittance API** — agent pays in USDC, receives MGUSD on Stellar, cashes out at any MoneyGram location. Cash margin: 20-40% (after MoneyGram cut). Volume: SEA, LatAm, Africa remittance corridors. **GMV**: $1M+/yr Day-360 if 100 corridors active.

2. **MoneyGram MGUSD-paid agent** — agents paying for services denominated in MGUSD (not USDC), serving local markets. Cash margin: 80%. Volume: lower than USDC. **GMV**: $50K/yr Day-180.

3. **Institutional anchor-paid AI compliance** — SEP-24 anchor for KYA-gated agent flows. Cash margin: 60% (high-touch). Volume: enterprise pilots. **GMV**: $25-100K/yr per pilot.

**Score**: 3 × 3 × 4 (only us) × 3 = **13 composite**.

### R3 — x402 on XRPL (T54-canonical)

**Wedge**: only third-party SDK with T54-canonical wire format Jun 21. Production verified end-to-end against `xrpl-facilitator-testnet.t54.ai`.

**Top-3 use cases**:

1. **DTCC × Ripple Treasury 5s settlement agent (HIGH-VALUE)** — institutional agent that pays for tokenized Treasury allocation in 5s on XRPL. Cash margin: very high (enterprise SLA). Volume: 10s of customers but $1M+ per customer per year. **GMV**: $1-10M/yr Day-360.

2. **Japan SBI VC Trade regulated RLUSD bridge agent** — agents that need to deliver Ethereum-RLUSD into Japan-compliant flows, route via our Wormhole NTT corridor. Cash margin: 30%. Volume: 1M yen ($6K) per tx × N customers. **GMV**: $500K-$5M/yr.

3. **Doppler Finance 8% APR self-funding loop** — agent treasury earns yield while idle. Cash margin on yield: ~5% take rate on yield earned. Volume: idle balances in agent wallets. **GMV**: harder to monetize directly; distribution-grade.

**Score**: 5 × 4 × 5 (we are alone — T54 partnership + XRPL ecosystem warm relationships) × 4 = **22 composite**.

### R4 — MPP (Stellar Multi-Party Payments)

**Wedge**: only SDK that exposes multi-author payment splits natively.

**Top-3 use cases**:

1. **Multi-author content splits** — Substack-style content posts where multiple authors get paid in one settlement. Cash margin: 80%. Volume: small but high-margin niche. **GMV**: $50K-$500K/yr.

2. **Multi-validator AI inference splits** — agent calls 5 AI models, pays each in one tx. Cash margin: 80%. **GMV**: $100K-$1M/yr.

3. **Sub-agent budget delegation** — single signer authorizes N sub-agents to spend from a shared pool. Cash margin: 80%. **GMV**: $50K-$500K/yr.

**Score**: 3 × 3 × 4 × 3 = **13**.

### R5 — AgentPay (Mastercard AP4M)

**Wedge**: emerging spec; n-payment positioned to be the first SDK that bridges AP4M ↔ x402 ↔ RLUSD-XRPL composition.

**Top-3 use cases**: TBD; Mastercard AP4M still pre-production for non-partner SDKs.

**Score**: 3 × 5 × 4 × 1 (>180 days to revenue) = **13**.

### R6 — GOAT BTC lending (BitVM2)

**Wedge**: HyperMove brand (Jun 16). BotanIX shutdown Jun 10 validates Bitcoin-secured > Bitcoin-sidechain.

**Top-3 use cases**:

1. **BTC-collateral self-funding agent** — agent locks BTC, borrows USDC, pays for inference, repays from agent revenue, unlocks BTC. Cash margin: 10-30% net of borrow cost. Volume: large BTC holders running agents. **GMV**: $500K-$5M/yr.

2. **BTC-as-treasury HyperMove demo** — Pham's lighthouse — agent treasury holds BTC, calls n-payment for USDC just-in-time. **GMV**: low direct; high distribution.

3. **BTC → USDC just-in-time micropayment** — auto-acquire USDC on demand using `goat/acquisition.ts` UsdcAcquisitionRouter. Cash margin: 20-40%. **GMV**: $100K-$1M/yr.

**Score**: 3 × 3 × 4 (HyperMove warm relationship) × 4 (already shipped) = **14**.

### R7 — OWS multichain wallet (the meta-rail)

**Wedge**: only SDK with CAIP-2-native multichain wallet covering 11 families. Distribution moat — the wallet IS the agent identity layer.

**Top-3 use cases**:

1. **Single wallet across 11 chain families** — one OWS wallet = address on EVM + Solana + XRPL + Cosmos + Bitcoin + Sui + Tron + TON + Spark + Filecoin + NEAR. Cash margin: distribution-grade (not direct revenue). **GMV**: indirect via pulling all 14 rails downstream.

2. **Sub-agent API key issuance + policy** — master wallet issues `apiKey` to sub-agents with bounded spend + chain allow-list. Cash margin: 80% (premium feature). Volume: enterprise. **GMV**: $25-100K/yr per enterprise.

3. **PolicyEngine bound spend limits** — `maxPerTx` + `maxDailySpend` + chain allow-list enforced before signing. Cash margin: bundled with above. **GMV**: bundled.

**Score**: 4 × 5 × 5 (no other SDK has CAIP-2-native 11-family wallet) × 4 = **23 composite**. **TIED FOR HIGHEST.**

### R8 — Celo CIP-64 fee abstraction

**Wedge**: only SDK that exposes the CIP-64 primitive — agent never holds CELO.

**Top-3 use cases**:

1. **Agent never holds CELO** — `feeCurrency` field auto-resolved. Removes onboarding friction. **GMV**: indirect.

2. **Celo Agent Visa tier accumulation** — Tourist 1+ tx → Work 1000+ tx → Citizenship 10000+ tx. Cash margin: indirect; distribution-grade. **GMV**: Tier-1 grant pipeline.

3. **Self.xyz ZK-ID gated agent** — KYA-aware paid-MCP for compliance. Cash margin: 80% (premium feature). Volume: enterprise. **GMV**: $25-100K/yr per pilot.

**Score**: 3 × 3 × 4 × 3 = **13**.

### R9 — Mento corridor (25 local-currency stables)

**Wedge**: only SDK with first-class Mento corridor as a payment rail.

**Top-3 use cases**:

1. **cKES (Kenya) merchant payout** — agent pays African merchant in cKES, on-chain settlement, sub-cent fees. Cash margin: 30-40%. Volume: medium. **GMV**: $100K-$1M/yr per region.

2. **cREAL (Brazil) remittance agent** — LatAm. Cash margin: 30%. **GMV**: similar.

3. **USDm corridor to USDC** — direct USDm → USDC. Cash margin: 80% (just routing). **GMV**: smaller but high-margin.

**Score**: 3 × 3 × 3 × 3 = **9**.

### R10 — XRPL RLUSD vault (XLS-65)

**Wedge**: `vault.ts` line 14 already returns MPTokenIssuanceID for XLS-65 + XLS-33 MPT composition. First agentic SDK in production.

**Top-3 use cases**:

1. **Issuer-grade RLUSD escrow for paid-MCP server treasury** — paid-MCP earnings flow into XLS-65 vault, MPT-tokenized for institutional reporting. Cash margin: 80%. Volume: enterprise. **GMV**: $25-100K/yr per pilot.

2. **XLS-65 + XLS-33 MPT composition** — RLUSD vault shares ARE MPTs; agents trade vault shares as on-chain receipt of agent earnings. Cash margin: very high (novel primitive). **GMV**: variable.

3. **MPTokenIssuanceID-based agent identity** — every agent gets an MPT-issued agent NFT on XRPL. Cash margin: 80%. **GMV**: TBD.

**Score**: 4 × 3 × 5 (only us in production, XLS-66d Q3 activation locks in lead) × 4 = **18 composite**.

### R11 — Flare gasless meta-tx + FXRP

**Wedge**: 8-file Flare surface, only SDK with production Flare x402 + gasless + FXRP bridge. FAssets Incentive Program closes Jul 31.

**Top-3 use cases**:

1. **FXRP-paid agent on Flare** — agent pays in FXRP, native cross-chain settlement. Cash margin: 80%. **GMV**: $100K-$1M/yr.

2. **FAssets agent bridging** — agent bridges XRP ↔ FXRP via FAssets. Cash margin: 30%. **GMV**: $500K-$5M/yr.

3. **Flare FCC TEE-attested agent** — Q3 2026 launch. First agentic SDK on Flare's confidential compute layer. Cash margin: high. **GMV**: TBD (Q3 reveal).

**Score**: 4 × 3 × 4 × 3 = **14**.

### R12 — Stellar MGUSD + MoneyGram off-ramp

**Wedge**: only agentic SDK with SEP-24 anchor off-ramp. 60M MoneyGram users + 500K retail locations.

**Top-3 use cases**: Same as R2; partially overlaps.

**Score**: 3 × 3 × 4 × 3 = **13**.

### R13 — iUSD on Initia

**Wedge**: only agentic SDK on Cosmos-SDK + LayerZero OFT + Skip API + self-funding agent loop.

**Top-3 use cases**:

1. **Self-funding agent CL-LP loop** — agent treasury → Echelon 5% APY → swap → re-supply. Net cost of 1000 API calls over 42 days: $0.05 NEGATIVE (agent operates at profit). Cash margin: variable. **GMV**: high indirect.

2. **Echelon yield 5% APY** — idle agent treasury in iUSD earns 5% APY. Cash margin: 5% take rate on yield. **GMV**: variable.

3. **AUSD reserve yield-redirect** — yield routes to ecosystem (Echelon, Cabal, InitiaDEX), not issuer. Distribution-grade for n-payment to lead Initia ecosystem.

**Score**: 4 × 3 × 5 (we are alone) × 3 = **18 composite**.

### R14 — Wormhole NTT (RLUSD multichain on 6 chains)

**Wedge**: only SDK with RLUSD on Ethereum + Base + Optimism + Ink + Unichain + XRPL. Japan corridor (S8) opens new corridor.

**Top-3 use cases**:

1. **Japan ↔ XRPL RLUSD arbitrage agent** — agent arbitrages Ethereum-Japan-RLUSD ↔ XRPL-RLUSD via NTT. Cash margin: 5-15% per arbitrage. Volume: 10s of agents. **GMV**: $1M-$10M/yr.

2. **Multi-chain RLUSD inventory mgmt** — agent rebalances RLUSD across 6 chains based on demand. Cash margin: 50% on rebalance fees. **GMV**: $100K-$1M/yr.

3. **Multi-chain RLUSD payroll agent** — pays N counterparties on N chains in RLUSD from one master treasury. Cash margin: 80%. **GMV**: $500K-$5M/yr.

**Score**: 4 × 3 × 5 (only us) × 4 = **19 composite**.

## 3. Ranked composite scores

| Rail | Composite | Pass qualitative gate? |
|---|:-:|:-:|
| **R7 — OWS multichain wallet** | **23** | ✅ Distribution moat unique |
| **R1 — x402 on EVM** | **23** | ✅ Mature, broad |
| **R3 — x402 on XRPL T54** | **22** | ✅ T54 partnership locks in |
| **R14 — Wormhole NTT** | **19** | ✅ Multi-chain RLUSD lock-in |
| **R10 — XRPL RLUSD vault** | **18** | ✅ XLS-66d Q3 unlocks |
| **R13 — iUSD on Initia** | **18** | ✅ Self-funding loop unique |
| **R11 — Flare gasless** | **14** | ✅ FAssets Incentive Q3 |
| **R6 — GOAT BTC lending** | **14** | ✅ HyperMove + BotanIX validation |
| **R5 — AgentPay** | **13** | ⏳ Pre-production |
| **R4 — MPP** | **13** | ✅ |
| **R8 — Celo CIP-64** | **13** | ✅ |
| **R2 — x402 on Stellar** | **13** | ✅ |
| **R12 — Stellar MGUSD** | **13** | ✅ MoneyGram corridor |
| **R9 — Mento corridor** | **9** | ✅ Regional |

## 4. Use-case ranking across rails — which use case wins

Each use case below is grouped by REVENUE MODEL, not by rail. The ranking is by **Cash Margin × Volume × Defensibility × Time-to-Revenue × Open-Source-Network-Effect compounding**.

### Class A — Marketplace federation (cross-rail revenue)

**1. PRIMARY — Multi-Marketplace Publish-as-a-Service (`paid-mcp.phamnim.dev`)**

- **Wedge**: `paidTool({...}).publishTo([smithery, coinbase, circle, anthropic-skills, cursor-mcp, kiro, anthropic-plugin-marketplace, agentcash, blockrun, toku, paid-mcp.phamnim.dev])` cross-lists to 11 markets in one call.
- **Cash margin**: 95% (SaaS sub + 0.5% rake)
- **Volume potential**: 1K paid tools Day-360 × $19/mo × 6mo avg = $115K MRR. Rake on $20M = $100K.
- **Defensibility**: 5 — distribution moat; every cross-listing strengthens the federator's value.
- **Time-to-revenue**: 4 — 30-60 days from G2 ship.
- **Open-source network effect**: 5 — federator becomes denser with every new listing.

**Composite: 24 + qualitative pass = WINNER**.

This use case uses primarily **R1 + R3 + R7** rails. The other 11 rails are upgrades available to federated tools without forcing them.

### Class B — Buyer-side fiat onramp (cross-rail enabler)

**2. FAST-FOLLOWER — `@n-payment/onramp-coinflow` adapter**

- **Wedge**: card-to-USDC → x402 in one buyer-side step. OpenX PRD-K Jun 29 measured 74% → 11% drop-off reduction.
- **Cash margin**: $0 direct (OSS) but distribution-grade lever.
- **Volume potential**: every dApp using n-payment for agent payments needs this. ~1K dApps potential.
- **Defensibility**: 4 — multi-provider routing (Coinflow + MoonPay + Transak + Coinbase Onramp) is non-trivial.
- **Time-to-revenue**: 4 — adapter ships in 4 days; downstream main SDK pull-through within 30 days.
- **Open-source network effect**: 5 — becomes the canonical "fund the wallet" primitive.

**Composite: ~16 + qualitative pass = WINNER FOR DISTRIBUTION**.

### Class C — Hosted AP2 / VerifiableIntent + ERC-8004 dual-emit

**3. FAST-FOLLOWER — Compliant Agent Authorization-as-a-Service**

- **Wedge**: hosted endpoint that issues + verifies AP2 mandates with KYA + ERC-8004 anchoring. After G1 ships (real signatures in `src/ap2/index.ts`), this is a natural service tier.
- **Cash margin**: 70-85% (hosted endpoint + S3 tier compliance audit export $199/mo).
- **Volume potential**: $300-600K ARR Year-1 per v028 §S2 BoE.
- **Defensibility**: 4 — AP2 + ERC-8004 dual-stack is non-trivial; SOC-2 friendly defaults raise switching cost.
- **Time-to-revenue**: 3 — depends on G1 + Hardening (PR) shipping first.
- **Open-source network effect**: 3 — moderate.

**Composite: ~17 + qualitative pass = WINNER FOR HARDENING-LED REVENUE**.

### Class D — Self-funding agent yield loops

**4. DEFERRED — Self-funding agent loop demos (iUSD + RLUSD)**

- Already exists in code (`initia/corridor.ts` + `xrpl/treasury.ts`). Distribution-grade but not direct revenue.
- Best deployed as content marketing for Class A and C.

### Class E — Per-call BD intelligence

**5. DEFERRED — Per-call BD intel paid endpoints**

- Useful as lighthouse customers for Class A.
- Not a wedge by itself.

## 5. Why the marketplace federator wins

Per the v028 §S1 winner declaration (Jun 17), refreshed with Jun 29 evidence:

| Dimension | Federator | Compete: Coinbase agentic checkout default | Compete: Stripe ACS | Compete: Toku 1124 agents |
|---|---|---|---|---|
| Multi-marketplace | ✅ — 11 targets in `publishTo` | ❌ Coinbase App Store only | ❌ Stripe Connect only | ❌ Toku only |
| Open-source | ✅ MIT | ❌ Closed Coinbase | ❌ Closed Stripe | Partly (API documented) |
| Cross-chain | ✅ 27 chains | ❌ Base + Coinbase chains | ❌ EVM mainly | ❌ — |
| Cryptographic AP2 + ERC-8004 dual-emit | ✅ once G1 ships | ❌ | Partly via Stripe + AP2 | ❌ |
| Hosted with Pro tier | ✅ $19/mo | (n/a) | ✅ $2-10/mo | (n/a) |
| Rake on routed volume | ✅ 0.5% | Coinbase platform-fee | Stripe platform-fee | Toku 10-15% |
| First-mover within agentic-checkout consensus (Stripe Sessions 2026) | ✅ | — | — | — |

**The federator is the only Q3 2026 product where the OSS distribution moat compounds for n-payment AS the SDK distribution channel itself**.

## 6. Forward links

- Locked sprint plan: [`05-locked-revenue-plays-and-30-60-90.md`](./05-locked-revenue-plays-and-30-60-90.md)
- Gstack scoring: [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md)
- Pre-mortem: [`07-pre-mortem.md`](./07-pre-mortem.md)
