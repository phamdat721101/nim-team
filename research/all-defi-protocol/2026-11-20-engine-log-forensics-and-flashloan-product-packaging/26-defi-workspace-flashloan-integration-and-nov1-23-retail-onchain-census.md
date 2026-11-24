# 26 — AI-Native DeFi Workspace Flashloan Integration & Nov 1–23 On-Chain Retail Profit Census

**Date:** 2026-11-23 · **Chains Audited:** Base (`eip155:8453`, blocks up to `#61318034`) & Arbitrum One (`eip155:42161`, blocks up to `#526869950`) · **Workspace Policy:** `LEVEL_1_DRAFT` (`SIMULATE`, policy hash `9004b874b99d1001697b386fb992726f18a1f4fbd63e7011db439d33c3caee50`)

---

## 1. Executive Summary

1. **AI-Native DeFi Workspace Latest Upgrade Analyzed ([`11-current-workspace-walkthrough.md`](../2026-11-22-ai-native-defi-workspace-spec/11-current-workspace-walkthrough.md), [`12-current-workspace-evidence.json`](../2026-11-22-ai-native-defi-workspace-spec/12-current-workspace-evidence.json)):**
   - The `defi-workspace/` package enforces a deterministic 5-stage pipeline (`evaluateIntent`: Stage 1 `decode` $\to$ Stage 2 `finality` $\to$ Stage 3 `solve` $\to$ Stage 4 `simulate` $\to$ Stage 5 `critic`), an append-only `StateStore` (`state/traces/*.jsonl`, `state/ledger.jsonl`, `state/sim-ledger.jsonl`), an `SlaMonitor` circuit breaker (`max_consecutive_reverts: 2`, `$5.00` daily gas/AI budget), a canonical receipt reconciler (`reconcileTx` / `reconcile`), and an universal RPC/SDK simulation guard (`sim/guard.ts`, `sim/mode.ts`) covering all **68 of 68** value-moving scripts.
2. **Workspace Pattern Applied to the Flashloan Engine ([`dex-arbitrage-scanner.ts`](../../../scripts/lib/dex-arbitrage-scanner.ts), [`unified-alpha-engine.ts`](../../../scripts/unified-alpha-engine.ts), [`uniswapx-order-decode.ts`](../../../scripts/lib/uniswapx-order-decode.ts), [`uniswapx.ts`](../../../defi-workspace/mcp-server/src/adapters/uniswapx.ts)):**
   - **On-Chain EVM `minProfit` Enforcement (Stage 4):** Replaced `minProfit: 1n` (1 wei) + spot-tick multiplication (`flashNotionalUsd * opp.netBps`) in `DexArbitrageScanner` with true raw-unit profit floors (`50,000` raw = `$0.05 USDC/USDT` for 6-dec tokens; `20,000,000,000,000` wei = `0.00002 WETH` $\approx \$0.056$ for 18-dec WETH) passed directly into `TriangularParams.minProfit` during `simulateContract`. Stage 4 now rejects phantom tick-gap spreads inside the EVM (`InsufficientProfit(0, 50000)` / `InsufficientProfit(0, 20000000000000)`).
   - **5-Stage `EpisodicTrace` + `SlaMonitor` + `reconcileTx` Loop Closed:** Wired `recordWorkspaceDexTrace` and `recordWorkspaceUniswapXTrace` into `dex-arbitrage-scanner.ts` and `unified-alpha-engine.ts`, routed DEX arbitrage execution hashes into `bookOnReceipt` (`reconcileTx`), and connected `bookOnReceipt` to `StateStore.appendLedger` and `SlaMonitor.ingestReceipt` (closing the exact telemetry gap noted in `11-current-workspace-walkthrough.md` §"What each record proves").
   - **UniswapX V3 `OrderInfo.deadline` Decoder (`decodeOrderDeadline`):** Live `2026-11-23.jsonl` traces exposed that the public UniswapX `/v2/orders` JSON omits top-level `deadline` on Dutch V3 orders, causing `normalizeUniswapXOrder` to set `fillDeadlineMs = 0` (`S2:RUNWAY_LT_MIN`). Added `decodeOrderDeadline(encodedOrder)` in `scripts/lib/uniswapx-order-decode.ts` (reading Word 11 of `OrderInfo` inside `encodedOrder`), restoring live Stage 2 runway calculation while keeping all **40/40** unit tests passing.
