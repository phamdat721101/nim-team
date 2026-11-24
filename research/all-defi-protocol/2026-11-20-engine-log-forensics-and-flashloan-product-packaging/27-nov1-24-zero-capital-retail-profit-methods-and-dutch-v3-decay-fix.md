# 27 — Nov 1–24 On-Chain Zero-Capital Retail Profit Methods, Dutch_V3 `minAmount` Decay Fix & Graph-Memory Extraction

**Date:** 2026-11-24 (02:08 UTC) · **Chains Audited:** Base (`eip155:8453`, up to block `#61478419`) & Arbitrum One (`eip155:42161`, up to block `#526984553`) · **Live Chainlink Prices:** ETH = `$1,692.47`, BTC = `$60,674.55`

---

## 1. Executive Summary

1. **Critical `Dutch_V3` Schema Fix Discovered via Live Workspace Traces ([`uniswapx-filler-service.ts`](../../../scripts/lib/uniswapx-filler-service.ts#L25-L45), [`uniswapx.ts`](../../../defi-workspace/mcp-server/src/adapters/uniswapx.ts#L7-L40)):**
   - Inspecting live `Dutch_V3` JSON payloads from `https://api.uniswap.org/v2/orders` revealed that V3 Dutch orders name the decayed output floor **`outputs[i].minAmount`** (and `input.maxAmount`), with decay block duration in **`outputs[0].curve.relativeBlocks`** (typically `40` blocks), **not** `outputs[i].endAmount` or `cosignerData.decayEndBlock`.
   - Because both `UniswapXFillerService` and `defi-workspace`'s `normalizeUniswapXOrder` read `out.endAmount ?? out.startAmount`, `endOut` defaulted to `startAmount` (0 bps decay!), demanding the full top-of-auction price even after `decayStartBlock` had passed.
   - Fixing `out.endAmount ?? out.minAmount ?? out.startAmount` and `curve.relativeBlocks` immediately caused **3 of 6 registered-token orders (`50%`)** in `npm run ws:replay -- 8453 10` to clear Stage 1–3 with **+$15.61**, **+$14.10**, and **+$5.46** quoted net profit (up from `0 / 10` previously), and live order `0x493e92a4...` in [`2026-11-24.jsonl`](../../../defi-workspace/state/traces/2026-11-24.jsonl) to clear Stage 1 (`decode`) and Stage 2 (`finality`: `runwayMs = 292,393 ms`, `mode = OVERRIDE`, `overrideBps = 25`).
2. **Complete 24-Day On-Chain UniswapX V2 + Morpho Blue Zero-Capital Retail Census (`2026-11-01` – `2026-11-24 02:05Z`):**
   - **Base UniswapX (`11,249` fills across Nov 1–24):** `565` reachable fills (`5.02%`), **`299` non-quoter fills** netting **+$501.01 USD** (`+$1,569.80` gross minus `$1,068.78` gas). Full 24h **2026-11-23** finished with **`519` total fills** (`382` exclusive, `101` undecoded, `13` override, `10` open, `13` post-excl), where **26 non-quoter fills** earned **+$41.23 gross** and **+$26.38 net profit** after `$14.85` gas.
   - **Arbitrum UniswapX (`3,323` fills across Nov 1–24):** `59` reachable fills (`1.78%`), **`7` non-quoter fills** netting **-$0.77 USD** (`0` profitable non-quoter fills across all 24 days; 100% of Arbitrum flow is captured by exclusive RFQ quoters).
   - **Base & Arbitrum Morpho Blue Liquidations (`2026-11-23 00:00Z` – `2026-11-24 02:05Z`):** **25 liquidations on Base** (`2` on Arbitrum). Including the inner `MorphoLiquidate.caller` (`topic[2]`) and `WETH9` unwrap events (`0x7fcf532c`) exposed that top liquidators earned **+$46.85 gross** (`0xd12810b1...` inside Atlas SVR `0x583dcfef...`, Tx `0x7229ec8d...`, **+$18.97 net** after `$27.88` priority gas/bid), **+$15.67 gross / +$12.59 net** (`0x5dca64f3...`, Tx `0xec18f2c5...`), **+$3.77 gross** (`0xb072272c...`, Tx `0x4e42a8a6...`), and **+$3.07 gross / +$1.01 net** (`0x78f4a127...`, Tx `0xd36ce619...`).

---

## 2. Updated Nov 22 – Nov 24 On-Chain Census (Base & Arbitrum)

| Chain | Date (UTC) | Total Fills | Exclusive | Undecoded | Override | Open | Post-Excl | Reachable Net ($) | Non-Quoter Fills | Non-Quoter Gross ($) | Non-Quoter Gas ($) | Non-Quoter Net ($) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Base** | `2026-11-22` (24h) | 342 | 236 | 94 | 7 | 2 | 3 | +$0.38 | 7 | +$1.88 | $2.86 | -$0.98 |
| **Base** | `2026-11-23` (24h) | **519** | **382** | **101** | **13** | **10** | **13** | **+$25.35** | **26** | **+$41.23** | **$14.85** | **+$26.38** |
| **Base** | `2026-11-24` (00:00–02:05Z) | 34 | 30 | 4 | 0 | 0 | 0 | +$0.00 | 0 | +$0.00 | $0.00 | +$0.00 |
| **Base** | **Nov 1–24 Total** | **11,249** | **7,799** | **2,885** | **190** | **142** | **233** | **+$365.63** | **299** | **+$1,569.80** | **$1,068.78** | **+$501.01** |
| **Arb** | `2026-11-22` (24h) | 79 | 79 | 0 | 0 | 0 | 0 | +$0.00 | 0 | +$0.00 | $0.00 | +$0.00 |
| **Arb** | `2026-11-23` (24h) | 147 | 142 | 0 | 0 | 3 | 2 | +$0.48 | 1 | +$0.00 | $0.03 | -$0.03 |
| **Arb** | `2026-11-24` (00:00–02:05Z) | 3 | 3 | 0 | 0 | 0 | 0 | +$0.00 | 0 | +$0.00 | $0.00 | +$0.00 |
| **Arb** | **Nov 1–24 Total** | **3,323** | **3,256** | **8** | **12** | **36** | **11** | **-$1.30** | **7** | **+$0.00** | **$0.77** | **-$0.77** |

---

## 3. Graph-Memory Synthesis: The 5 Zero-Capital ($0.00 Inventory) Profit Methods & Exact On-Chain Mechanics

Combining our 24-day on-chain receipt census (`14,572` UniswapX fills + Morpho Blue liquidations) with our `nim-memory` knowledge graph (`src-3559921d1bcf741c862ec2bae50df3bb`, `src-1365945b6f6ca64710c3986dba777d76`, and `.nim/lessons.jsonl`), every verified method to earn real on-chain profit with **$0.00 upfront capital** falls into **5 concrete execution archetypes**:

| # | Zero-Capital Method | Funding Primitive ($0.00 Float) | Where It Works Today (On-Chain Proof) | Net Profit Density & Hit Rate | What Separates Winners from Losers |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **UniswapX Exclusivity Override (+25 bps) on Long-Tail Tokens** | Reactor `executeWithCallback` (`0x0d335884` $\to$ `reactorCallback` receives swapper's `inputToken` **first**) | **Base Mainnet** (`0xabc1e7a3` Tx `0xf6d399bf...` **+$34.62 net** on `$81.87` GIZA $\to$ USDC; `0xdeadc0de` Tx `0xf27f47d1...` **+$1.74 net** on ANTc $\to$ USDC) | **$0.30 – $109.62 / fill** (`62` overrides by `0xabc1e7a3` in Nov) | Fires **21–22 blocks before `decayStartBlock`** (+25 bps override) on **long-tail / AI / tokenized-stock tokens** where RFQ quoters price wide (>100 bps), routing via **Uniswap v4 `PoolManager` (`0x498581ff...`) + Aerodrome Slipstream CL**. Majors (`USDC/WETH/cbBTC`) have 0 bps override margin. |
| **2** | **UniswapX Open & Post-Exclusivity Multi-Hop Split Filling** | Reactor `executeWithCallback` ($0.00 float; decays from `startAmount` down to `outputs[i].minAmount` over `curve.relativeBlocks`) | **Base Mainnet** (`0x832fe8ac` Tx `0xa1da7fbd...` **+$0.80 net** on `$7,989` USDC $\to$ cbBTC; Tx `0xa19d7f30...` **+$0.35 net**; `0xabc1e7a3` Tx `0xe43d252b...` **+$14.34 net** on `$60,000` notional) | **$0.12 – $14.34 / fill** on 0.2s Base blocks | Requires decoding **`outputs[i].minAmount`** (not `endAmount`) and `curve.relativeBlocks`, striking at `decayStartBlock + 1..2` (`idx <= 3`), and splitting across **Uniswap v4 + `cbETH` + `EURC` / `WETH`** multi-hop hubs. |
| **3** | **Morpho Blue Zero-Capital Callback Liquidation (`onMorphoLiquidate`)** | `MorphoBlue.liquidate` callback sends `seizedAssets` collateral to liquidator **before** pulling `repaidAssets` debt (0-bps fee, no `flashLoan` call needed) | **Base Mainnet** (`0x5dca64f3` Tx `0xec18f2c5...` **+$12.59 net** at `idx=2`; `0x78f4a127` Tx `0xd36ce619...` **+$1.01 net**; `0xd12810b1` via Atlas SVR Tx `0x7229ec8d...` **+$46.85 gross / +$18.97 net**) | **$1.01 – $18.97 / liquidation** on non-SVR or SVR-solver markets | Must pass **one of `seizedAssets` or `repaidShares` as `0`**, precompute oracle trigger thresholds in memory, filter out dust (`debtUsd >= $5.00`), and enforce `minProfit` on-chain. **Anti-pattern caught today:** retail bot `0x163a6fbc` (`0xb0036cf1`) ran 18 dust liquidations (`$0.0019` debt) and pulled USDC from its own EOA to cover swap shortfalls! |
| **4** | **Official UniswapX Off-Chain RFQ Quoter Role (Exclusive Window)** | Same zero-capital `executeWithCallback` settlement contract (`UniswapXFlashFiller`), paired with an off-chain HTTPS quote server (`<500ms` SLA) | **Base (`94.9%` of fills)** & **Arbitrum (`98.2%` of fills)** (`0x225a38bc...`, `0xcb0c3e88...`, `0xdeadc0de...`) | Captures **95–98% of all order flow** before public decay starts | Requires registering with `quoters@uniswap.org` (5-fill Beta gate) so our `UniswapXFlashFiller` is stamped as `cosignerData.exclusiveFiller` during the 24–40 block exclusivity window. |
| **5** | **Non-Custodial Borrower Liquidation Shield & Flashloan Truth Kit (x402 / B2B)** | Borrower-signed EIP-712 / EIP-7702 session permission + 0-bps Morpho Blue flashloan deleverage | **Base & Arbitrum** (`DeFiWorkspaceExecutor7702.sol` + `defi-workspace` 5-stage critic & receipt reconciler) | Eliminates top-of-block PGA/SVR gas wars entirely; recurring fee share / x402 API revenue | Instead of racing SVR bundlers at `idx=2` after a borrower crosses `HF < 1.0`, our 7,369-borrower radar triggers borrower-authorized flash-deleverage at `HF = 1.02`, saving the borrower's 5–15% liquidation penalty and taking a protocol fee with $0.00 balance-sheet capital. |

---

## 4. Reusable Lessons Extracted for `nim-skill` & `nim-memory`

1. **`uniswapx-dutch-v3-minamount-and-curve-relativeblocks-20261124` (`provisional`, owner approval required for standing rules):**
   - *Mistake:* Reading `outputs[i].endAmount` and hardcoding `decayStartBlock + 25` on UniswapX `/v2/orders` `Dutch_V3` payloads caused `endOut` to fall back to `startAmount` (0 bps decay), because `Dutch_V3` schemas store the decayed floor in `outputs[i].minAmount` (and `input.maxAmount`) and the block duration in `outputs[0].curve.relativeBlocks`.
   - *Correction:* Always resolve `endOut = BigInt(out.endAmount ?? out.minAmount ?? out.startAmount)`, `inEnd = BigInt(inp.endAmount ?? inp.maxAmount ?? inp.startAmount)`, and `decayBlocks = out.curve?.relativeBlocks?.at(-1) ?? 25`.
2. **`morpho-liquidation-inner-caller-and-dust-shortfall-20261124` (`provisional`, owner approval required for standing rules):**
   - *Mistake:* (1) Reconciling Morpho Blue liquidation receipts using only `{tx.from, tx.to}` missed profits retained or unwrapped (`WETH9.withdraw`) by the inner solver contract (`Liquidate` event `topic[2]` `caller`) when routed through a bundler (`0x583dcfef...`). (2) Retail liquidator `0x163a6fbc...` (`0xb0036cf1...`) executed 18 Balancer-flashloaned liquidations on `$0.0019` dust positions without an on-chain `minProfit` revert, pulling USDC from its own EOA to cover swap shortfalls.
   - *Correction:* Always include `Liquidate.caller` (`topic[2]`) in `holders` during receipt reconciliation, filter `debtUsd >= $5.00`, and enforce `minProfit >= minProfitRaw` inside the EVM callback.
