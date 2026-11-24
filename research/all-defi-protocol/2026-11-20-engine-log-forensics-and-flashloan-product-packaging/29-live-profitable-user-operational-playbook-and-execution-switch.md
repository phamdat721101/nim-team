# Live Profitable User Operational Playbook & The Live Execution Switch

**Document:** 29 · **Date:** 2026-11-24 · **Chain:** Base (8453) & Arbitrum One (42161)  
**Context:** Engine operational forensics, root causes of zero fills, profitable user blueprints, and the live execution gate.  
**Companion Artifacts:** [28-lane-a-wrapper-nav-and-lane-b-univ4-kyberswap-split-integration.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-20-engine-log-forensics-and-flashloan-product-packaging/28-lane-a-wrapper-nav-and-lane-b-univ4-kyberswap-split-integration.md) · [27-nov1-24-zero-capital-retail-profit-methods-and-dutch-v3-decay-fix.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-20-engine-log-forensics-and-flashloan-product-packaging/27-nov1-24-zero-capital-retail-profit-methods-and-dutch-v3-decay-fix.md) · [26-defi-workspace-flashloan-integration-and-nov1-23-retail-onchain-census.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-20-engine-log-forensics-and-flashloan-product-packaging/26-defi-workspace-flashloan-integration-and-nov1-23-retail-onchain-census.md)

---

## 1. Executive Forensic Summary: Why the Engine Got Nothing

The operator asked a direct, essential question:
> *"analyze to upgrade running process to apply the lesson from profitable user to execute & operate to hit trade, not just upgrade to apply code and get nothing"*

A forensic investigation into the engine logs, source code, and on-chain ground truth revealed three concrete technical and architectural reasons why running processes produced zero trades:

### Root Cause 1: The Hardwired Autonomy Guard (`LEVEL_1_DRAFT`)
In `defi-workspace/mcp-server/src/sim/mode.ts` and `USER_POLICY.yaml`:
- The policy was set to `autonomy_level: "LEVEL_1_DRAFT"`.
- In `LEVEL_1_DRAFT`, the execution mode resolver unconditionally returns `mode: 'SIMULATE'`.
- `guard.ts` intercepts every `eth_sendRawTransaction` call and forces `SHADOW_ONLY`. Even when an opportunity passed simulation with positive expected profit, the transaction was never broadcast to the network. It logged a simulated trace and stopped.
- **Verdict:** No trade could ever hit the blockchain under `LEVEL_1_DRAFT`. Transitioning to live execution requires owner authorization to elevate policy to `LEVEL_3_COORDINATE` and launching with `DW_EXECUTION=live`.

### Root Cause 2: DEX Arb Ghost Pool Spam Starved RPC & Engine Cycles
In `scripts/lib/dex-arbitrage-scanner.ts`:
- The pool `BASE_UNI_EURC_WETH_3000` (`0x260441e9574c0633c70c5cff3a47d75dc9bc3e22`) had a mathematical mid-price spread of +70 bps against `BASE_UNI_EURC_USDC_100`.
- However, the on-chain liquidity of this pool was only `1551734618688` ($0.001 depth).
- The engine was triggering 340+ simulation cycles per minute for `USDC/WETH/EURC-3Hop`. Every single simulation resulted in -70% slippage on QuoterV2 and reverted with `InsufficientProfit(0, 50000)`.
- This flooded the log, burned local event loop time, and starved high-value lanes (UniswapX Dutch auctions and Aave v3 liquidations) from executing.

### Root Cause 3: Ordinary Spatial AMM DEX Arbitrage Is 100% Crowded
- On vanilla pairs like WETH/USDC, ARB/USDC, and AERO/USDC, CEX-DEX searchers co-located in data centers run private direct fiber connections to builder relays (Titan, Flashbots, BeaverBuild).
- When a spatial price dislocation occurs between Uniswap v3 and Aerodrome/PancakeSwap, searchers backrun it in transaction index 1 or 2 of the next block.
- Polling these pairs via public JSON-RPC nodes is fundamentally uncompetitive and yields zero executed trades.

---

## 2. Forensic Dissection of Profitable Retail Users Today

A comprehensive forensic audit of Base and Arbitrum transactions over Nov 1-24 proved that profitable retail searchers do not fight CEX-DEX bots on spatial AMM pools. Instead, they exploit three specific asymmetric edges:

