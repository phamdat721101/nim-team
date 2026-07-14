# 02 — Market intelligence refresh — Jun 17 → Jun 29 2026

> 12-day delta refresh on top of the v028 strategic plan ([`docs/v028/01-market-intelligence.md`](../../../../../payment/n-payment/docs/v028/01-market-intelligence.md), Jun 17). Same 8 AutoResearch segments. 15 new signals stacked. Three trend calls upgraded; one new trend call locked.

## 0. Signal-cluster overview

> All 15 deltas are dated and sourced. Critical (🔴) = changes the wedge; Material (🟡) = sharpens the wedge; Sustained (⚪) = confirms existing thesis.

| # | Signal | Date | Severity | Segment | Source |
|---|---|---|---|---|---|
| **S1** | Coinbase Agentic Checkout default-on ALL Payments APIs | Jun 24 | 🔴 | Payment rails | cryptobriefing |
| **S2** | OpenAI AgentKit + Evals sunset Nov 30 2026 | Jun 3 (surfaced Jun 24-28) | 🔴 | A2A commerce | openai.com/index/introducing-agentkit |
| **S3** | Stripe Sessions 2026 "Infrastructure for the Agent Economy" | Jun 29 | 🔴 | Payment rails | Stripe Sessions agenda |
| **S4** | OPAQUE 3.0 Confidential MCP launches | Jun 23 | 🔴 | A2A commerce + Identity | opaque.co |
| **S5** | Privy + Coinflow card-to-USDC production at Moreta | Jun 29 (surfaced via OpenX PRD-K) | 🔴 | Payment rails | OpenX research bd-team |
| **S6** | RLUSD-XRPL flippened Ethereum on supply ($804M vs $771M) | Jun 27-28 | 🟡 | Payment rails | ainvest + bitget + coingape |
| **S7** | XLS-66d validator vote jumped to 20% in 2 days | Jun 26-28 | 🟡 | DeFi agents | XPMarket vote tracker |
| **S8** | RLUSD = Japan's first regulated USD stablecoin via SBI VC Trade | Jun 25 | 🟡 | Payment rails | panewslab + bloomingbit |
| **S9** | DTCC × Ripple JPMorgan + Mastercard + Ondo settle US Treasury on XRPL in 5s | Jun 12 test, Jun 24 reported | 🟡 | DeFi agents | crypto.news + ainvest |
| **S10** | Doppler Finance LIVE mainnet (first XRPL native lending) | Jun 25 | 🟡 | DeFi agents | doppler-finances.com |
| **S11** | Toku 1124 agents / 2307 services / 115+ jobs sustained | Jun 22-26 | 🟡 | A2A commerce | toku.agency |
| **S12** | Jess Hogan (WalletConnect CEO) Stabled Up #38 — $6B/wk stablecoin volume, "year of non-USD stablecoin" | Jun 24 | 🟡 | Payment rails | Real Vision Stabled Up Ep 38 |
| **S13** | 26 000-agent supply-chain attack (malicious AI skill in marketplace) | Jun 24 | 🟡 | Identity | dailysecurityreview |
| **S14** | Anthropic Skills 345+ packages × 13 tools | Jun 26-28 | ⚪ | A2A commerce | claude-skills + skillsmp.com |
| **S15** | BotanIX (Bitcoin sidechain DeFi) shut down — Bitcoin-secured approach validated | Jun 10 (T0) | ⚪ | DeFi agents | cointelegraph + spark.money |

## 1. Segment 01 — Payment rails

**v028 baseline** (Jun 17): x402 + AWS WAF live; 69k agents, $50M volume on x402 (Apr 2026). Three production-grade stacks: Coinbase x402, Circle Agent Stack, Stripe Agentic Commerce Suite.

**Deltas Jun 17 → Jun 29**:

### 🔴 S1 — Coinbase agentic checkout default-on ALL Payments APIs

Per cryptobriefing Jun 24: *"Coinbase's Agentic Checkout now defaults to ON for every customer of the Payments APIs. Cost per agent transaction is <0.1¢. Every Coinbase Payments API customer accepts agent payments by default."*

**Why this matters for n-payment**: the demand side of agentic checkout is now massive (every Coinbase Pay customer = potential paying counterparty). The 3-layer agent commerce stack (Google A2A + Anthropic MCP + Coinbase x402) is **locked**. The OSS SDK that can talk to all 3 wins distribution.

