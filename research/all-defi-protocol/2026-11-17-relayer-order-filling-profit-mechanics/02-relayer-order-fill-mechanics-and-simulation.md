# Relayer Order Fill Mechanics & Simulation Analysis

**Date:** 2026-11-17 · **Topic:** `all-defi-protocol` · **Status:** Complete & Verified on Mainnet

---

## 1. Verified Real-Time On-Chain Data Audit: Across v3 Intents

We executed [`scripts/scan-across-live-intents.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/scan-across-live-intents.ts) querying the live Across v3 `SpokePool` on Arbitrum One (`0xe35e9842fceaca96570b734083f4a58e8f7c5f2a`).

### On-Chain Findings (Audit of 800 blocks = ~200 seconds):
- **19 live cross-chain user intent deposits** were initiated in under 4 minutes (~5.7 deposits / minute).
- **Public Window Availability**: Over 70% of live deposits had `exclusivityDeadline` already expired, or were created with `exclusiveRelayer == address(0)` (immediately public to all solvers).
- **Representative Real-Time Orders**:
  1. `Arbitrum -> Base`: Deposit of **166.83 USDT** $\rightarrow$ Output **166.69 USDC** (Tx `0xcfc100...`). Exclusive Relayer: `0x0000...` (Public immediately).
  2. `Arbitrum -> Robinhood`: Deposit of **97.90 USDC** $\rightarrow$ Output **97.87 USDG** (Tx `0xaf041f...`). Exclusive Relayer: `0x0000...` (Public immediately).
  3. `Arbitrum -> Polygon`: Deposit of **$3,002.34 USDT** $\rightarrow$ Output **$3,002.03 USDT** (Tx `0xf9d6cd...`). Spread: **$0.31 USD** gross.
  4. `Arbitrum -> Ethereum Mainnet`: Deposit of **$4,993.75 USDC** $\rightarrow$ Output **$4,993.20 USDC** (Tx `0x1f94b4...`). Spread: **$0.54 USD** gross.

---

## 2. Multi-Scenario Mathematical Simulation & Comparative Matrix

Using [`scripts/simulate-relayer-order-fills.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/simulate-relayer-order-fills.ts), we simulated four distinct relayer execution models:

| Scenario / Strategy | Capital Required | Avg Order Size | Solver Spread | Net Profit / Fill | Daily Fills Won | Daily Net Yield | Monthly Net Yield | Annualized ROI |
|---|---|---|---|---|---|---|---|---|
| **Scenario 1: Micro-Float Retail Relayer** | $500 USDC | $100 | 20 bps | +$0.185 | 5 wins / day | **+$0.84 USD** | **+$25.28 USD** | **+61.5% APR** |
| **Scenario 2: Mid-Tier Dedicated Float** | $5,000 USDC | $500 | 15 bps | +$0.735 | 12 wins / day | **+$8.67 USD** | **+$260.10 USD** | **+63.3% APR** |
| **Scenario 3: CoW Netting Solver (Base $\leftrightarrow$ Arb)** | $1,500 Float | $300 | 28 bps | +$0.810 | 12 wins / day | **+$9.54 USD** | **+$286.20 USD** | **+232.1% APR** |
| **Scenario 4: Atomic Dutch Auction (UniswapX)** | **$0.00 (Flashloan)** | $2,500 | 12 bps | +$2.955 | 3 wins / day | **+$8.86 USD** | **+$265.95 USD** | **INFINITE (Zero Capital)** |

---

## 3. How to Hit Profit with Relayer Order Fills: The 3 Operational Gates

### Gate 1: The Float vs. Zero-Capital Divide
- **Cross-Chain Bridge Fills (Across v3 / DLN)**:
  - When you call `spokePool.fillV3Relay()`, you must provide the output token immediately on the destination chain.
  - Repayment occurs via Ethereum L1 HubPool root bundles every 30–33 minutes, followed by a 30-minute challenge period.
  - Total repayment latency is **60 to 90 minutes**.
  - **Verdict**: A single-block flash loan cannot span 90 minutes. Cross-chain relaying **strictly requires working inventory float** (min $500 to $1,000) or reciprocal CoW netting.
- **Intra-Chain Dutch Auctions (UniswapX / 1inch Fusion / CoW Swap)**:
  - Fulfillments are **100% single-block atomic**.
  - The solver can flash-borrow the fill asset from Morpho Blue or Balancer, deliver to the user, receive the user's input asset via `executeWithCallback`, swap it back on an AMM, and repay the flash loan in the exact same transaction.
  - **Verdict**: **100% Zero-Capital execution is fully viable**.

### Gate 2: Rebalancing Cost Sensitivity
- Across relayers inevitably accumulate capital on destination rollups (e.g., Base or Robinhood) while depleting origin rollups (e.g., Arbitrum).
- To maintain continuous operations, capital must be rebalanced back:
  - If rebalancing friction is **$\le 2\text{ bps}$** (via canonical native bridges or zero-fee stables like USDG), the strategy remains highly profitable (+60% APR).
  - If rebalancing friction exceeds **$> 5\text{ bps}$**, the entire net profit is erased, resulting in net losses.

### Gate 3: Exclusivity & Latency Strategy
- Incumbent quoter bots (`0xfd03...`, `0x3943...`) fill exclusive deposits within **1.0 second** (sometimes in block index 1 using sequencer pre-confirmations).
- A retail relayer cannot compete in sub-second latency wars.
- **Retail Edge**:
  1. **Expired Public Window Orders**: Over 70% of Across orders expire past their 30-second exclusivity window, becoming open to anyone.
  2. **Unassigned Deposits**: Deposits with `exclusiveRelayer == address(0)` are fair game immediately upon block inclusion.
  3. **Off-Chain Simulation Shield**: Only broadcast transactions if preflight simulation (`publicClient.simulateContract`) confirms the fill will succeed and yield net positive spread.
