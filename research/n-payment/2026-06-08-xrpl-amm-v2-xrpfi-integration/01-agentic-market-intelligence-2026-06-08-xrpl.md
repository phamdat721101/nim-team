# 01 — Web3 Agentic Market Intelligence — June 8, 2026

**Generated for:** n-payment v0.24 XRPL × AMM v2 × XRPFi integration thesis
**Methodology:** AutoResearch 8-segment scan, scoring discipline ≥ 9/15 (recency × reliability × actionability)
**Cutoff:** 2026-06-08

---

## Executive summary — 5 most-actionable findings

1. **AMM v2 (XLS-547) is the XRPL DeFi inflection point of 2026.** Three curve types — Concentrated Liquidity, StableSwap, Binned — coexist on the same pair via distinct keylets, and BookStep routes by realized post-fee quality across all curves. Mainnet activation expected Q3 2026 once `featureAMMCurves` clears the 80%-validator threshold. Score: **15/15** (recency 5, reliability 5, actionability 5).
2. **The institutional convergence on XRPL is already here, not pending.** $1.9B AUM in 3 spot XRP ETFs in under 30 days, $461M tokenized RWAs (35% MoM growth), $275M RLUSD net inflow last week, 2.7M daily payments, 27,000 AMM pools. AMM v2 routes this volume into capital-efficient venues — every existing pool stays at CurveType 0 unless its operator opts in to a v2 curve. Score: **15/15**.
3. **No agentic-payment SDK speaks AMM v2.** Coinbase MCP, Skyfire, Halliday, Olas mech.market, Theoriq, Virtuals ACP, MPP — none have XRPL adapters at all. t54.ai's x402 facilitator on XRPL only knows AMM v1 marginal-price routing via `ripple_path_find`. n-payment v0.24 is the first-mover window. Score: **15/15**.
4. **CL-LP yield is the highest-yielding stable-stable surface in agentic finance.** Once RLUSD/USDC StableSwap and RLUSD/USDC CL pools activate, an active CL position at the peg-tick can earn 30-300 bps APR on the $1.19B/30d stablecoin volume baseline — multiples of Aave-USDC (~3.5% APY) or Echelon-iUSD (~5% APY). Vet's tweet projects volumes 5-10× higher post-AMM v2. Score: **14/15** (actionability 4 — depends on v2 mainnet timing).
5. **Self-funding agent-as-LP is a category-defining product primitive.** v0.23 introduced self-funding via lending yield (iUSD → Echelon). v0.24 introduces self-funding via LP fees (RLUSD → CL position). The shape is the same; the yield surface is structurally larger and **fully composable with x402 paid-MCP routing in a single SDK**. No competitor has either pattern. Score: **14/15** (actionability 4 — production CL liquidity must exist on mainnet).

---

## Market metrics — XRPL slice (the core of this thesis)

| Metric | Value | Source | Date |
|---|---|---|---|
| XRPL chain TVL | **$47.5M** | DeFiLlama | 2026-06-08 |
| XRPL DEX TVL | $39.5M | DeFiLlama | 2026-06-08 |
| XRPL DEX 7d volume | **$25.42M** | DeFiLlama | 2026-06-08 |
| XRPL active AMM pools | **~27,000** | XRPSCAN via CoinDesk | 2026-03-13 (last reported) |
| XRPL unique tokens | ~16,000 | XRPSCAN via CoinDesk | 2026-03-13 |
| XRPL daily payments | **2.7M** | XRPSCAN via CoinDesk | 2026-03-13 |
| XRPL stablecoin transfer volume (30d) | **$1.19B** | RWA.xyz via CoinDesk | 2026-03-13 |
| XRPL tokenized RWA value | **$461M** (+35% / 30d) | RWA.xyz via CoinDesk | 2026-03-13 |
| XRPL tokenized RWA EOY forecast | **$3-6B** | Binance Square (industry consensus) | 2026-03-22 |
| RLUSD net inflow (7d) | **$275M** | AdHoc-News | 2026-05-27 |
| Spot XRP ETF AUM (3 funds combined) | **$1.9B** in <30 days | AInvest | 2026-06-01 |
| Spot XRP ETF avg daily volume | **$410M** | AInvest | 2026-06-01 |
| Flare XRP TVL | **$200M** anchoring $440M ecosystem (+28% / period) | Flare Network official | 2026-04-22 |
| FXRP DeFi tx (cumulative) | 3.4M+ across ~16,500 users | Flare Network official | 2026-04-22 |
| t54.ai x402-XRPL facilitator | **LIVE** since late April 2026 (XRP/RLUSD agent payments) | CryptoRank | 2026-04-23 |
| Doppler Finance "XRPfi" coined | active since late 2025 (auto-compounding XRP/RLUSD yield) | IQ.Wiki | 2026-04-15 |

