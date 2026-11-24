# 01 — Fomo Liquidity Movement Architecture: Dual-Engine Routing & Social Cascades

## 1. The Inbound Liquidity Pipeline: Onboarding & Unified Accounting

Traditional decentralized exchanges (Uniswap, Raydium) present high friction for non-crypto-native retail users: users must manage mnemonic phrases, bridge native tokens, acquire gas currencies (SOL, ETH), and calculate slippage.

**FOMO** (`fomo.family`, developed by Fomo Labs) removes this friction through a consumer-oriented **Account Abstraction & Liquidity Pipeline**:

```
+-----------------------------------------------------------------------------------+
|                       Fomo Inbound Liquidity Flowchart                            |
|                                                                                   |
|   [Retail User]                                                                   |
|         |                                                                         |
|         v (Web2 Auth: Apple ID / Google / Email)                                  |
|   [Embedded MPC / Smart Account Generation]                                       |
|         |                                                                         |
|         +---------------------------+---------------------------+                 |
|         |                           |                           |                 |
|         v (Fiat Onramp)             v (Crypto Deposit)          v (Cross-Chain)   |
|   [Apple Pay / Card via Crossmint]  [Direct SOL / USDC Deposit] [Base / Arbitrum] |
|         |                           |                           |                 |
|         +---------------------------+---------------------------+                 |
|                                     |                                             |
|                                     v                                             |
|                     [Unified Off-Chain "USD Balance"]                             |
|                     (Abstracts away gas tokens & chains)                          |
+-----------------------------------------------------------------------------------+
```

### Key Operational Characteristics
1. **Embedded Key Generation:** Users receive a non-custodial or semi-custodial smart account derived from Web2 auth credentials.
2. **Unified USD Balance:** The user's account displays a consolidated USD denominated balance. Behind the scenes, the protocol maintains stablecoin reserves (primarily native USDC) across supported chains.
3. **Zero-Gas User Experience:** The user never signs a transaction paying native gas directly. Gas fees are sponsored by Fomo's relayer infrastructure or bundled into the swap quote.

---

## 2. Engine 1: Solana Native Execution (DFlow & Fee Mechanics)

On Solana, Fomo processes high-velocity memecoin trades through a tightly integrated gas-sponsorship and aggregation architecture, indexed and verified by blockchain analytics (e.g. Bitquery):

```
+-----------------------------------------------------------------------------------+
|                        Fomo Solana Execution Architecture                         |
|                                                                                   |
|   User Submits Buy Order in Fomo App                                              |
|         |                                                                         |
|         v                                                                         |
|   Fomo Backend Constructs Solana Transaction:                                     |
|   - Fee Payer & Signer: AgmLJBMDCqWynYnQiPCuj9ewsNNsBJXyzoUhD9LJzN51              |
|   - Owner Account: User's personal Solana address                                 |
|         |                                                                         |
|         +---------------------------------------+                                 |
|         |                                       |                                 |
|         v                                       v                                 |
|   [1. Protocol Fee Skim]                 [2. Swap Execution]                      |
|   Transfers 0.5%–1.0% USDC fee           Routes through DFlow Aggregator:         |
|   into Fomo Treasury Account:            DF1ow4tspfHX9JwWJsAb9epbkA8hmpSEAtxXy1...|
|   HrTf9CzXR1dRH4Sof5QrpmGWwpwAf3qZ...    |                                        |
|                                          v                                        |
|                                  Splits & Fills across:                           |
|                                  - Raydium (CPMM, AMM v4, CLMM)                   |
|                                  - Meteora (DLMM, Dynamic Pools)                  |
|                                  - Orca (Whirlpools)                              |
+-----------------------------------------------------------------------------------+
```

### Verified On-Chain Identities (Solana)
- **Fomo App Gas Signer & Fee Payer:** `AgmLJBMDCqWynYnQiPCuj9ewsNNsBJXyzoUhD9LJzN51`
  - Signs all user transactions and pays Solana compute budget / priority fees in SOL.
- **Fomo Protocol Fee Treasury Account:** `HrTf9CzXR1dRH4Sof5QrpmGWwpwAf3qZzwCsEjQpXcSq`
  - Collects protocol rakes in native USDC directly during trade routing.
- **DFlow Aggregator Program:** `DF1ow4tspfHX9JwWJsAb9epbkA8hmpSEAtxXy1V27QBH`
  - Acts as the primary execution proxy, calculating optimal routing splits across Raydium and Meteora pools.

---

## 3. Engine 2: Cross-Chain & EVM Execution (Relay Solvers & EIP-7702)

When a Fomo user purchases a token on an EVM chain (such as Base `8453` or Robinhood Chain `4663`) using their unified account balance, Fomo does **not** route through traditional lock-and-mint bridges (which take 15–30 minutes).

