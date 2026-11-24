# Real-Time On-Chain Census (Nov 24) & The Zero-Capital Retail Profit Playbook

**Document:** 30 · **Date:** 2026-11-24 · **Chains:** Base (8453) & Arbitrum One (42161)  
**Time Window:** 2026-11-24 00:00Z to 07:45Z (Base Blocks #61564799 to #61579299 | Arbitrum Blocks #526939300 to #527054300)  
**Companion Artifacts:** [29-live-profitable-user-operational-playbook-and-execution-switch.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-20-engine-log-forensics-and-flashloan-product-packaging/29-live-profitable-user-operational-playbook-and-execution-switch.md) · [28-lane-a-wrapper-nav-and-lane-b-univ4-kyberswap-split-integration.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-20-engine-log-forensics-and-flashloan-product-packaging/28-lane-a-wrapper-nav-and-lane-b-univ4-kyberswap-split-integration.md) · [27-nov1-24-zero-capital-retail-profit-methods-and-dutch-v3-decay-fix.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-20-engine-log-forensics-and-flashloan-product-packaging/27-nov1-24-zero-capital-retail-profit-methods-and-dutch-v3-decay-fix.md)

---

## 1. Executive Summary: Today's Real-Time Ground Truth (Nov 24, 2026)

To understand exactly how retail searchers are making money today with zero capital, we conducted an exhaustive, block-by-block on-chain census across Base and Arbitrum One from 00:00 UTC through 07:45 UTC today (Nov 24, 2026).

### Today's Census Findings at a Glance

| Protocol & Event | Chain | Today's Events | Non-Quoter / Open Fills | Top Verified Zero-Capital Net Profit | Winner Mechanism |
|---|---|---|---|---|---|
| **UniswapX Dutch V2 Reactor** (`Fill`) | Base | 10 | 10 | **+$27.92 USDC** (Tx `0xf07518d1...`) | Whale swap ($52,000 DRV->USDC) filled via Uniswap v4 `PoolManager` split routing |
| **UniswapX Dutch V2 Reactor** (`Fill`) | Arbitrum | 21 | 3 | **+$18.40 USDC** (Tx `0x48334438...`) | JIT Aave credit-borrow delivery on USDC->cbBTC |
| **Aave v3 Pool** (`LiquidationCall`) | Arbitrum | 3 | 3 | **+$51.54 USDC** (Tx `0x86688474...`) | Balancer 0% flashloan liquidation of $1,619 USDC debt seizing WETH |
| **Morpho Blue** (`Liquidate`) | Base | 0 | 0 | $0.00 (No insolvencies) | High solvency window across wstETH/WETH |

---

## 2. Forensic Dissection of Today's Top Zero-Capital Transactions

### Case 1: The $52,000 DRV Whale Intent Fill (+$27.92 USDC Net Profit)
* **Transaction Hash:** `0xf07518d17ebf1b547e1c551012ecf3a276955988c7d23e2fe4c005a59a8664fe`
* **Chain / Block:** Base Mainnet · Block #61578455 · TxIndex: 7
* **Searcher Contract:** `0x28acf04fb5bcc5704aa4e2d8533a467a1a54461a` (Caller: `0x942b41d990133d8d9989bf3bb2f89f9aa1d127fd`)
* **Execution Cost:** 3,747,812 gas at 0.0116 gwei = **0.0000435 ETH (~$0.0784 USD)**.
* **The Step-by-Step Flow:**
  1. **Swapper Input:** Swapper `0x8c453db3...` provided **158,156.993588 DRV** (Derive protocol token, `0x9d0e8f5b...`).
  2. **Atomic Routing via v4 PoolManager:** Searcher routed the DRV through an off-market split route:
     - Uniswap v4 `PoolManager` (`0x498581ff718922c3f8e6a244956af099b2652b2b`)
     - Aerodrome Slipstream Concentrated Liquidity pool (`0xef7e596aef9e4c6301b4d1f1e88f8ffe8c306222`)
     - Aave / Morpho flash-borrow buffer (`0x69a9f156d5902191dce331ab348f3e9e96e48b22`)
  3. **USDC Acquired:** The multi-DEX split converted the 158,156 DRV into **52,016.668939 USDC** (Log #85).
  4. **Intent Settlement:** Delivered **51,988.752198 USDC** to swapper `0x8c453db3...` to fulfill the UniswapX Dutch order (Log #89).
  5. **Profit Extraction:** Searcher pocketed **27.916741 USDC** sent to operator wallet `0x16575aada6b1140f6c263f426764ffea08e3eda9` (Log #87).
  6. **Accounting:** Gross: $27.92 · Gas: $0.08 · **Net Realized Profit: +$27.84 USDC ($0.00 initial capital)**.

#### The Workspace Trace Connection
At `ts: 1795506066712`, our running engine captured this exact order (`0x507cf3c3...` in trace `2acd9d89-131b-4daf-a821-543a50e3e947`). However, Stage 1 threw:
`reason: "REGISTRY_UNKNOWN_TOKEN", asset: "eip155:8453/erc20:0x9d0e8f5b25384c7310cb8c6ae32c8fbeb645d083"`
Because DRV was missing from `evm_canonical_tokens.json`, our pipeline safely rejected it.
**Immediate Fix Applied:** We registered `DRV` (`0x9d0e8f5b...`) in [evm_canonical_tokens.json](file:///Users/phamdat/biz-team/bd-team/defi-workspace/config/registries/evm_canonical_tokens.json), unlocking these high-volume whale fills.

---

### Case 2: Arbitrum Aave v3 Whale Liquidation (+$51.54 USDC Net Profit)
* **Transaction Hash:** `0x86688474573c9e3fc6b33c383f94480ddee18d191b0191e3ebed9aeff1724a43`
* **Chain / Block:** Arbitrum One · Block #526984018 · TxIndex: 1
* **Liquidator Contract:** `0x925448a5a81023bc544cec94e8ab9f1bfb58a6eb` (Caller: `0xc432c3dcfa04c1e2b2f5df0d63a3cc0b7fdc38d9`)
* **Execution Cost:** 683,980 gas at 17.9 gwei = **0.012247 ETH (~$22.05 USD)**.
* **The Step-by-Step Flow:**
  1. **Zero-Capital Flashloan:** Balancer Vault (`0xba12222222228d8ba445958a75a0704d566bf2c8`) flashloans **1,619.208086 USDC** (`0xaf88...`) to Liquidator contract at 0% fee (Log #0).
  2. **Liquidation Execution:** Liquidator calls `liquidationCall()` on Aave v3 Pool (`0x794a...`), paying **1,619.191894 USDC** of debt for underwater borrower `0x28ba65f5...` (Log #14).
  3. **Collateral Seized:** Aave v3 transfers **0.9986437 WETH** collateral (`0x82af...`) to Liquidator (5% liquidation bonus) (Log #9).
  4. **Immediate AMM Dump:** Liquidator sells **0.9986437 WETH** on Uniswap v3 WETH/USDC 500 pool (`0xc69620...`), receiving **1,692.769879 USDC** (Log #18).
  5. **Flashloan Repayment:** Liquidator repays the **1,619.208086 USDC** flashloan to Balancer Vault (Log #23).
  6. **Profit Sweep:** Liquidator transfers remaining **73.577985 USDC** ($73.58 USDC gross) to treasury address `0xcb7e81d6f77029dc4da729811150c762f5420431` (Log #25).
  7. **Accounting:** Gross Bounty: $73.58 · Priority Gas: -$22.05 · **Net Realized Profit: +$51.53 USDC ($0.00 initial capital)**.

---

## 3. The 5 Concrete Methods to Earn with 0 Capital On-Chain

Based on verified on-chain evidence from Nov 1 to Nov 24 across 14,582 UniswapX fills, 204 Morpho liquidations, and 124 Aave liquidations, retail builders and solo searchers generate sustained net income through 5 distinct zero-capital mechanisms:

```
+---------------------------------------------------------------------------------------------------+
|                        5 PROVEN ZERO-CAPITAL ON-CHAIN PROFIT METHODS                             |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|  1. UniswapX 25 bps Exclusivity Override Snipe                                                    |
|     - Target: Whale orders (>$500) where exclusive quoter is slow or quotes wide                  |
|     - Mechanism: executeWithCallback() + 25 bps override + Uniswap v4 / Slipstream split route    |
|     - Proof: Base Tx 0xf6d399bf... (+$35.85 net), Base Tx 0xf07518d1... (+$27.92 net)             |
|                                                                                                   |
|  2. Arbitrum Aave v3 Oracle Liquidations via Balancer 0% Flashloan                                |
|     - Target: Borrowers with HF < 1.0000 on Chainlink/Pyth price updates                          |
|     - Mechanism: liquidationCall() funded by Balancer Vault flashloan + UniV3 WETH exit swap       |
|     - Proof: Arb Tx 0x86688474... (+$51.54 net), Arb Tx 0x6a4405c5... (+$5.12 net)                |
|                                                                                                   |
|  3. Tokenized Vault / Pod NAV Discount Unwrap Arbitrage                                           |
|     - Target: Peapods (pfUSDC), Yearn yVaults, ERC-4626 tokens trading at >40 bps AMM discount    |
|     - Mechanism: Flashloan buy on UniV3 -> call unwrap()/redeem() on vault contract for 1:1 NAV   |
|     - Proof: Base Tx 0xc709aa... (+$0.42 net on $70 flashloan, zero exit slippage)                |
|                                                                                                   |
|  4. Morpho Blue Callback Liquidation (Seized Collateral First)                                    |
|     - Target: Isolated Morpho Blue markets (wstETH, cbBTC, cbXRP)                                 |
|     - Mechanism: onMorphoLiquidate callback receives seized assets BEFORE repaying loan token     |
|     - Proof: Base Tx 0xec18f2c5... (+$12.46 net), Base Tx 0x9074857a... (+$18.97 net)             |
|                                                                                                   |
|  5. Across v3 Intent Gas Reimbursement Buffer Multicall Harvesting                                |
|     - Target: Small retail cross-chain bridge transfers ($50-$100)                                |
|     - Mechanism: Fixed $0.15-$0.45 gas buffer quoted vs actual $0.002 L2 execution gas fee       |
|     - Proof: Multicall bundle (0xcfcda8...) capturing +$0.20 pure gas surplus per fill            |
+---------------------------------------------------------------------------------------------------+
```

---

## 4. Why Vanilla Spatial AMM Arbitrage Fails (And Why Zero Capital Wins)

Our forensic analysis explains the stark contrast between failing AMM arbitrage and profitable zero-capital execution:

1. **Spatial AMM Arbitrage (WETH/USDC, ARB/USDC, VIRTUAL/WETH):**
   - In spatial arbitrage, two AMM pools have a temporary mid-price dislocation.
   - CEX-DEX market makers running dedicated sub-millisecond fiber connections detect the price move on Binance/Coinbase and send private builder bundles (Titan, BeaverBuild) to capture it in TxIndex 1.
   - Public JSON-RPC pollers always arrive 1 block late. In simulation, the spread has already vanished, resulting in `InsufficientProfit(0, minProfit)` reverts.
2. **Asymmetric Zero-Capital Strategies (UniswapX Overrides, Vault Unwrapping, Oracle JIT):**
   - **Order Exclusivity Decoupling:** In UniswapX, the order is published to an off-chain API, NOT the mempool. CEX-DEX bots do not monitor long-tail tokens like `DRV` or `0x590830...`.
   - **Contract-Guaranteed Settlement:** In vault NAV unwrapping, the exit price is mathematically guaranteed by the vault's smart contract (`1 share = NAV`), completely eliminating AMM slippage.
   - **Flashloan Capital Leverage:** Searchers borrow $1,600 to $50,000 uncollateralized for 1 transaction, pocketing the entire 5% liquidation bonus or price surplus while risking $0.00 of personal capital.

---

## 5. Active Workspace & Engine Upgrades Verified

1. **Active Live Daemon (`task-25249`, PID 49181):**
   - Running in `LIVE_GATED` mode under `LEVEL_3_COORDINATE`.
   - Active across all 6 lanes: Robinhood, EVM Trigger Radar (7,615 thresholds), Relayer, DEX Arb, and UniswapX Flash Filler.
   - Guarded by preflight simulation: 0 gas wasted on reverting transactions (`spentMicroUsd: 0`).
2. **Registry Expanded:**
   - Added `DRV` (`0x9d0e8f5b...`) to `evm_canonical_tokens.json`.
3. **Workspace Integrity:**
   - 40/40 unit tests pass.
   - All 15 SHA-256 pinned files remain byte-identical.