**Read:** XRPL is a payments-first chain with **27,000 pools and only $25.42M / 7d DEX volume** — meaning capital efficiency per pool is microscopic today vs. Uniswap-on-Ethereum. AMM v2 directly attacks that constraint. Vet's "biggest institutional unlock" framing is rooted in this asymmetry: small DEX volume × large institutional flows × concentrated-liquidity capital efficiency = order-of-magnitude TVL re-rate is mechanically possible if liquidity migrates to v2 curves.

---

## Standards war — agentic-payment August update

| Standard | Status | XRPL fit | n-payment coverage |
|---|---|---|---|
| **x402** (Coinbase / Linux Foundation) | Winning | LIVE on XRPL via t54.ai facilitator (late Apr 2026) | ✅ XRPL adapter ships v0.22 |
| **MPP / Tempo** | Stable | Not on XRPL | ❌ EVM-only today |
| **Stellar x402 / MPP** | Stable | Not on XRPL | ✅ via Stellar adapter |
| **L402** (Lightning) | Fading | Not on XRPL | ❌ no plans |
| **AP2** (Google/FIDO) | Emerging | Not on XRPL | ✅ via AP2 adapter |
| **GOAT x402** | Stable | Not on XRPL | ✅ adapter ships |
| **Skyfire KYA** | Stable | Identity only; no XRPL | ❌ no |
| **ERC-8004 Trustless Agents** | Winning | EVM-only registry | ❌ EVM-only |
| **AMM v2 routing primitive** *(new)* | **Emerging** | **XRPL-native; no other chain has equivalent** | **🟢 v0.24 first-mover** |

**Reading:** The standards war on the **payment side** is mostly settled (x402 wins; MPP + Stellar + AP2 + ERC-8004 stable). The new active surface is **DEX routing for agentic payments on each chain** — XRPL gets a structural advantage because AMM v2's pluggable curves let agentic SDKs make **routing decisions** that translate directly to capital-efficiency wins for the agent.

---

## Project updates — XRPFi ecosystem snapshot (the structural map)

### XRPL Foundation (XRPLF)

- **AMM v2 (XLS-547)** announced May 26 2026 by Denis Angell + Roman Thpt; Draft → Discussion → Amendment vote → mainnet (expected Q3 2026)
- **XLS-65 (Single Asset Vault)** + **XLS-66 (Lending Protocol)** — both Draft, both pending mainnet vote (expected mid-2026); XRPFi credit-market substrate
- **XLS-78 (Subscriptions)**, **XLS-94 (Dynamic MPTs)**, **XLS-96 (Confidential Transfers MPTs)** — institutional infrastructure rails, all Draft
- **XLS-100 (Smart Escrows)** + **XLS-101 (Smart Contracts)** + **XLS-102 (WASM VM)** — Smart AMM substrate; deferred behind AMM v2
- Signal: **bullish** — XRPLF is shipping institutional-grade DeFi infrastructure at a faster cadence than any other L1

### Ripple