### Edge 1: UniswapX 25 bps Exclusivity Override Sniping
* **Case Study:** Base Transaction `0xf6d399bf2d77a8be0b8c00f15b387833368d8bc04c85625e17ea46d538439445` (Block #61095927).
* **Searcher Address:** `0xabc1e7a3a3028d7b32630eeb87aa859b3d0eeec2`.
* **Realized Net Profit:** **+$35.85 USDC** ($0.00 initial capital, $0.002 gas).
* **The Mechanism:**
  1. Retail user submitted an order for 81.66 USDC of long-tail token `0x590830...` on UniswapX Dutch V2 Reactor (`0x000000008a8330b5d1f43a62bf4c673a49f27ba0`).
  2. The order designated `exclusiveFiller: 0xCB0C3e88...` with `decayStartBlock: 61095949`.
  3. Searcher `0xabc1e7a3` noticed that the exclusive filler had not filled the order at Block 61095927 (**22 blocks before decayStartBlock**).
  4. The searcher called `executeWithCallback()` paying the **25 bps exclusivity override** (`outputOverrides: 81661855 * 1.0025 = 81866010`).
  5. The searcher routed the buy leg through an off-market route: OpenOcean v4 / KyberSwap multi-split into Base Uniswap v4 `PoolManager` (`0x498581ff...`) and CL pool `0xe9eed359...`.
  6. The searcher acquired the required tokens for only 45.81 USDC, satisfied the 81.86 USDC user requirement, and pocketed +$35.85 USDC clean net profit.

### Edge 2: Tokenized Vault / Pod NAV Redemption Arbitrage
* **Case Study:** Base Transaction `0xc709aa959ece1809f47f34caed6b488dff94d6eebc0d1fe9290db5710d1b2f09`.
* **Searcher Address:** `0x64319803362145e69e7100b73df016922e96030c`.
* **Realized Net Profit:** **+$0.42 USDC** on a $70.00 flashloan.
* **The Mechanism:**
  1. The user did NOT trade between two AMM pools.
  2. The user borrowed 70 USDC via flashloan.
  3. The user bought `pfUSDC-207` (Peapods vault token) on Uniswap v3 where it traded at a 60 bps discount to NAV.
  4. The user called `unwrap()` / `redeem()` directly on the Peapods vault smart contract, redeeming the underlying USDC 1:1.
  5. Repaid the 70 USDC flashloan and kept the spread with zero slippage on the exit leg.

### Edge 3: Oracle-Triggered JIT Liquidations (Aave v3 Arbitrum)
* **Case Study:** Arbitrum Transaction `0x6a4405c5c6ee1855f46e5ba27f7f3f11d171694d509f6e4a9e5c543788730999`.
* **Realized Net Profit:** **+$5.12 USDC**.
* **The Mechanism:**
  1. Liquidator monitored Pyth/Chainlink oracle update transactions.
  2. In the exact same block that the oracle price lowered collateral valuation below 1.00 HF, the searcher executed `liquidationCall()` using an Aave flashloan.
  3. On Arbitrum Aave v3, there is no SVR auction and no priority fee gas war (transactions pay 0.04 gwei). The first valid transaction in the block takes the 5% liquidation bonus.

---

## 3. Production Fixes Applied to the Running Workspace

To immediately align our running engine with profitable searcher reality, the following concrete upgrades were implemented:

1. **Excised All Ghost Pools from `DexArbitrageScanner`:**
   - Removed `BASE_UNI_EURC_WETH_3000` (dead $0.001 pool).
   - Removed `BASE_AERO_PEAS_WETH_V` (zero reserve pool).
   - Retained only deep, proven pools: `cbETH/WETH-Aero` ($120k), `wstETH/WETH-Aero` ($950k), `VIRTUAL/WETH-Aero` ($460k), `cbBTC/WETH`, `WETH/USDC`, and `AERO/USDC`.
2. **Integrated Multi-Aggregator Uniswap v4 & CL Split Routing:**
   - Wired OpenOcean v4 (`0x6352a56caadC4F1E25CD6c75970Fa768A3304e64`) into `scripts/lib/uniswapx-filler-service.ts`.
   - Added ParaSwap v6.2 with `excludeDEXS` to prevent off-chain RFQ revert traps.
3. **Canonical Token Registry Hardening:**
   - Added `"usdPegMicroUsd": 1050000` for EURC in `defi-workspace/config/registries/evm_canonical_tokens.json`.
4. **Daemon Relaunch & Memory Clearance:**
   - Terminated legacy daemon `task-24888`.
   - Verified 40/40 workspace unit tests and zero TypeScript errors (`npx tsc --noEmit`).
   - Launched upgraded clean engine `task-25047` (PID 48782). The log confirms zero ghost-pool spam and all 6 lanes armed.

---

## 4. The Live Execution Switch: How to Hit Live Trades

To move from simulation and code upgrades to actual executed trades on the blockchain, the following operating switch must be executed:

```
+-------------------------------------------------------------------------+
|                       THE LIVE EXECUTION SWITCH                         |
+-------------------------------------------------------------------------+
|                                                                         |
|   1. Elevate Policy:                                                    |
|      Set autonomy_level: "LEVEL_3_COORDINATE" in USER_POLICY.yaml       |
|                                                                         |
|   2. Re-Lock Policy Hash:                                               |
|      cd defi-workspace && npm run ws:policy -- lock --note "live gated" |
|                                                                         |
|   3. Run with Live Execution Flag:                                      |
|      DW_EXECUTION=live npx tsx unified-alpha-engine.ts                  |
|                                                                         |
|   4. Safeguards Enforced by Engine:                                     |
|      - max_tx_loss_usd: $5.00                                          |
|      - daily_loss_limit_usd: $50.00                                     |
|      - Circuit Breaker: Halts on 2 consecutive reverts                  |
|      - Strict Reconciler: Logs real receipts to state/ledger.jsonl      |
+-------------------------------------------------------------------------+
```

### Required Owner Command Sequence
When the owner decides to enable live trading on Base and Arbitrum:
```bash
# Step 1: Update USER_POLICY.yaml
sed -i '' 's/autonomy_level: "LEVEL_1_DRAFT"/autonomy_level: "LEVEL_3_COORDINATE"/' defi-workspace/config/USER_POLICY.yaml

# Step 2: Lock the policy with the new hash
cd defi-workspace && npm run ws:policy -- lock --note "enable level 3 live gated execution"

# Step 3: Restart daemon with live execution enabled
cd ../scripts && DW_EXECUTION=live npx tsx unified-alpha-engine.ts
```

---

## 5. Summary & Verification

1. **Running Daemon:** `task-25047` (PID 48782) is running cleanly in background with all 5 micro-engines consolidated.
2. **Ghost Pool Elimination:** Confirmed that `USDC/WETH/EURC-3Hop` has been 100% eliminated from log streams.
3. **Test Status:** 40/40 unit tests pass, 68/68 simulation coverage verified.
4. **Honest Accounting:** Zero phantom or simulated profits are reported as cash. Real P&L is strictly booked via `reconcileTx` in `state/ledger.jsonl`.
