# Prompt Upgrade — 2026-10-31 (Inaugural Baseline & Codification: v1.01)

> Documents the inaugural establishment and canonical codification of the daily research prompt for **Robinhood Chain** (`research/robinhood/00-daily-research-prompt.md`, `v1.01`).

---

## 1. Newly Codified Invariant Rules

### Rule #01 (Zero-Fee Flashloan & Solvency Invariant)
- **Morpho Blue 0-Fee Facility:** All flashloan routing on Robinhood Chain prioritizes Morpho Blue (`0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010`) offering zero flashloan fee (0.00%) on USDG ($54.9M+ capacity) and WETH.
- **Protocol Solvency Repayment Law:** Protocol-level invariants mandate full repayment (`balanceAfter >= principal + fee`). Never simulate or broadcast trades with negative net spot gaps where fee hurdles cause reverts (`INSUFFICIENT_FUNDS_TO_REPAY`), regardless of user force-trade directives.
- **Profit Hurdle Floor:** All broadcastable execution paths must clear a minimum net profit hurdle of > $10.00 USD after gas and slippage off-chain.

### Rule #02 (Uniswap v4 Singleton & Flash Accounting Invariant)
- **Single-Contract State Isolation:** Introspect Uniswap v4 pools strictly through `PoolManager` (`0x8366a39cc670b4001a1121b8f6a443a643e40951`) and `V4StateQuoter` (`0x0caefeaa418d65ef03a19646d128ced8f3e4977f`).
- **Flash Accounting (`unlock`):** Operations touching v4 pools must respect transient storage lock-accounting rules. Settle all net debits and credits before the `unlock()` callback terminates.
- **Native vs. Multi-Venue Separation:** Distinguish pools with custom hooks from native hookless pools to prevent unexpected hook logic from blocking atomic swap execution.

### Rule #03 (Headline TVL vs. Active Borrow Verification Invariant)
- **Disentangle Collateral from Borrow:** When analyzing Robinhood Chain's ~$1.14B TVL, never assume headline collateral translates to active debt. Report active borrow explicitly: tokenized stock collateral currently holds **$0 active borrow**; TVL is ~99% stablecoin carry in USDe/USDG ($321M+).
- **Isolated Market Scoping:** Audit individual market parameters (LLTV, oracle feeds) independently per Morpho Blue architecture; never pool risk across equity collateral and stablecoin pairs.

### Rule #04 (FIFO Sequencer & Anti-Frontrunning Invariant)
- **Arbitrum Orbit Nitro Execution:** Robinhood Chain utilizes Arbitrum Nitro with a centralized First-In, First-Out (FIFO) sequencer and 100ms preconfirmations.
- **No Public Mempool Frontrunning:** Do not model toxic public-mempool sandwich attacks or frontrunning on Robinhood Chain; arbitrage viability is governed by resting spot gaps versus pool fee tolls.

### Rule #05 (Multi-Chain RLUSD & Stablecoin Liquidity Invariant)
- **Dual Stablecoin Rails (USDG & RLUSD):** Track both Global Dollar (USDG) and Ripple's RLUSD following Robinhood's strategic integration at Swell 2026.
- **Cross-Chain Settlement Attribution:** Distinguish between Robinhood retail brokerage balances and on-chain liquidity pools across Robinhood Chain and Bitstamp.

---

## 2. Metric & Baseline Additions

- **Rollup Telemetry (Block `102,243,603`)**:
  - Chain ID: `4663` (`0x1237`)
  - Sequencer: Arbitrum Orbit Nitro (~100ms preconfirmations)
  - Base Fee: `0.020038 Gwei` (<$0.001 per transaction)
- **Morpho Blue Institutional Lending**:
  - Contract: `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010` (15,582 bytes bytecode)
  - Flashloan Fee: 0 bps (0.00%)
  - USDG Borrowable Capacity: **`$54,977,418.20`**
- **Uniswap v4 Singleton**:
  - `PoolManager`: `0x8366a39cc670b4001a1121b8f6a443a643e40951` (24,009 bytes bytecode)
  - `V4StateQuoter`: `0x0caefeaa418d65ef03a19646d128ced8f3e4977f` (6,240 bytes bytecode)
- **Ecosystem TVL**:
  - DefiLlama L2 Dashboard: **$1.04B–$1.14B** (dominated by USDG/USDe carry vaults at $321M+)
  - Tokenized Stock Borrow: **$0.00** active borrow

---

## 3. Canonical Surfaces (18 Surfaces)

1. `https://rpc.mainnet.chain.robinhood.com` (Chain ID 4663)
2. `https://robinhoodchain.blockscout.com` (Blockscout Explorer & API)
3. Morpho Blue Robinhood Deployment (`0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010`)
4. Uniswap v4 `PoolManager` (`0x8366a39cc670b4001a1121b8f6a443a643e40951`)
5. `V4StateQuoter` (`0x0caefeaa418d65ef03a19646d128ced8f3e4977f`)
6. PortableMultiSplitFlashExecutor (`0xba1bb00447cd75b941b14aecd09e37f9ab461e38`)
7. DefiLlama Robinhood Chain Dashboard (TVL, DEX volume, stablecoins)
8. Morpho Blue Markets on Robinhood Chain (`https://morpho.org`)
9. Robinhood Crypto & Chain Official Portal (`https://robinhood.com`)
10. Global Dollar (USDG) Treasury & Reserve Telemetry
11. Ripple × Robinhood RLUSD Integration Announcements (Swell 2026)
12. Aero DEX on Robinhood Chain (Aerodrome / Velodrome deployment)
13. Arbitrum Orbit Documentation & Foundation Updates (`https://arbitrum.io`)
14. Robinhood Chain Bridge Portal
15. Tokenized Equity Collateral Markets (NVDA, TSLA, AAPL tokenized stocks)
16. `openx-rollover` Live Stream API (`/api/explore/stream`)
17. `n-payment` Multi-Chain Adapter Registry
18. Operator Wallet Telemetry (`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`)

---

## 4. Daily Queries Added

- What is the current USDG flashloan capacity on Morpho Blue (`0x9D53d...1010`)?
- Are there any active borrow positions against tokenized equities (NVDA, AAPL, TSLA)?
- What is the 24h trading volume through Uniswap v4 `PoolManager` (`0x8366a...0951`)?
- Has `n-payment` added Chain ID `4663` configuration in `src/config/networks.ts`?
- What are the latest RLUSD mint and burn volumes reported on Robinhood Chain?

---

## 5. Preflight Checklist Invariant (v1.01)

> *"Does this pipeline utilize Morpho Blue's zero-fee flash facility without violating repayment solvency, respect Uniswap v4 PoolManager flash accounting, separate headline collateral from active borrow balances, account for Arbitrum Orbit FIFO sequencing without mempool sandwich assumptions, and verify dual USDG/RLUSD stablecoin contract mappings?"*