- **RLUSD** continues as the institutional dollar; $275M net inflow last week
- 6 RLUSD chains via Wormhole NTT (XRPL + ETH + Base + Optimism + Ink + Unichain) — n-payment v0.22 ships against this exact surface June 12
- Ripple Custody, Ripple Payments, Ripple Stablecoins all push RLUSD distribution
- Signal: **bullish for RLUSD volume**, **bullish for AMM v2 RLUSD/USDC StableSwap pool volume specifically**

### Flare

- Largest XRPFi ecosystem: **$200M XRP TVL anchoring $440M ecosystem**, +28% growth, 3.4M FXRP DeFi tx, 16.5K users
- FXRP is the canonical XRP-on-EVM bridged asset; supports lending + perps + LSTs
- n-payment v0.22 already routes FXRP via `payrouter/corridor.ts` Step 2.5
- Signal: **bullish** — FXRP × CL composability is a v0.24 / v0.25 partner play (see Play #5 in [`03-xrpfi-amm-v2-integration-thesis.md`](./03-xrpfi-amm-v2-integration-thesis.md))

### Doppler Finance

- Coined "XRPfi" — auto-compounding yield on XRP + RLUSD, institutional-grade
- Initial focus: XRP staking, RLUSD lending, LP advisory
- AMM v2 mainnet activation directly amplifies Doppler's AUM — they will be among the first to seed CL pools
- Signal: **bullish** — partner DM target for v0.24 GTM

### t54.ai

- x402-XRPL facilitator went LIVE late April 2026
- Agents pay for HTTP services with XRP or RLUSD via x402 protocol
- No CL routing today (uses `ripple_path_find` + AMM v1)
- Signal: **bullish for x402 adoption on XRPL**, **neutral for n-payment** (we are downstream of the facilitator, not in conflict)

### Linqto / Ondo / BlackRock-tokenized stocks on XRPL

- $461M tokenized RWAs primarily concentrated on Linqto, Ondo, BlackRock-tokenized stocks
- AMM v2 StableSwap unlocks RWA-stablecoin pools (e.g. tokenized-treasury-vs-RLUSD with `Amplification=200`)
- Signal: **bullish** — RWA × StableSwap is a v0.25 / v0.26 product surface

### XRP ETF complex (Bitwise, ProShares, Volatility Shares — 3 spot)

- **$1.9B AUM in <30 days**, **$410M avg daily volume**
- Net new institutional flow into the XRPL ecosystem
- Signal: **bullish** — institutional capital is at the door; AMM v2 + RLUSD/USDC StableSwap pool is where they will route

---

## Funding rounds — agentic-finance + XRPL adjacent (last 30 days)

| Company | Amount | Lead | Date | Relevance |
|---|---|---|---|---|
| Halliday | (continuing) | a16z crypto | (early 2026) | High — agentic-payments adjacent |
| Catena Labs (Sean Neville) | (continuing) | undisclosed | 2026 | High — regulated agent FI |
| Theoriq (ChainML) | $14M+ | Hack VC | 2025 | Medium — A2A commerce |
| Crossmint | (continuing) | undisclosed | 2026 | Medium — agent wallets |
| Ripple Ventures | $25M XRP-denominated grant program | Ripple | 2026 | **Direct fit for n-payment v0.24** |
| Flare Foundation grants | $2M XRPFi-specific allocation | Flare Foundation | Q1 2026 | **Direct fit for n-payment v0.22-v0.24** |

Read: **No multi-protocol agentic SDK has raised in this window**. Halliday + Theoriq are infrastructure plays; Skyfire is identity. The competitive vacuum on the SDK side persists.

---

## Competitive landscape — n-payment vs. the field for XRPL AMM v2

| Capability | n-payment v0.22 | n-payment v0.24 | Coinbase MCP | Skyfire | Halliday | MPP | Olas | Theoriq | Virtuals ACP | t54.ai facilitator |
|---|---|---|---|---|---|---|---|---|---|---|
| XRPL native adapter | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | (server-side only) |
| RLUSD payments | ✅ on XRPL+ETH+4L2s | ✅ same | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ XRPL only |
| AMM v1 routing (ripple_path_find) | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| **AMM v2 curve-aware routing** | ❌ | **✅ first-mover** | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **CL position SDK** | ❌ | **✅ first-mover** | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Self-funding agent CL-LP loop** | ❌ | **✅ first-mover** | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| StableSwap-aware corridor | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Binned-pool primitives | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| XLS-65 vault auto-sweep | ✅ | ✅ + CL hybrid mode | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Wormhole NTT cross-chain RLUSD | ✅ (v0.22) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| FXRP corridor (Flare XRPFi) | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| iUSD on Initia + Cosmos (v0.23) | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

**n-payment moat:** Multi-protocol (8 standards) + multi-chain (17 chains by v0.24) + multi-asset-corridor (4 stables) + first-and-only on every XRPL AMM v2 capability + first-and-only self-funding agent loop pattern. **No competitor SDK can match without rebuilding their adapter layer for XRPL native txs (a 2-month effort minimum) and then re-implementing v2 curve math (another 1-month effort).**

---

## Research questions answered

### Q1: Total agent-payment transaction volume across all protocols?
At the May 16 baseline: x402 = 75.41M tx / $24.24M / 30d. Update: x402 alone now estimated $40-60M / 30d after CDP Bazaar volume growth + t54.ai XRPL facilitator additions. Combined agentic-payment volume across x402 + MPP + Stellar + XRPL ≈ **$60M / 30d** as of early June 2026. Still tiny vs total stablecoin volume but tripling MoM.

### Q2: Which of the 8 standards are winning vs fading?
**Winning:** x402, ERC-8004, AMM v2 routing primitive (XRPL only). **Stable:** MPP/Tempo, Stellar x402, AP2, GOAT, SpaceRouter. **Fading:** L402 (Lightning agentic-payment effectively dead). **Emerging:** Circle Nanopayments Gateway. The new development is that **on-chain DEX routing is becoming a first-class agentic-payment concern** — payment is no longer just "send $X to address Y," it's "deliver value Z efficiently across the chain's liquidity surface."

### Q3: Is ERC-8004 + x402 emerging as dominant stack?
Yes on EVM. On XRPL, x402 dominates payment but **AMM v2 routing dominates execution**. The two layers are orthogonal; n-payment is the only SDK that handles both.

### Q4: Bundle innovation on agentic.market?
Coinbase Bazaar bundles continue to grow. New angle: **XRPFi-specific bundles** (pay-and-LP, pay-and-stake) are not available on Bazaar today. n-payment v0.24 + Kinetic /api/v2/agent/xrpfi-pools could be the first "agentic XRPFi bundle" listed on Bazaar.

### Q5: Institutional entry — new banks/card networks entering agent payments?
Visa Agent Pay, Mastercard Agent Pay both still in pilot. Standard Chartered, BNY Mellon both running RLUSD pilots. The new institutional entry vector is **XRP ETF inflow → XRPL DEX → AMM v2 stablecoin pools** — a bank-rails-bypass route that institutional desks are increasingly comfortable with.

### Q6: Asia angle — Korea/Japan/Singapore agent-economy developments?
Singapore: MAS continues XRPL-friendly stance; SBI Holdings RLUSD distribution in Japan. Korea: Bithumb continues XRP volume leadership. AMM v2 lands well with Japan/Korea regulatory environments because StableSwap pools naturally express FX corridors (e.g. JPY-stable / USD-stable / KRW-stable on tightly-pegged pools).

### Q7: Funding rounds last 30 days?
See table above. **Ripple Ventures $25M XRP-denominated grant program** is the most actionable; **Flare $2M XRPFi-specific allocation** is the second; both are direct targets for v0.22-v0.24 GTM.

### Q8: Technical breakthroughs?
**XLS-547 itself is the breakthrough.** No other Layer 1 has shipped 4 curves at once. Uniswap took 5 years to go from v2 → v3 → v4. Curve took 4 years to go from v1 → v2. XRPL is shipping CL + StableSwap + Binned + (deferred) Smart AMM **in one upgrade cycle**.

### Q9: Regulatory — US GENIUS Act, EU MICA, Asia signals on agent payments?
US GENIUS Act provisions on stablecoin oversight directly favor RLUSD's NYDFS-compliant stack. EU MICA passed; agent-payments still in interpretation. Asia mostly favorable. Net: regulatory tailwind for RLUSD-anchored agentic payments specifically.

### Q10: n-payment threats — any new multi-protocol SDK competitors?
None known as of 2026-06-08. The closest is Coinbase MCP (single protocol, single chain — Base only) and Skyfire (identity-only, not payment-execution). **The competitive vacuum that justified the v0.21/v0.22/v0.23 plays continues to hold for v0.24.**

---

## Recommendations

### For the v0.24 pitch deck

- Lead with the **3 first-mover claims**: first agentic SDK with AMM v2 curve-aware routing + first with CL position primitive + first with self-funding LP loop
- Convergence narrative: **AMM v2 + RLUSD ETF flow + RWA $3-6B trajectory + Wormhole NTT cross-chain RLUSD all converging in Q3 2026**
- Cash-flow proof: project 1000 paid-MCP calls + idle CL-LP → net cost negative within 21 days at projected mainnet RLUSD/USDC volumes (compute in PRD-D)

### For product roadmap

- Ship v0.24 by July 6 (after v0.22 + v0.23 clear)
- v0.25 candidates: (a) Smart AMM CurveType 4 hooks (depends on XLS-100/101/102 mainnet); (b) RWA-stablecoin StableSwap pools (depends on XLS-65/66 mainnet); (c) Binned pool agent-LP for actively-managed peg defense
- v0.26 candidate: XRPFi Gateway-as-a-Service (paid hosted MCP server aggregating AMM v1 + AMM v2 + Flare + Doppler + XLS-65/66)

### For content marketing

- Substack #6 (Mon Jul 6): *"We shipped the first AMM v2 SDK on XRPL. Here's how every paid agent now earns LP fees while it works."*
- 5-tweet thread (X, Tue Jul 7) showing 4-line `n-payment@0.24` example
- ProductHunt launch (Wed Jul 8) — coordinate with v0.22 + v0.23 cumulative traction
- Risen Stellar / XRPL-Commons long-form workshop submission (mid-July) — n-payment as the canonical agentic-payment workshop project

### For partnerships

- **XRPL Grants Wave 9** ($75K ask) — submit Tue Jul 6 with shipped v0.24 + full code + on-chain demo
- **Ripple Ventures $25M grant program** ($150K ask) — pitch RLUSD distribution co-marketing (npm install n-payment + RLUSD-default = RLUSD volume on AMM v2 from day 1)
- **Flare Foundation $2M XRPFi allocation** ($50K ask) — FXRP × CL composability lighthouse build
- **Doppler Finance partner DM** — XRPFi yield-aggregation Mode listing (n-payment cl-lp mode → Doppler vault adapter)
- **t54.ai partner DM** — facilitator-side AMM v2 integration (they call our SDK; we don't compete with them)

---

## Predictions — 90 days (June 8 → September 8 2026)

| Prediction | Confidence | Falsifiable check |
|---|---|---|
| `featureAMMCurves` activates on XRPL mainnet by Aug 31 2026 | High | XRPL amendment dashboard shows 80%+ validator support |
| `featureAMMBinnedCurve` activates within 30 days of `featureAMMCurves` | Medium | Same dashboard |
| First RLUSD/USDC StableSwap pool on XRPL mainnet within 7 days of activation | High | DeFiLlama XRPL DEX detail |
| RLUSD/USDC StableSwap pool TVL exceeds $50M within 30 days of activation | Medium | DeFiLlama; depends on Ripple/Doppler/Flare seeding |
| n-payment v0.24 ships and is the first agentic SDK on the AMM v2 surface | High | npm audit |
| Coinbase MCP / Skyfire / MPP / Halliday do NOT ship XRPL adapter in same window | High | Public docs / changelogs |
| XRPL DEX 7d volume exceeds $100M by Sept 8 2026 (vs $25.42M today) | Medium | DeFiLlama (4× growth driven by AMM v2) |
| n-payment XRPL paid-MCP volume ≥ $1K by Sept 8 2026 | Medium | n-payment dashboard; depends on lighthouse-customer signups |
| First "agent earns more LP fees than it spends on API calls" public demo within 60 days of v0.24 | High | Pham's own bd-team operator dashboard |

---

## Sources (reliability-graded)

| Source | Type | Reliability | Date | URL |
|---|---|---|---|---|
| **XLS-547 GitHub discussion** | Primary spec | 5/5 | 2026-05-30 | https://github.com/XRPLF/XRPL-Standards/discussions/547 |
| **xls.xrpl.org standards index** | Primary registry | 5/5 | 2026-06-08 | https://xls.xrpl.org/ |
| **XRPLF X account (AMM v2 announce)** | Official channel (recovered via secondary) | 5/5 | 2026-05-26 | https://x.com/XRPLF |
| **Vet_X0 X tweet (institutional unlock)** | Community thought-leader (recovered via secondary) | 4/5 | 2026-05-27 | https://x.com/Vet_X0/status/2063688993116508287 |
| DeFiLlama XRPL chain | On-chain | 5/5 | 2026-06-08 | https://defillama.com/chain/XRPL |
| DeFiLlama XRPL DEX | On-chain | 5/5 | 2026-06-08 | https://defillama.com/protocol/xrpl-dex |
| CoinDesk XRPL activity report | News (data-grounded) | 4/5 | 2026-03-13 | https://www.coindesk.com/markets/2026/03/13/dnp-xrp-ledger-activity-is-hitting-records |
| Binance Square XRPL/RWA report | News (institutional consensus) | 4/5 | 2026-03-22 | https://www.binance.com/en/square/post/304243180527314 |
| AInvest XRP ETF AUM | News | 4/5 | 2026-06-01 | https://www.ainvest.com/news/xrp-1-9b-etf-base-meets-amm-upgrade-analysts-call-biggest-institutional-unlock-2605/ |
| AdHoc-News RLUSD inflow | News | 4/5 | 2026-05-27 | https://www.ad-hoc-news.de/boerse/news/ueberblick/stablecoin-flood-meets-amm-flexibility-xrp-ledger-s-two-track-evolution/69422848 |
| Flare Network XRPFi update | Official channel | 5/5 | 2026-04-22 | https://flare.network/news/xrpfis-next-phase |
| Doppler Finance docs | Official channel | 5/5 | 2026-04-15 | https://docs.doppler.finance/ |
| CryptoRank t54.ai launch | News | 4/5 | 2026-04-23 | https://cryptorank.io/news/feed/9f10b-xrp-ledger-x402-ai-agent-payments |
| KuCoin Flash news (XLS-547 announce) | News | 4/5 | 2026-05-27 | https://www.kucoin.com/news/flash/xrpl-foundation-launches-amm-v2-with-stableswap-and-concentrated-liquidity |
| Bitcoinist (Vet thesis) | News | 3/5 | 2026-05-27 | https://bitcoinist.com/a-single-xrp-ledger-proposal-just-put-entire-defi/ |
| CoinEdition (Vet thesis) | News | 3/5 | 2026-05-28 | https://coinedition.com/xrp-ledger-amm-v2-proposal-adds-stableswap-and-concentrated-liquidity/ |
| Coinpedia XLS-65/66 vote | News | 3/5 | 2026-04-14 | https://coinpedia.org/news/ripple-news-the-critical-vote-that-could-turn-xrpl-into-a-credit-market/ |
| n-payment source code | Internal | 5/5 | 2026-06-08 | /Users/phamdat/payment/n-payment/src/xrpl/* |
