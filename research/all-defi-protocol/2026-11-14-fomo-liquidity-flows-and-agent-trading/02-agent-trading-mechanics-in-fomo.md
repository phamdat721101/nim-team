# 02 — Agent Trading Mechanics in Fomo: Four Production Architectures

## 1. Overview: How an Autonomous Agent Interfaces with Fomo

An autonomous AI agent or algorithmic trading bot can exploit Fomo's liquidity ecosystem through **four distinct technical integration modes**:

```
+-----------------------------------------------------------------------------------+
|                        Four Agent Trading Modes in Fomo                           |
|                                                                                   |
|  [Mode 1: Relay Solver / Filler]         [Mode 2: Cascade Anticipator]            |
|  Fill Fomo's cross-chain intents on      Detect leader buys via app signer        |
|  Base/Robinhood using flash facilities;  (AgmLJBM...) / fomoapi.io; front-run     |
|  capture 15–30 bps solver spread.        copy-swarm and exit into follower surge. |
|                                                                                   |
|  [Mode 3: Programmatic API Agent]        [Mode 4: Spatial Dislocation Arb]        |
|  Execute through fomoapi.io / CLI Agent  When Fomo swarm inflates a single pool,  |
|  with hard programmatic risk caps,       flashloan-arbitrage against external     |
|  loss limits, and honeypot filters.      reference markets (Raydium vs Meteora).  |
+-----------------------------------------------------------------------------------+
```

---

## 2. Mode 1: The Relay Solver / Cross-Chain Intent Filler Agent

Because Fomo relies on the **Relay Solver Protocol** (an intent-based bridging framework similar to Across v3 / ERC-7683) to settle cross-chain trades, an agent can capture recurring, risk-free yields by acting as a **Relay Solver**:

```
+-----------------------------------------------------------------------------------+
|                     Relay Solver Zero-Capital Fulfillment Flow                    |
|                                                                                   |
|   1. Fomo User Intent Broadcasted to Relay Mempool:                               |
|      "Transfer $1,000 USDC from Solana to buy MSTRc on Base"                      |
|                                                                                   |
|   2. Autonomous Solver Agent Intercepts Intent:                                   |
|      - Evaluates solver fee offered (e.g. +25 bps = $2.50 USD)                   |
|      - Verifies destination liquidity on Base                                     |
|                                                                                   |
|   3. Atomic PTB / Multicall Execution on Base (Zero Idle Capital):                |
|      - Flash-borrow $1,000 USDC from Base Morpho Blue (0% fee)                    |
|      - Call Relay SpokePool::fillOrder(...) delivering MSTRc to Fomo user         |
|      - Claim protocol reimbursement voucher                                       |
|      - Repay Morpho flash loan                                                    |
|                                                                                   |
|   4. Settlement:                                                                  |
|      - Relay Protocol disburses $1,002.50 USDC to Agent on Solana / Base          |
|      -> Net Profit: +$2.50 USD with $0.00 idle inventory at risk                  |
+-----------------------------------------------------------------------------------+
```

### Why Fomo Flow is Ideal for Solvers
- **Non-Toxic Flow:** Unlike MEV searchers trading toxic arbitrage, Fomo users are retail traders executing standard market swaps. Solvers face zero adverse selection risk.
- **High Turnover:** Solvers rebalance capital rapidly, compounding annual percentage yields (APYs) into triple digits.

---

## 3. Mode 2: The Social Copy-Trading Cascade Anticipator

This is the most lucrative strategy for an autonomous agent trading directly against Fomo's social market dynamics.

### The Mechanism
Fomo's copy-trading engine does **not** execute follower trades atomically inside the leader's transaction. There is a multi-second, multi-block delay between the lead trader's execution and the automated follower swarm:

```
+-----------------------------------------------------------------------------------+
|               Copy-Trading Cascade Anticipation Execution Timeline                |
|                                                                                   |
|  [Time T_0 / Block N]                                                             |
|   - Lead Trader (top 1% PnL) buys $1,000 of Token T                               |
|   - Transaction broadcasted by Fomo Signer: AgmLJBMDCqWynYnQiPCuj9ewsNNsBJXyzo... |
|                                                                                   |
|  [Time T_1 / Block N+1] <--- AGENT ALPHA WINDOW                                   |
|   - Agent Mempool Monitor detects Fomo signer tx + decoded leader wallet          |
|   - Agent submits Buy Order with high priority fee (Jito tip on Solana)           |
|   - Agent acquires Token T at price P_1 (only +1% above leader's entry)           |
|                                                                                   |
|  [Time T_2 / Blocks N+2 to N+4]                                                   |
|   - Fomo backend triggers copy-buys across 200 follower accounts ($15k volume)    |
|   - Concentrated follower volume pushes price from P_1 to P_3 (+8% to +15%)       |
|                                                                                   |
|  [Time T_3 / Block N+5]                                                           |
|   - Agent submits Sell Order directly into the follower buy swarm                 |
|   -> Net Gain: +7% to +14% pure profit in under 4 seconds!                        |
+-----------------------------------------------------------------------------------+
```