Instead, Fomo uses **Intent-Based Solver Routing via Relay**:

```
+-----------------------------------------------------------------------------------+
|                        Fomo Cross-Chain Solver Lifecycle                          |
|                                                                                   |
|   1. User Intent: Buy $100 of Tokenized NVDA on Robinhood Chain using Solana USDC  |
|         |                                                                         |
|         v                                                                         |
|   2. Fomo Broadcasts Signed Intent to Relay Solver Network                        |
|         |                                                                         |
|         v                                                                         |
|   3. Relay Market Maker / Solver provides Just-In-Time (JIT) Capital:             |
|      - Advances $100 USDG on Robinhood Chain from Solver Inventory                |
|      - Executes swap on Robinhood Uniswap v4 pool: USDG -> NVDA                   |
|      - Delivers NVDA tokens to user's EIP-7702 Smart Account                      |
|      -> Total Latency: Under 1.5 seconds!                                         |
|         |                                                                         |
|         v                                                                         |
|   4. Settlement & Rebalancing:                                                    |
|      - Relay Protocol reimburses Solver with user's origin USDC on Solana / Base  |
|      - Solver captures 15–30 bps solver spread                                    |
+-----------------------------------------------------------------------------------+
```

### The Role of EIP-7702 & Bundlers
On EVM chains, Fomo leverages **EIP-7702** (Account Code Delegation):
- During transaction execution, the user's standard Externally Owned Account (EOA) temporarily delegates execution authority to a smart contract implementation.
- This allows third-party bundlers and paymasters to sponsor gas, batch swaps, and enforce security policies without requiring users to maintain native ETH gas balances.

---

## 4. The Social Liquidity Multiplier: Copy-Trading Cascade Dynamics

Fomo's primary growth driver is its **Social Copy-Trading Layer**. Users can follow high-performing wallets, view verified PnL leaderboards, and enable automated copy-trading.

However, from a market microstructure perspective, copy-trading introduces a **massive liquidity velocity multiplier**:

```
+-----------------------------------------------------------------------------------+
|                   Anatomy of a Fomo Copy-Trading Liquidity Wave                   |
|                                                                                   |
|   Block N:      [Lead Trader Buy]                                                 |
|                 Leader buys $1,000 of Low-Cap Token T                             |
|                 (Executes first; moves price from P_0 to P_1 = P_0 + 1.2%)        |
|                       |                                                           |
|                       v                                                           |
|   Block N+1:    [Fomo Copy-Trading Swarm Wave 1]                                  |
|                 50 follower accounts execute copy-buys ($5,000 total volume)      |
|                 (Consumes immediate active ticks; P_2 = P_1 + 4.8%)               |
|                       |                                                           |
|                       v                                                           |
|   Block N+2:    [Fomo Copy-Trading Swarm Wave 2]                                  |
|                 150 follower accounts execute copy-buys ($12,000 total volume)     |
|                 (Severely slips AMM curve; P_3 = P_2 + 8.5%)                      |
|                       |                                                           |
|                       v                                                           |
|   Block N+3:    [Leader / Front-Runner Exit]                                      |
|                 Leader sells original $1,000 position into follower liquidity     |
|                 Captures instant +14.5% profit; price collapses                   |
+-----------------------------------------------------------------------------------+
```

### Microstructure Physics of the Cascade
1. **Asynchronous Execution:** Follower copy-trades do **not** execute in the same atomic transaction as the leader. The Fomo backend detects the leader's on-chain confirmation, calculates follower sizing, and dispatches separate transactions over subsequent blocks.
2. **The Slippage Avalanche:** In thin CLMM or constant-product pools, each subsequent follower trade executes at an increasingly deteriorated price:
   $$P_k = P_0 \cdot \prod_{j=1}^k \left(1 + \frac{\Delta x_j}{D_j}\right)$$
   Where $\Delta x_j$ is follower $j$'s order size, and $D_j$ is marginal pool depth.
3. **Latency Window for Arbitrageurs:** The 1-to-3 block latency between the leader's trade and the follower swarm represents a **pure, exploitable alpha window** for autonomous agents.

---

## 5. Protocol Financials: DefiLlama Revenue Proof

DefiLlama actively tracks `fomo Wallet` within its decentralized finance fee index:
- **Category:** Trading App / Telegram Bot / Terminal
- **7-Day Protocol Revenue:** **$79,173 USD**
- **24-Hour Protocol Revenue:** **$9,864 USD**
- **Competitive Standing:** Ranks alongside GMGN ($86k/7d), SLVR ($80k/7d), and Axiom as the top fee-generating consumer trading applications in the multi-chain ecosystem.
- **Rake Mechanism:** Fomo extracts an estimated 0.5%–1.0% rake per trade, implying a **weekly trading volume of $8.0M to $16.0M USD**.