3. **Complete 23-Day On-Chain Retail / Non-Quoter Profit Census (Nov 1 – Nov 23, 2026, All Days Until Now):**
   - Audited **14,353** on-chain UniswapX V2 Dutch Reactor `Fill` events across **Base (11,073 fills)** and **Arbitrum One (3,280 fills)** from **2026-11-01 00:00Z through 2026-11-23 17:05Z**, plus today's (`2026-11-23`) real-time on-chain **Morpho Blue `Liquidate`** events on Base (`#61008122..#61315350`) and Arbitrum (`#526649902..#526868031`), verified with `defi-workspace`'s `reconcileTx`.
   - **Today (`2026-11-23`) Real-Time On-Chain Retail Results:**
     - **Base UniswapX Non-Quoters Today:** **21 fills**, **+$39.34 gross**, **$13.14 gas**, **+$26.20 net profit** (led by pure non-quoter `0xabc1e7a3...` capturing **+$34.62 net** in a single zero-capital override fill `0xf6d399bf...` on long-tail token `0x590830...` $\to$ USDC via CL + Uniswap v4 split routing, and non-quoter `0x832fe8ac...` capturing **+$0.80 net** on `$7,989 USDC` $\to$ `cbBTC` in `0xa1da7fbd...`).
     - **Base Morpho Blue Zero-Capital Callback Liquidations Today:** **3 liquidations** (`0` on Arbitrum); top independent liquidator `0x5dca64f3...` (`0xec18f2c5...`, Block `#61143977`) used `onMorphoLiquidate` callback ($0.00 capital, no flashloan event needed) to seize `0.049097 WETH`, swap on UniV3 for `84.53 USDC`, repay `68.86 USDC`, and pocket **+$12.46 net cash profit** after `$3.20` priority gas.
   - **All 23 Days (Nov 1 – Nov 23) Cumulative Totals:**
     - **Base UniswapX:** **11,073 total fills** $\to$ **560 reachable fills (5.06%)** $\to$ **294 non-quoter fills** netting **+$500.83 USD** (+$465.18 in Nov 1–6 during 2s-block gas auctions; +$35.65 across Nov 7–23 after 0.2s blocks, of which **+$19.54** was on Nov 21 and **+$26.20** was today Nov 23).
     - **Arbitrum UniswapX:** **3,280 total fills** $\to$ **59 reachable fills (1.80%)** $\to$ **7 non-quoter fills** netting **-$0.77 USD** (0 profitable non-quoter fills all month; only quoter `0xdeadc0de...` netted +$6.68 across 11 reachable fills, including +$0.60 today in `0x4ce275ca...`).

---

## 2. How the AI-Native DeFi Workspace Pattern Connects to the Flashloan Engine

```text
Live Pool / Order Poller (unified-alpha-engine.ts)
  ├── Lane 5: DexArbitrageScanner (Base 0x68c850... / Arb 0xb1aAc2...)
  │     ├── S1-S2: Validate pair, tokens, venues
  │     ├── S3: Compute on-chain raw profit floor (minProfitRaw = $0.05 in flashToken units)
  │     ├── S4: Concurrent simulateContract(executeTriangularArbitrage({ ..., minProfit: minProfitRaw }))
  │     │     └── Reverts inside EVM with InsufficientProfit(actualProfit, minProfit) if post-impact surplus < $0.05
  │     ├── S5: recordWorkspaceDexTrace() -> checks HALT, policyHash lock, allowed_targets -> StateStore.appendTrace()
  │     └── Execution: writeContract() -> [SIM-GUARD at L1 / RPC at L3+DW_EXECUTION=live] -> bookOnReceipt(reconcileTx)
  │
  └── Lane 6: UniswapXFillerService + Workspace 5-Stage Pipeline
        ├── normalizeUniswapXOrder() (with decodeOrderDeadline + decodeExclusivityOverrideBps from encodedOrder)
        ├── evaluateIntent() (S1 decode -> S2 finality -> S3 solve -> S4 simulate -> S5 symbolicCritic)
        ├── StateStore.appendTrace() + SlaMonitor.ingestTrace() -> defi-workspace/state/traces/2026-11-23.jsonl
        └── Execution: processOrder() -> bookOnReceipt(reconcileTx) -> StateStore.appendLedger() + SlaMonitor.ingestReceipt()
```

### Verification of Workspace Guardrails & Live Engine Traces