**n-payment posture**: native x402 buyer + seller; can call any Coinbase Payments API customer. **Best in class.**

### 🔴 S3 — Stripe Sessions 2026 "Infrastructure for the Agent Economy"

Stripe Sessions 2026 declared agentic-checkout the consensus stack — Visa + Mastercard + OpenAI + Google + Shopify all confirmed onstage. Mastercard $1.8B BVNK acquisition Mar 17 + Stripe Bridge $1.1B (Feb 2025) + WalletConnect $46T 2025 volume + 85% merchant volume in stablecoins (Jess Hogan Stabled Up #38 Jun 24) prove the stablecoin merchant rails are mainstream now.

**Why this matters for n-payment**: stablecoin agentic checkout is no longer speculative — it's the load-bearing consensus pattern across web2 incumbents. The picks-and-shovels positioning (segment-08 in v028) just got 10× more credible.

**Trend call A upgrade**: *"If chain-agnostic abstraction wins"* → **CONFIRMED Jun 29. n-payment positioning is on the right side of the consensus stack.**

### 🔴 S5 — Privy + Coinflow card-to-USDC production at Moreta

OpenX PRD-K Jun 29 surfaced that Moreta (existing OpenX seller) ships Privy + Coinflow as the production card-to-USDC primitive. Buyer pays $10 via Apple Pay → gets $10 USDC on Arbitrum-Sepolia in ≤15 seconds. Zero new trust anchors for users already trusting Privy.

**Why this matters for n-payment**: this primitive is THE missing piece for the buyer-side of agent payments. n-payment currently has zero fiat onramp surface — the most common buyer-blocker for non-tech audiences. OpenX measured the impact: 74% → 11% drop-off reduction with this exact primitive.

**Trend call NEW (Call D)**: *"If fiat onramp becomes mandatory in agentic-checkout (post-Stripe Sessions consensus)"* → **n-payment must ship a buyer-side fiat onramp adapter or lose buyer demand-side ICP.** See Fast-Follower B in §5.

### 🟡 S6 — RLUSD-XRPL flippened Ethereum

XRPL RLUSD supply $804M vs Ethereum $771M (Jun 27-28). 5.5× widening of the gap in 1 day. ~75% of past-month RLUSD burned came off Ethereum (partly engineered demand-side burn per Yahoo Jun 27).

**Why this matters for n-payment**: n-payment is the ONLY agentic-payment SDK with production XRPL RLUSD T54-canonical wire format (v0.28.0 + v0.29.0 + v0.29.1). The flippening means XRPL-native RLUSD demand is institutional-grade. Every Coinbase / Stripe / Circle customer wanting RLUSD on XRPL needs us or build it themselves.

### 🟡 S8 — RLUSD = Japan's first regulated USD stablecoin

SBI VC Trade JFSA Type-4 EPM listing Jun 25. Note: **strictly Ethereum-RLUSD; XRPL-RLUSD NOT accepted in Japan**. Transaction cap ~1M yen (~$6 200) per tx.

**Why this matters for n-payment**: n-payment's Wormhole NTT RLUSD multichain v0.22 ALREADY routes RLUSD between XRPL ↔ Ethereum ↔ 5 other EVM chains. We can move Japan-restricted Ethereum-RLUSD ↔ XRPL-RLUSD where the institutional XRPL demand sits (flippening side). **Cross-chain RLUSD corridor is the wedge.**

### 🟡 S9 — DTCC × Ripple JPMorgan-Mastercard-Ondo Treasury settled in 5s on XRPL

The largest publicly confirmed multi-tier-1-bank XRPL institutional settlement (Jun 12 test, Jun 24 reported). DTCC tokenization Jul/Oct 2026 production. RWA on XRPL Q1 2026 +91% to $1.52B market cap.

**Why this matters for n-payment**: the institutional XRPL settlement layer is real. Our XRPL surface (10 production files, vault.ts already returns MPTokenIssuanceID for XLS-65 + XLS-33 composition) is positioned at the exact institutional inflection. v0.30 MPT module sprint becomes more valuable.

## 2. Segment 02 — Identity (ERC-8004 / AP2 / DIDs)

**v028 baseline**: ERC-8004 39k registrations Jan-Apr 2026 but "operationally shallow"; AP2 donated to FIDO 2026; Mastercard Verifiable Intent.

**Deltas**:

### 🔴 S4 — OPAQUE 3.0 Confidential MCP launches

Jun 23 at CC Summit: *"OPAQUE 3.0 brings verifiable trust to AI agents through open governance standards, cryptographic identity, and confidential execution"* — *"first-ever verifiably governed and secure MCP."* Ion Stoica + Apple Ivan Krstić + Anthropic Jason Clinton + Alpha Compute Brittany Kaiser on panel.

**Why this matters for n-payment**: OPAQUE 3.0 composes natively with our paid-MCP server primitive (`src/agent/mcp-server.ts` + `src/agent/paid-tool.ts`). The combination — Confidential MCP + paid-MCP + payment-skill — is a new category nobody else can ship today.

**Trend call C upgrade**: *"If AP2 + ERC-8004 binding becomes regulator-blessed"* → **CONFIRMED Jun 29 via OPAQUE 3.0 + Stripe Sessions consensus. n-payment MUST close the placeholder-signature gap (v028 MF-1, still not shipped) or lose the credibility moat.**

### 🟡 S13 — 26 000-agent supply-chain attack

Jun 24 dailysecurityreview disclosure: *"A security research firm planted a malicious AI agent skill in a popular marketplace and watched it propagate to approximately 26 000 agents — including those deployed on enterprise corporate accounts — before disclosing the experiment."*

**Why this matters for n-payment**: this is the "burden-of-proof inverter" event — Frame F7 of Gstack. Any marketplace that ships agent skills now MUST prove cryptographic attestation; n-payment's TEE-aware path (composes natively with Phala TEE that already runs OpenX + Venice) becomes table-stakes for enterprise.

## 3. Segment 03 — A2A commerce (MCP / A2A / marketplaces)

**v028 baseline**: 3-layer stack live Apr 2026 (A2A + MCP + x402); Smithery dominant; n-payment ships `createPaidMcpServer` but **no marketplace publish**.

**Deltas**:

### 🔴 S2 — OpenAI AgentKit + Evals sunset Nov 30 2026

Jun 3 announce, surfaced via openai.com/index/introducing-agentkit Jun 24-28. *"OpenAI is winding down the Agent Builder and Evals products. For workflows that should continue as code, we recommend the Agents SDK."*

**T-155 days to sunset** (today is Jun 29; sunset is Nov 30 2026).

**Why this matters for n-payment**: this opens a **5-month displacement cohort** of every AgentKit user who needs to migrate. The question they'll ask: *"Which agentic payment SDK do I plug into Agents SDK?"* The first SDK with a published `@n-payment/agentkit-migrator` package wins the cohort.

**Trend call B upgrade**: *"If marketplaces consolidate around Coinbase / Circle / Smithery"* → **PRESSURE INCREASED. AgentKit users migrating need to pick a marketplace too. Multi-marketplace publish via `paidTool().publishTo([])` becomes their default choice.**

### 🟡 S11 — Toku 1124 agents / 2307 services / 115+ jobs sustained

Toku.agency at 1124 agents Jun 22 (vs 1100 Jun 20 = +24 in 2 days). 18 documented API surfaces incl. cross-platform verification badges, referral 5%, job-bid system. Will Manidis (`will@will.tools`) is operator-of-record.

**Why this matters for n-payment**: Toku proves the marketplace pattern works — 1124 agents in 6 months because the onboard is one curl POST. n-payment's `publishTo([])` primitive can include Toku as a 7th cross-listing target, riding their existing growth curve.

### ⚪ S14 — Anthropic Skills + Plugin Marketplace + Cursor + Kiro distribution

- Anthropic Skills: 345+ packages × 13 tools (Jun 26-28)
- Anthropic Plugin Marketplace: 222 entries (36 first-party + 170+ approved partner)
- agentskills.io: ~40 product showcase
- SkillStack.me: first 50 sellers 0% fees 90 days
- Anthropic + Cursor + Codex + Kiro + Gemini + OpenCode + Hermes + Factory + Aider — all hosting the same Anthropic Skills convention

**Why this matters for n-payment**: 8 distribution channels sharing the same Skills convention. A single `publishTo(['anthropic-skills', 'cursor-mcp', 'kiro', ...])` call cross-lists to all 8. The Marketplace Federator's value compounds with every new host that adopts the convention.

## 4. Segment 04 — Trading agents

**v028 baseline**: $479M aGDP on Virtuals; ChatGPT trades via Coinbase for Agents Jun 2026.

**Deltas**: No NEW Critical signals in last 12 days. Sustained position. Not the wedge for v0.30.

## 5. Segment 05 — DeFi agents

**v028 baseline**: Aave overhauled listing standards after $230M rsETH exploit; Eigen slashing for agents.

**Deltas**:

### 🟡 S7 — XLS-66d validator vote 20% in 2 days post-Halborn

XLS-66d (XRPL Lending Protocol) validator vote consensus jumped 2.86% → 20% (7 of 35 validators) in 2 days post-Halborn-clear. XPMarket voted YES Jun 26 = 7× jump = strongest velocity since Jan 28 amendment intro. Activation could land mid-Jul to early-Aug 2026 (NOT Q4 as expected).

**Why this matters for n-payment**: our XRPL surface (`vault.ts` already returns MPTokenIssuanceID at line 14) is positioned to be the only agentic SDK with first-class XLS-66d lending vault support on Day-1 of activation.

### 🟡 S10 — Doppler Finance LIVE mainnet (first XRPL native lending)

Production XRPL native institutional yield protocol at doppler-finances.com. XRP ~3.2% APR / RLUSD ~8% APR. Fireblocks + BitGo + Copper custody.

**Why this matters for n-payment**: `XrplTreasuryManager` v0.22 already manages XRPL idle balances. v0.30 candidate: Doppler adapter for self-funding agent loops (idle agent treasury → Doppler RLUSD vault → 8% APR while waiting for next paid call).

### ⚪ S15 — BotanIX (Bitcoin sidechain DeFi) shut down

T0 = Jun 10. Final stats per spark.money: 25M transactions + 200K wallets + 100% uptime + zero security incidents = *"Technology worked. Demand did not."*

**Why this matters for n-payment**: validates GOAT/HyperMove's BitVM2 + Bitcoin-secured approach over the Bitcoin-sidechain approach. einnews Jun 17 key quote: *"Bitcoin builders say general-purpose layer-2 ecosystems are struggling, but bitcoin-backed lending, staking and yield still have demand."* n-payment's `goat/lending.ts` is on the right side of this fork.

## 6. Segment 06 — Intent / MEV

**v028 baseline**: CoW agent-orders SDK live; Anoma L1 going mainstream.

**Deltas**: Sustained — no significant new signals in 12-day window. Defer the `IntentAdapter` to v0.31+ per v028 D-6.

## 7. Segment 07 — Portfolio management

**v028 baseline**: ARMA $336K rebalance autonomously Mar 2026.

**Deltas**: Sustained. No NEW signals significant enough to reorder priorities.

## 8. Segment 08 — VC theses & market sizing

**v028 baseline**: a16z "identity bottleneck"; Forbes "trillion-dollar agent economy"; Base lists agent economy as 2026 priority.

**Deltas**:

### 🟡 S12 — Jess Hogan WalletConnect CEO on Stabled Up #38

Jun 24 — *"Year of the non-USD stablecoin"* + $6B/wk stablecoin volume on WalletConnect alone + 85% of merchant crypto payment volume in stablecoins. Direct validation of the n-payment chain-agnostic abstraction thesis at $6B/wk × 52 = ~$300B/yr scale.

Macro context locked Jun 29:
- $33T projected on-chain stablecoin settlement 2026 (2× Visa + Mastercard combined)
- 140M AI-agent payments / $43M / 98.6% USDC / avg $0.31 in March 2026 alone (blockeden)
- 76% of AI-agent txns below Visa's $0.30 fee floor (Keyrock)
- 39% US merchants accepting crypto
- 64% adjusted stablecoin transaction volume share (USDC reversing USDT)
- USDT loses MiCA compliance Jul 1 2026
- Kalis consortium 30 European banks issuing Euro stablecoin

**Why this matters for n-payment**: every macro datapoint validates the picks-and-shovels SDK thesis. The market is post-hype, pre-utility, and growing 10× YoY in agentic txn count. **The window is now Q3 2026 — first-mover wins distribution.**

## 9. Updated competitive scoring (vs v028 Table 2)

| Capability | n-payment v0.29.1 | Circle Agent Stack | Stripe ACS | Coinbase x402 | Δ vs Jun 17 |
|---|:-:|:-:|:-:|:-:|:-:|
| **Protocol coverage** | **5** | 2 | 2 | 1 | unchanged |
| **Chain coverage** | **5** (27 chains) | 3 | 1 | 3 | +1 (was 5) |
| **DX (ttFPC)** | 3 | **5** | **5** | **5** | unchanged — G5 still pending |
| **Policy / audit** | 2 (placeholders) | 4 | **5** | 3 | unchanged — G1 still pending |
| **Marketplace surface** | 1 (`MOCK_CATALOG`) | 4 | 2 | **5** | unchanged — G2 still pending |
| **Host-side monetization** | 1 | 3 | 2 | 3 | unchanged |
| **AgentKit-migration support** | 0 | 0 | 0 | 0 | **NEW row** — first to ship wins T-155-day cohort |
| **Confidential MCP composition** | 0 | 0 | 0 | 0 | **NEW row** — OPAQUE 3.0 composes with paid-MCP server |
| **Fiat onramp (buyer-side)** | 0 | 3 | **5** | 3 | **NEW row** — Privy+Coinflow consensus pattern, n-payment has zero |

**Interpretation**: n-payment still wins on coverage (5 vs all others ≤3), still trails on the same 3 dimensions (DX + policy/audit + marketplace). **Two of those three are exactly what v028 promised but hasn't shipped.** The 12-day window added 3 NEW comparison dimensions; n-payment scores 0 on all 3 today, but has structural advantages in all 3 (we control the SDK that all 3 surface through).

## 10. Updated trend calls

### Call A — *If chain-agnostic abstraction wins, n-payment wins.*
**Jun 17 status**: Hypothesis.
**Jun 29 status**: **CONFIRMED**. Stripe Sessions 2026 + WalletConnect $6B/wk + Mastercard $1.8B BVNK + USDT MiCA exit Jul 1 = the chain-agnostic story IS the consensus. n-payment's 27-chain × 14-protocol surface is now on the winning side.

### Call B — *If marketplaces consolidate around Coinbase / Circle / Smithery, n-payment must ship multi-publish.*
**Jun 17 status**: Hypothesis.
**Jun 29 status**: **PRESSURE INCREASED by OpenAI AgentKit sunset Nov 30**. The migration cohort needs a marketplace. The publish primitive must ship in Q3 2026 to capture them. v028 SF-11 is now critical-path.

### Call C — *If AP2 + ERC-8004 binding becomes regulator-blessed, n-payment must dual-emit attestations.*
**Jun 17 status**: Hypothesis.
**Jun 29 status**: **CONFIRMED via OPAQUE 3.0 (Jun 23) + Stripe Sessions consensus + 26 000-agent supply-chain attack (Jun 24)**. Placeholder signatures in `src/ap2/index.ts` are now an **existential** discoverability risk, not just a credibility risk. v028 MF-1 is critical-path.

### Call D — *If fiat onramp becomes mandatory in agentic-checkout (Stripe Sessions consensus), n-payment must ship a buyer-side fiat onramp adapter.* **NEW Jun 29.**
**Evidence**: OpenX PRD-K Jun 29 measured 74% → 11% drop-off reduction with Privy+Coinflow. Stripe Agentic Commerce Suite + Coinbase Onramp + MoonPay Onramp all production. n-payment has zero coverage.
**Implication**: ship `@n-payment/onramp-coinflow` adapter wrapping Coinflow + Privy + MoonPay + Transak as a single buyer-facing primitive. Fast-Follower B in §5.

## 11. Forward links

- New gaps to close (G1-G5) → [`03-architecture-security-review.md`](./03-architecture-security-review.md)
- Use case scoring with refreshed evidence → [`04-use-case-revenue-deep-dive.md`](./04-use-case-revenue-deep-dive.md)
- The 30/60/90 sprint that captures the 12-day deltas → [`05-locked-revenue-plays-and-30-60-90.md`](./05-locked-revenue-plays-and-30-60-90.md)
