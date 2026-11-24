# 00 — TL;DR: Aave Daily Research Briefing (2026-10-29)

> **Date:** 2026-10-29 (Wednesday)
> **Topic:** [Aave](../README.md)
> **Prompt Version:** `v1.01` → **`v1.02`** (Rule #05 Agentic MCP Governance Invariant & Rule #06 Curator Timelock Guard; see [`PROMPT-UPGRADE-2026-10-29.md`](./PROMPT-UPGRADE-2026-10-29.md))
> **Gstack F2:** **4 effective unlocks** — Grade **A**
> **Product Grounding:** `_brain/product-state.md` verified fresh
> **Live MCP Verification:** `mcp.aave.com` live probe verified (Session: `9ae69c26-6632-4477-9050-c126ff714dc1`)

---

## 1. Executive Summary

This session delivers four major, load-bearing signals across Aave's core lending architecture, agent surface (`mcp.aave.com`), V4 Hub & Spoke expansion, and governance lifecycle:

1. **Live MCP Probe Reveals Tool Surface Expansion (53 → 56 Tools):**
   - An authenticated live probe against `https://mcp.aave.com` this session confirms the tool surface expanded from 53 to **56 tools** (+3 net tools).
   - The primary additions introduce **First-Class On-Chain Governance Introspection** directly into agent context: `search_governance_proposals`, `get_governance_proposal`, `get_proposal_votes`, `get_user_vote`, and `get_proposal_payloads`. Agents can now audit proposal lifecycle stages, quorum, and voting payloads natively without scraping external forums or relying on fragile HTML parsers.
   - Additional tooling expands sGHO savings and migration operations (`get_sgho_vault`, `get_sgho_preview`, `prepare_sgho_action`, `prepare_stkgho_migrate`).
2. **Chain Coverage & Hub Topology Verification:**
   - **V4 Served Chains:** 4 chains live — **Ethereum (1), Arc (5042), Base (8453), Avalanche (43114)**.
   - **V3 Served Chains:** 21 chains active (including Arbitrum, Base, Optimism, Polygon, Sonic, Soneium, Linea, Scroll, Ink, Plasma, MegaETH, Monad). **Arbitrum remains strictly V3-only** — no V4 deployment exists or is served on Arbitrum.
   - **V4 TVL Momentum:** Aave V4 TVL climbed to **$753 million** (up from $710.1M on Oct 27 and <$250M thirty days ago), driven by the Sentora Liquidity Hub (RLUSD/PYUSD/OUSD/kBTC) on Ethereum and Equities Hub on Base.
3. **Four Active Governance Signals (Oct 27–29):**
   - **Direct-to-AIP: Whitelist New CoW Protocol Adapters as Flash Borrowers** (Oct 28): Proposes whitelisting new CoW Protocol flash adapters across V3/V4 to enable gas-efficient batched settlements.
   - **Direct-to-AIP: Asset Listing – SPCXc to Aave V4 Equities Hub on Base** (Oct 27): Formally advances SpaceX tokenized stock (`SPCXc`) from ARFC to Direct-to-AIP, joining the Magnificent Seven equities on Base.
   - **[ARFC] Aave V4 Deployment on Tempo** (Oct 28): Governance proposal to explore deploying Aave V4 Hub & Spoke architecture onto the Tempo network.
   - **[ARFC] Aave V3.8 Upgrade Moving to Snapshot:** Implements a transient-storage reentrancy guard across 16 active V3 networks, with an explicit carve-out preserving `flashLoan()` and `flashLoanSimple()` callback execution.
4. **Financial Health & Token Divergence:**
   - Total Aave protocol TVL across active deployments stands at **$17.08 billion** ($16.33B V3 + $753M V4).
   - Total active borrowing is **$11.98 billion** ($11.51B V3 + $476M V4).
   - GHO circulating market capitalization reached **$697.7 million**, with the Aave Savings Rate (sGHO) yielding a stable **4.50% APY**.
   - AAVE token price trades around **$132.50** (market cap ~$2.04B, TVL-to-FDV ratio 0.12), continuing its price divergence despite protocol TVL and loan volume resilience.

---

## 2. Latest Tech Stack of Aave

| Layer | Current State (Verified 2026-10-29 Live) | Delta Since 2026-10-27 Session |
|---|---|---|
| **Core Architecture (V3 vs V4)** | Dual-architecture: V3 monolithic `Pool.sol` per market (21 chains); V4 modular Liquidity Hubs + Spokes (4 chains served: Ethereum, Arc, Base, Avalanche). | Verified via live `get_chains` probe; Arbitrum confirmed strictly V3-only. |
| **Agent Surface (`mcp.aave.com`)** | Model Context Protocol server exposing 56 tools under a "prepare, don't sign" custody invariant. Session-based JSON-RPC over HTTP/SSE. | **Tool count expanded 53 → 56.** Native governance tools added (`search_governance_proposals`, `get_proposal_votes`, etc.). |
| **Reentrancy Protection** | Transient-storage reentrancy guard proposed in V3.8 across 16 V3 chains. | ARFC clarified; moving toward Snapshot vote. Reentrancy guard explicitly excludes `flashLoan()` and `flashLoanSimple()`. |
| **Institutional Curator Rails** | V4 Curated Liquidity Hubs. Sentora operates first live external hub (RLUSD, PYUSD, OUSD, kBTC) with 48h DAO timelock on risk increases + 50% revenue share. | Template proven live; new ARFC proposed for Aave V4 deployment on Tempo network. |
| **Tokenized Equity Lending** | Aave V4 Equities Hub on Base. Magnificent Seven collateral (AAPLc, MSFTc, NVDAc, etc.) backing USDC loans. | `SPCXc` (SpaceX) asset listing escalated from ARFC to `Direct-to-AIP` on Oct 27, 2026. |
| **Stablecoin & Yield Primitive (GHO / sGHO)** | Native decentralized stablecoin ($697.7M supply); sGHO ERC-4626 savings vault yielding 4.50% APY. | GHO supply expanding; sGHO APY sustained at 4.50%; stkGHO migration tools exposed in MCP. |

---

## 3. Trending Use Cases

1. **AI Agent Governance & Liquidity Management:**
   - With `mcp.aave.com` deploying native governance search tools alongside `preview_action` and `prepare_action`, autonomous agents can audit proposal parameters, verify proposal execution status, and prepare loan rebalances atomically.
2. **Curated Institutional Stablecoin Hubs (Sentora Model):**
   - External entities "rent" Aave V4 infrastructure to operate customized liquidity pools (RLUSD/PYUSD/OUSD) with custom LTVs and liquidation thresholds, while the Aave DAO retains 50% revenue share and 48-hour timelock vetoes on risk parameters.
3. **Tokenized Stock Leverage (Base Equities Hub):**
   - Non-US accredited borrowers deposit Coinbase-issued tokenized technology stocks (e.g. NVDAc, AAPLc, and upcoming SPCXc) to borrow liquid USDC on Base without selling underlying equity exposure.
4. **Institutional RWA Liquidity (Aave Horizon):**
   - Qualified institutional participants deposit tokenized US Treasuries to borrow stablecoin liquidity (USDC, RLUSD, GHO) on Ethereum under strict permissioned compliance checks.
5. **Flashloan-Exempt Atomic Debt Refinancing:**
   - Arbitrageurs and debt-rollover sentinels execute atomic debt unwinds via Aave V3 `flashLoanSimple()`, leveraging the confirmed reentrancy guard carve-out in upcoming V3.8 upgrades.

---

## 4. Feature Highlights Worth Flagging to the Team

- **`mcp.aave.com` Governance API Integration:**
  - `openx-deep-research-analyst` and `HyperMove` no longer need custom web scrapers to track Aave proposals. Connecting to `mcp.aave.com` via MCP stdio/SSE provides verified proposal JSON payloads and real-time vote totals.
- **V3.8 Reentrancy Carve-Out Confirmed:**
  - The V3.8 transient storage reentrancy protection explicitly exempts `flashLoan` callbacks. Sibling flashloan executor contracts (`ArbitrumMultiSplitFlashExecutor`, `ArbitrumFlashLoanExecutor`) will not be broken by the upgrade.
- **Arbitrum Remains V3-Only:**
  - Sibling research on Arbitrum must strictly target Aave V3 `Pool` contracts (`0x794a61358D6845594F94dc1DB02A252b5b4814aD`); any design assuming V4 Liquidity Hubs on Arbitrum is invalid.
- **Direct-to-AIP CoW Protocol Integration:**
  - Whitelisting CoW Protocol adapters as flash borrowers on Aave opens opportunities for our payment routing pipelines to compose CoW batch auctions with Aave liquidity.

---

## 5. Metrics Update

| Metric | 2026-10-27 (Prior Session) | 2026-10-29 (Today, Live) | Delta / Trend | Sourcing / Tier |
|---|---|---|---|---|
| **Aave V3 TVL (DefiLlama)** | ~$16.36B | **$16.330B** | -$30M (-0.18%) | Primary (DefiLlama API) |
| **Aave V4 TVL (DefiLlama)** | $710.1M | **$753.000M** | +$42.9M (+6.04%) | Primary (DefiLlama V4) |
| **Total Protocol TVL (All Versions)** | ~$17.07B | **$17.083B** | +$13M (+0.08%) | Primary (DefiLlama Total) |
| **V3 Active Loans** | ~$11.55B | **$11.510B** | -$40M (-0.35%) | Primary (DefiLlama) |
| **V4 Active Loans** | ~$450M | **$476.000M** | +$26M (+5.78%) | Primary (DefiLlama) |
| **AAVE Token Price** | ~$135.00 | **$132.50** | -$2.50 (-1.85%) | Primary (CoinGecko / Bybit) |
| **AAVE Market Capitalization** | $2.047B | **$2.040B** | -$7M (-0.34%) | Primary (CoinGecko) |
| **GHO Circulating Supply / Market Cap** | ~$695M | **$697.700M** | +$2.7M (+0.39%) | Primary (DefiLlama GHO) |
| **sGHO Savings Rate (APY)** | 4.50% | **4.50%** | Stable | Primary (Aave App / DefiLlama) |
| **`mcp.aave.com` Live Tool Count** | 53 (Oct 25) | **56** | **+3 net tools** | Primary (`mcp.aave.com` live probe) |
| **V4 Served Chains** | 4 | **4 (Eth, Arc, Base, Avax)** | Unchanged | Primary (`get_chains` live probe) |
| **V3 Active Chains** | 21 | **21** | Unchanged | Primary (`get_chains` live probe) |

---

## 6. Preflight Checklist (v1.02 Extended)

*"Does this claim/build name V3 vs V4 and the chain (verified via live `get_chains`), enforce the prepare-don't-sign custody model with `preview_action` validation, verify that flashloan callbacks conform to V3.8 reentrancy carve-outs, check that external curator hubs enforce the 48h DAO timelock and 50% revenue split, and tag every governance proposal with its verified stage (`Direct-to-AIP`, `ARFC`, `AIP executed`)?"*

---

**Next:** [`01-build-with-all-products.md`](./01-build-with-all-products.md) · [`PROMPT-UPGRADE-2026-10-29.md`](./PROMPT-UPGRADE-2026-10-29.md)