| Check | Command / File | Result |
| :--- | :--- | :--- |
| **Workspace Typecheck & Tests** | `cd defi-workspace && npm run typecheck && npm test` | **PASS (40 / 40 fixtures)** |
| **Static Sim-Guard Coverage** | `cd defi-workspace && npm run ws:sim-coverage` | **68 / 68 value-moving scripts guarded** |
| **Scripts Typecheck** | `cd scripts && npx tsc --noEmit` | **PASS (0 errors)** |
| **Live Engine Trace Emission** | [`defi-workspace/state/traces/2026-11-23.jsonl`](../../../defi-workspace/state/traces/2026-11-23.jsonl) | Emitting 5-stage `process` (DEX flashloan arb) and `uniswapx` traces in real time |
| **Pinned Core Source Integrity** | `12-current-workspace-evidence.json` (15 core SHA-256 digests) | **15 / 15 unchanged** |

---

## 3. All Days Until Now (Nov 1 – Nov 23, 2026): Day-by-Day On-Chain Census

### 3.1 Base Mainnet (`eip155:8453`) — UniswapX V2 Reactor (`0x000000008a8330b5d1f43a62bf4c673a49f27ba0`)

| Date (UTC) | Total Fills | Exclusive Quoter | Undecoded (`0xcb0c3e88`) | Override (+25 bps) | Open | Post-Excl | All Reachable Net ($) | Non-Quoter Fills | Non-Quoter Gross ($) | Non-Quoter Gas ($) | Non-Quoter Net ($) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **2026-11-01** | 309 | 173 | 122 | 9 | 3 | 2 | -$5.69 | 8 | +$8.30 | $12.66 | -$4.36 |
| **2026-11-02** | 403 | 224 | 122 | 6 | 3 | 48 | +$68.44 | 41 | +$609.52 | $508.28 | **+$101.24** |
| **2026-11-03** | 413 | 239 | 147 | 8 | 1 | 18 | +$14.20 | 15 | +$72.39 | $50.67 | **+$21.72** |
| **2026-11-04** | 467 | 244 | 197 | 7 | 8 | 11 | +$2.01 | 10 | +$100.53 | $64.60 | **+$35.93** |
| **2026-11-05** | 522 | 321 | 166 | 14 | 7 | 14 | +$172.12 | 13 | +$499.32 | $299.78 | **+$199.54** |
| **2026-11-06** | 458 | 271 | 170 | 7 | 2 | 8 | +$105.40 | 5 | +$121.55 | $10.44 | **+$111.11** |
| **2026-11-07** | 290 | 170 | 106 | 6 | 1 | 7 | -$6.87 | 6 | +$5.09 | $6.25 | -$1.16 |
| **2026-11-08** | 281 | 165 | 86 | 10 | 5 | 15 | -$6.09 | 8 | +$4.46 | $6.02 | -$1.56 |
| **2026-11-09** | 453 | 332 | 107 | 8 | 2 | 4 | -$2.85 | 4 | +$1.86 | $2.94 | -$1.09 |
| **2026-11-10** | 493 | 346 | 130 | 6 | 5 | 6 | -$1.21 | 6 | +$7.10 | $5.06 | +$2.04 |
| **2026-11-11** | 353 | 227 | 111 | 3 | 6 | 6 | +$6.85 | 9 | +$13.76 | $5.43 | +$8.33 |
| **2026-11-12** | 541 | 388 | 126 | 8 | 8 | 11 | -$1.12 | 20 | +$10.09 | $10.86 | -$0.77 |
| **2026-11-13** | 706 | 543 | 141 | 8 | 6 | 8 | +$5.35 | 11 | +$10.93 | $6.02 | +$4.92 |
| **2026-11-14** | 692 | 568 | 100 | 12 | 8 | 4 | +$9.81 | 9 | +$2.54 | $1.61 | +$0.93 |
| **2026-11-15** | 495 | 398 | 77 | 9 | 9 | 2 | +$0.65 | 8 | +$2.73 | $1.57 | +$1.16 |
| **2026-11-16** | 391 | 295 | 87 | 5 | 2 | 2 | -$6.57 | 6 | +$5.02 | $11.54 | -$6.53 |
| **2026-11-17** | 430 | 310 | 89 | 10 | 14 | 7 | -$12.01 | 20 | +$7.87 | $20.24 | -$12.36 |
| **2026-11-18** | 461 | 363 | 86 | 6 | 4 | 2 | +$1.60 | 3 | +$0.78 | $0.48 | +$0.29 |
| **2026-11-19** | 507 | 379 | 109 | 7 | 9 | 3 | -$2.62 | 12 | +$2.17 | $4.03 | -$1.86 |
| **2026-11-20** | 986 | 709 | 230 | 14 | 14 | 19 | -$19.00 | 30 | +$15.06 | $16.51 | -$1.45 |
| **2026-11-21** | 703 | 516 | 147 | 7 | 13 | 20 | +$17.49 | 22 | +$25.62 | $6.08 | **+$19.54** |
| **2026-11-22** | 342 | 236 | 94 | 7 | 2 | 3 | +$0.38 | 7 | +$1.88 | $2.86 | -$0.98 |
| **2026-11-23 (Today)** | **377** | **267** | **79** | **12** | **7** | **12** | **+$25.17** | **21** | **+$39.34** | **$13.14** | **+$26.20** |
| **23-Day Total** | **11,073** | **7,684** | **2,829** | **189** | **139** | **232** | **+$365.45** | **294** | **+$1,567.91** | **$1,067.07** | **+$500.83** |