### Technical Implementation Blueprint
```typescript
// Pseudocode for Fomo Mempool Listener
import { Connection, PublicKey } from '@solana/web3.js';

const FOMO_APP_SIGNER = new PublicKey('AgmLJBMDCqWynYnQiPCuj9ewsNNsBJXyzoUhD9LJzN51');
const DFLOW_PROGRAM = new PublicKey('DF1ow4tspfHX9JwWJsAb9epbkA8hmpSEAtxXy1V27QBH');

export async function watchFomoLeaderCascades(connection: Connection) {
  connection.onLogs(FOMO_APP_SIGNER, async (logs, ctx) => {
    // 1. Filter for DFlow Swap instructions
    if (logs.logs.some(l => l.includes('Instruction: DFlowSwap'))) {
      const tx = await connection.getParsedTransaction(logs.signature, { maxSupportedTransactionVersion: 0 });
      const userOwner = tx?.meta?.postTokenBalances?.[0]?.owner;

      // 2. Query Fomo API / local database: Is this user in Top 50 Leaderboard?
      if (isTopRankedFomoLeader(userOwner)) {
        const targetToken = tx?.meta?.postTokenBalances?.[0]?.mint;
        console.log(`🚨 [FOMO LEADER BUY DETECTED] Trader: ${userOwner} | Token: ${targetToken}`);

        // 3. Dispatch Jito-bundled Fast-Follow Buy Transaction in next slot!
        await dispatchFastFollowBuy({ targetToken, amountSol: 2.0 });
      }
    }
  });
}
```

---

## 4. Mode 3: The Programmatic Fomo API Agent (Autonomous Sub-Account)

For users who want to deploy an autonomous agent *inside* the Fomo app to automate portfolio growth without human emotional tilt (FOMO panic-buying), the community has developed tools like **`abstradeapi/Fomo-CLI-Agent`** and integrated REST endpoints (`fomoapi.io`):

### Core Agent Modules
1. **Wallet & Position Profiler:**
   - Indexes verified trader win-rates, holding durations, and sharpe ratios.
   - Automatically filters out leaders who engage in wash trading or high-leverage gambles.
2. **Hard Programmatic Guardrails:**
   - **Hard Stop-Loss:** If a position drops $> 4.0\%$, the agent exits immediately, bypassing human hesitation.
   - **Position Sizing Cap:** Never allocates more than $5\%$ of total portfolio to a single token.
   - **Mandatory Cooldown Enforcer:** If the agent experiences two consecutive losing trades, it enforces a 60-minute execution freeze to avoid churn.
3. **Pre-Trade Anti-Honeypot Scanner:**
   - Before executing a Fomo trade, the agent queries on-chain contract bytecode:
     - Verifies 0% buy/sell tax.
     - Confirms mint authority is revoked.
     - Checks LP burn status on Raydium/Meteora.

---

## 5. Mode 4: Spatial Arbitrage on Fomo Swarm Dislocations

When Fomo's copy-trading swarm crashes into a concentrated AMM pool (e.g. Raydium or Turbos), it exhausts the immediate active tick range, creating an acute **spatial price dislocation** between that pool and external reference venues:

```
+-----------------------------------------------------------------------------------+
|                     Fomo Swarm-Induced Spatial Arbitrage                          |
|                                                                                   |
|  [Fomo Swarm Buys on Raydium]              [External Market: Meteora DLMM]        |
|  - 200 follower buys execute               - Price remains at fair value          |
|  - Raydium Price spikes to: $1.15 USD       - Meteora Price stays at: $1.02 USD   |
|         |                                                 |                       |
|         +-----------------------+-------------------------+                       |
|                                 |                                                 |
|                                 v                                                 |
|  [Autonomous Flashloan Arbitrageur Strike]                                        |
|  1. Flash-borrow $10,000 USDC                                                     |
|  2. Buy Token on Meteora at $1.02 USD (Receives 9,803 tokens)                     |
|  3. Sell 9,803 tokens on Raydium at $1.15 USD (Receives $11,273 USDC)             |
|  4. Repay $10,000 flashloan                                                       |
|  -> Net Risk-Free Profit: +$1,273 USD!                                            |
+-----------------------------------------------------------------------------------+
```

Our active standing sentinels (`fast-sui-sentinel.ts`, `fast-multicall-evm-sentinel.ts`) already operate the preflight simulation shields and flashloan executors required to harvest these exact spatial spreads.