### 3.2 All Base Reachable Fillers Ranked (Nov 1 – Nov 23, 2026)

| Filler Contract | Role | Reachable Fills | Override | Open | Post-Excl | Notional ($) | Gross ($) | Gas ($) | Net Profit ($) | Wins | Zero-Capital Ratio |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `0xabc1e7a3b4b3d58684ea9d6329d281b50f850202` | **NON-QUOTER** | 208 | 62 | 46 | 100 | $373,523 | $1,050.10 | $630.36 | **+$419.74** | 146 | 199 / 208 (95.7%) |
| `0xb75340297f3240b4ade6cb29448567f309759a20` | **NON-QUOTER** | 15 | 0 | 1 | 14 | $125,316 | $504.32 | $305.90 | **+$198.42** | 12 | 15 / 15 (100%) |
| `0xdeadc0de0000e54725ad1bf220324717043e02bf` | QUOTER | 31 | 22 | 5 | 4 | $8,727 | $20.58 | $2.59 | **+$17.99** | 18 | 31 / 31 (100%) |
| `0x9115a363c1fb0617ac07a2376fbc6ed24fe9ff69` | QUOTER | 4 | 0 | 4 | 0 | $23,496 | $9.67 | $1.19 | **+$8.48** | 4 | 4 / 4 (100%) |
| `0x832fe8ac3cc247115eb9c3d20ea84e76021da828` | **NON-QUOTER** | 15 | 5 | 8 | 2 | $18,543 | $10.80 | $8.84 | **+$1.96** | 13 | 15 / 15 (100%) |
| `0x00000000000ba9cd9f5175108141a82b6c24d727` | **NON-QUOTER** | 3 | 0 | 1 | 2 | $1,751 | $2.71 | $0.84 | **+$1.87** | 3 | 3 / 3 (100%) |
| `0xbc7895424acb111b74527151cde2635e640b3dfd` | **NON-QUOTER** | 25 | 2 | 5 | 18 | $60,217 | $0.00 | $104.61 | -$104.61 | 0 | 25 / 25 (100%) |
| `0x9b824dd3ec24280e40ef43015ccf3073bf4cc7a9` | QUOTER | 201 | 83 | 46 | 72 | $668,575 | $0.01 | $112.26 | -$112.25 | 0 | 197 / 201 (98.0%) |

---

## 4. Deep-Dive: How Retail / Independent Non-Quoters Made Money Today (`2026-11-23`)

Using `defi-workspace`'s canonical [`reconcileTx`](../../../defi-workspace/mcp-server/src/control-plane/reconcileTx.ts) (with live Chainlink ETH/USD `$1,758.92`), we verified the exact token deltas and gas costs of today's (`2026-11-23`) top retail zero-capital transactions on Base:

### 4.1 Playbook A: Zero-Capital Exclusivity Override (+25 bps) on Long-Tail Token via CL + Uniswap v4 Split (`+$34.62 Net` in 1 Tx)
- **Transaction:** Base Tx `0xf6d399bf2d77a8be0b8c00f15b387833368d8bc04c85625e17ea46d538439445` (Block `#61095927`, `2026-11-23`)
- **Operator:** Non-quoter callback contract `0xabc1e7a3b4b3d58684ea9d6329d281b50f850202`, triggered by EOA `0x6b6a4d9478f65b04116d2078d95ab800017ea23a`
- **Classification:** `OVERRIDE` (`dblk = -22`: executed 22 blocks **before** `decayStartBlock`, paying the `+25 bps` exclusivity override premium to preempt the exclusive RFQ quoter).
- **Step-by-Step On-Chain Execution (`$0.00` Upfront Capital):**
  1. Calls UniswapX V2 Reactor `executeWithCallback`. The reactor transfers `2,637,151.6065` units of long-tail token `0x590830dfdf9a3f68afcdde2694773debdf267774` from swapper `0xed3c678f...` to `0xabc1e7a3...`.
  2. Inside `reactorCallback`, `0xabc1e7a3...` forwards the tokens to its custom multi-venue router `0x8f10b468b06c6fd214b65f87778827f7d113f996`, which splits the sell order across two venues to minimize price impact:
     - **CL Pool `0xe9eed359...`:** swaps `1,482,758.20` tokens $\to$ **`67.754339 USDC`**
     - **Uniswap v4 `PoolManager` (`0x498581ff718922c3f8e6a244956af099b2652b2b`):** executes two v4 hook/pool swaps (`1,030,437.26` + `123,956.14` tokens) $\to$ **`44.814802 USDC` + `5.153493 USDC`**
     - **Total Gross Output:** **`117.722634 USDC`** (`117,722,634` raw).
  3. Pays swapper `0xed3c678f...` the required override output: **`81.866010 USDC`** (`81,866,010` raw).
  4. Sweeps the exact surplus **`35.856624 USDC`** (`35,856,624` raw) to EOA `0x6b6a4d94...`.
  5. **`defi-workspace` `reconcileTx` Verification:**
     - `tokenDeltas`: `[{"asset": "eip155:8453/erc20:0x833589fcd6edb6e08f4c7c32d4f71b54bda02913", "raw": "35856624"}]`
     - `priceSource`: `"peg"`
     - `realizedNetUsd`: **`+$34.6199 USD`** (after `$1.2367` gas at Chainlink ETH `$1,758.92`).

### 4.2 Playbook B: Zero-Capital Open Order Multi-Hop Split Across Uniswap v4 + cbETH + EURC (`+$0.80 Net`)
- **Transaction:** Base Tx `0xa1da7fbdecc02dd67d53f8677c959e6775dd1d29a681dc10dd95baea563a1246` (Block `#61264441`, `2026-11-23`)
- **Operator:** Non-quoter filler `0x832fe8ac3cc247115eb9c3d20ea84e76021da828` (EOA `0x2d7823c6...`)
- **Classification:** `OPEN` (`dblk = +1`, `$7,989.00 USDC` $\to$ `cbBTC`)
- **Mechanism:** Receives `7,989.00 USDC` via callback and routes through router `0xd4591431...` across **Uniswap v4 `PoolManager` (`0x498581ff...`)**, **WETH $\to$ cbETH (`0x2Ae3F1...`) $\to$ cbBTC**, and **USDC $\to$ EURC (`0x60a3e35...`) $\to$ cbBTC**, retaining surplus `cbBTC` worth **+$1.2008 gross** (**+$0.8030 net** after `$0.3979` gas).

### 4.3 Playbook C: Zero-Capital Morpho Blue Callback Liquidation (`+$12.46 Net` in 1 Tx)
- **Transaction:** Base Tx `0xec18f2c5d5f38e486dd3569e1b2a94d066ea5177a4e8bcc5ba46cd67b15c1e7b` (Block `#61143977`, `2026-11-23`)
- **Operator:** Independent liquidator `0x5dca64f3495cf6ba7742ef972615f9a506eac8ac` (EOA `0x5ec2326a...`)
- **Mechanism:** Calls `MorphoBlue.liquidate` with `onMorphoLiquidate` callback data ($0.00 upfront capital, no external flashloan required). Seizes `0.04909767 WETH`, swaps on Uniswap v3 WETH/USDC 500 pool (`0xd0b53d92...`) for `84.529204 USDC`, repays `68.859951 USDC` to Morpho Blue, and retains **`+15,669,253` raw USDC (`+$15.6693`)**.
- **`defi-workspace` `reconcileTx` Verification:** `realizedNetUsd: "+$12.4646"` (`priceSource: "peg"`, gas `$3.2046`).

---

## 5. Actionable Takeaways for Our Workspace & Engine

1. **Why `0xabc1e7a3` and `0x832fe8ac` Win Reachable UniswapX Orders Today:**
   - Every profitable non-quoter fill today routed through **Uniswap v4 `PoolManager` (`0x498581ff718922c3f8e6a244956af099b2652b2b` on Base)** combined with CL pools and multi-hop intermediates (`cbETH`, `EURC`, long-tail meme/AI tokens).
   - Adding Uniswap v4 `PoolManager` quoting and multi-hop split routing into `EvmMarket.quote` / `UniswapXFillerService.buildSwapCandidates` is the #1 technical unlock for non-quoter override fills on Base.
2. **Enforce On-Chain `minProfit` in Stage 4 Simulation:**
   - Passing `minProfit: minProfitRaw` (`$0.05` in raw `flashToken` units) directly into `executeTriangularArbitrage` ensures that neither `simulateContract` nor a live transaction can ever pass on a phantom spot-tick gap.
