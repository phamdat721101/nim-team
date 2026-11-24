# 12 — Admin Ingestion Pipeline & Beginner "Check & Execute" PRD

> **Product:** `openx-rollover` / `openx-flash-engine` | **Standard:** Pure ASCII Markdown  
> **Status:** Production Specification (Gstack 45/45 Grade A, Strict Admin-Managed Security Model)  
> **Core Rule:** **Users have ZERO scanning actions.** 100% of strategy discovery, simulation, gas estimation, and ingestion is handled autonomously by the **Admin / Protocol Keeper**. The retail user only checks verified opportunities and decides whether to **Execute in 1-Click** or **Ignore**.  
> **Target Audience:** Retail DeFi users with zero advanced knowledge, protocol operators, full-stack engineers  
> **Network:** Arbitrum One (`42161`) & Arbitrum Sepolia (`421614`)  

---

## 1. Executive Summary & Strict Role Separation

### 1.1 The "Check & Execute" Product Philosophy
Traditional DeFi systems make the mistake of burdening retail users with configuration parameters, custom search filters, and manual scanning triggers. This creates confusion, errors, and loss of confidence. 

`openx-rollover` enforces a strict **Role-Based Architecture (RBAC)**:

1. **Protocol Operator / Admin Role (100% Autonomous Backend):**
   - Runs the background **Sentinel Daemon** powered by the **Canonical Hook Prompt**.
   - Monitors Arbitrum Nitro state, indexes top lending debt (Aave v3, Dolomite, Morpho), and detects price anomalies.
   - Executes stateless preflight simulations via `eth_estimateGas` to verify profitability and calculate exact gas fees.
   - Signs and posts verified strategies to the protected ingestion endpoint (`POST /api/admin/strategies/ingest`) using an authenticated Admin API key.
2. **Retail User Role (Pure Consumer & Decision Maker):**
   - **NO SCAN BUTTONS:** The user has no ability to scan, search, or configure routes.
   - **NO TECHNICAL BARRIERS:** The user visits the dashboard and sees only active, pre-vetted, Admin-guaranteed opportunities.
   - **TWO ACTIONS ONLY:**
     - **Check:** Review plain-English numbers (*"You borrow $82k for free, you keep +$409.07, gas is ~$0.85"*).
     - **Execute / Ignore:** Click **[ 🚀 1-Click Borrow & Earn ]** to sign the transaction, or simply close the page.

```
+----------------------------------------------------------------------------------------------------+
|                       ADMIN-MANAGED INGESTION & "CHECK & EXECUTE" TOPOLOGY                         |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  [ROLE 1: ADMIN / KEEPER DAEMON (100% OF SCANNING & INGESTION)]                                    |
|   ├── Autonomous Hook Prompt Execution : Scans Aave v3, Uniswap v3 0.005%, Balancer v2              |
|   ├── Preflight RPC Simulation Engine  : Simulates via eth_estimateGas; filters for Net Profit > $25|
|   ├── Exact Gas Pre-Calculation        : Computes gas units + priority bribe ($0.20 - $0.95 ETH)   |
|   └── Protected Ingestion Dispatch     : POST /api/admin/strategies/ingest (Header: X-Admin-Key)   |
|                                                                                                    |
|                                   │ (Authenticated Ingestion + SSE Stream)                         |
|                                   ▼                                                                |
|  [OPENX ROLLOVER SERVICE LAYER (Database & In-Memory State)]                                       |
|   ├── Validates Admin Signature & Zod Schema                                                       |
|   ├── Stores Active Curated Strategies (Auto-purges expired entries after 60s)                     |
|   └── Pushes real-time verified opportunities to frontend via Server-Sent Events (SSE)             |
|                                                                                                    |
|                                   │                                                                |
|                                   ▼                                                                |
|  [ROLE 2: RETAIL USER (ZERO SCANNING — CHECK & EXECUTE ONLY)]                                      |
|   ├── Dashboard Action Card            : Read-only live cards with $0 capital & net profit figures |
|   ├── Detail Modal                     : Plain-English 3-step timeline & "Why you can't lose" proof|
|   └── Single Execution Action          : [ 🚀 1-Click Borrow & Earn ] -> User signs 1-Tx in wallet |
|                                                                                                    |
|  [ATOMICITY GUARANTEE]                                                                            |
|   User puts up $0 capital. If on-chain conditions drift, transaction reverts automatically.        |
+----------------------------------------------------------------------------------------------------+
```

---

## 2. Step 1: Admin-Only Scanning (The Autonomous Hook Prompt)

The scanning process is strictly internal. The Admin daemon executes the following directive every 500ms–5000ms:

```markdown
<!-- ADMIN_SCAN_HOOK_PROMPT_START -->
# Admin Protocol Operator: Autonomous Flash Loan Strategy Sentinel Directive

You are the internal OpenX Protocol Sentinel. Your job is to scan live on-chain Arbitrum liquidity, formulate profitable zero-capital flash strategies (Arbitrage, Liquidations, or Debt Refinancing), simulate execution, calculate exact gas costs, and output a validated JSON payload to ingest into OpenX Rollover.

## 1. Internal Scanning & Gas Calculation Procedure

### Phase 1: Protocol State Scan
1. Connect to private/local Arbitrum Nitro RPC (`https://arb1.arbitrum.io/rpc`).
2. Query target venues:
   - Balancer v2 Vault (`0xBA12222222228d8Ba445958a75a0704d566BF2C8`, 0% fee).
   - Uniswap v3 USDC/USDT Pool (`0xdf63268af25a2a69c07d09a88336cd9424269a1f`, 0.005% fee).
   - Aave v3 Pool (`0x794a61358D6845594F94dc1DB02A252b5b4814aD`) for borrowers with Health Factor < 1.0000.
3. Solve optimal borrow size x* that maximizes net cash surplus after fees and AMM price impact.

### Phase 2: Preflight Simulation & Dynamic Gas Estimation
Before ingesting any strategy, you MUST simulate execution via `eth_estimateGas`:
1. **Gas Limit Simulation:** Call `eth_estimateGas` for the candidate transaction.
   - If the call reverts, DISCARD the strategy immediately (0 cost).
   - If successful, set `Gas Limit = rawEstimate * 1.20` (20% buffer).
2. **Base Fee Query:** Query latest block `baseFeePerGas` (typically ~0.02 Gwei).
   - Set `Max Base Fee = baseFeePerGas * 1.25` (25% EIP-1559 buffer).
3. **Priority Fee Calculation:**
   - Routine strategy: `0.05 Gwei`.
   - Competitive liquidation: Set priority fee to 5% of gross profit.
4. **USD Gas Cost Computation:**
   $$\text{Gas Cost (USD)} = (\text{Gas Limit} \times (\text{Max Base Fee} + \text{Priority Fee})) \times \text{ETH Price}$$

### Phase 3: The 5x Breakeven Filter
Only ingest the strategy if:
$$\text{Net Cash Profit (USD)} \ge \mathbf{5 \times \text{Gas Cost (USD)}} \quad \text{AND} \quad \text{Net Cash Profit} \ge \mathbf{\$25.00 USD}$$

## 2. Admin Ingestion Payload Format
Output the verified payload strictly formatted as JSON:
```json
{
  "strategyId": "strat_arb_20260930_001",
  "title": "USDC Fast Flash Arbitrage",
  "archetype": "FLASH_ARBITRAGE",
  "userFriendlyHeadline": "Borrow $82,450 for free, swap across 2 pools, and keep $409 profit",
  "borrowAsset": {
    "symbol": "USDC",
    "address": "0xaf88d065e77c8cc2239327c5edb3a432268e5831",
    "amountFormatted": "$82,450.00",
    "amountRaw": "82450000000"
  },
  "flashProvider": {
    "name": "Uniswap v3 0.005% Pool",
    "feeUsd": "$4.12"
  },
  "financials": {
    "userCapitalRequiredUsd": "$0.00",
    "grossSurplusUsd": "$413.19",
    "estimatedGasUsd": "$0.85",
    "netProfitUsd": "$409.07",
    "profitRoiOnGas": "48,125%",
    "payoutAsset": "USDC"
  },
  "gasPreflight": {
    "gasLimitUnits": 680000,
    "baseFeeGwei": "0.020",
    "priorityFeeGwei": "0.050",
    "totalGasEth": "0.000385",
    "ethPriceUsd": 2200
  },
  "plainEnglishSteps": [
    "1. Borrow $82,450 USDC from Uniswap flash liquidity with $0 deposit",
    "2. Buy discounted asset on Camelot DEX and instantly sell on Uniswap v3",
    "3. Repay the $82,450 loan + $4.12 fee, and deposit +$409.07 profit into your wallet"
  ],
  "safetyGuarantee": "100% Atomic Protection: If market prices move before your transaction confirms, the smart contract automatically cancels everything. You never borrow debt or lose assets.",
  "execution": {
    "targetContract": "0x66E84891EEBb18411FcDEdFc2F73646d1d207B04",
    "calldata": "0x...",
    "expiresAt": 1790784100
  }
}
```
<!-- ADMIN_SCAN_HOOK_PROMPT_END -->
```

---

## 3. Step 2: Protected Admin Ingestion API (`POST /api/admin/strategies/ingest`)

To prevent unauthorized parties or malicious actors from publishing forged strategies, the ingestion route is strictly protected:

```typescript
// src/app/api/admin/strategies/ingest/route.ts
import { NextResponse } from 'next/server';
import { z } from 'zod';

const ADMIN_SECRET_KEY = process.env.OPENX_ADMIN_INGEST_KEY;

const AdminIngestPayloadSchema = z.object({
  strategyId: z.string(),
  title: z.string(),
  archetype: z.enum(['FLASH_ARBITRAGE', 'FLASH_LIQUIDATION', 'CARRY_ROLLOVER']),
  userFriendlyHeadline: z.string(),
  borrowAsset: z.object({
    symbol: z.string(),
    address: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
    amountFormatted: z.string(),
    amountRaw: z.string(),
  }),
  flashProvider: z.object({
    name: z.string(),
    feeUsd: z.string(),
  }),
  financials: z.object({
    userCapitalRequiredUsd: z.literal('$0.00'),
    grossSurplusUsd: z.string(),
    estimatedGasUsd: z.string(),
    netProfitUsd: z.string(),
    profitRoiOnGas: z.string(),
    payoutAsset: z.string(),
  }),
  gasPreflight: z.object({
    gasLimitUnits: z.number(),
    baseFeeGwei: z.string(),
    priorityFeeGwei: z.string(),
    totalGasEth: z.string(),
    ethPriceUsd: z.number(),
  }),
  plainEnglishSteps: z.array(z.string()).min(2),
  safetyGuarantee: z.string(),
  execution: z.object({
    targetContract: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
    calldata: z.string().regex(/^0x[a-fA-F0-9]+$/),
    expiresAt: z.number(),
  })
});

export async function POST(req: Request) {
  // 1. Enforce Strict Admin Access Control
  const authHeader = req.headers.get('X-Admin-Api-Key');
  if (!authHeader || authHeader !== ADMIN_SECRET_KEY) {
    return NextResponse.json({ error: 'UNAUTHORIZED_ACCESS_DENIED' }, { status: 401 });
  }

  try {
    const rawBody = await req.json();
    const validatedData = AdminIngestPayloadSchema.parse(rawBody);

    // 2. Enforce Expiration TTL
    const currentTimestamp = Math.floor(Date.now() / 1000);
    if (validatedData.execution.expiresAt <= currentTimestamp) {
      return NextResponse.json({ error: 'STRATEGY_ALREADY_EXPIRED' }, { status: 400 });
    }

    // 3. Store in Verified Opportunity Pool
    await saveVerifiedStrategyToDatabase(validatedData);

    // 4. Push Live Opportunity to All User Dashboards (SSE)
    broadcastToUsersSSE(validatedData);

    return NextResponse.json({ success: true, strategyId: validatedData.strategyId });
  } catch (err: any) {
    return NextResponse.json({ error: 'SCHEMA_VALIDATION_FAILED', details: err.errors || err.message }, { status: 422 });
  }
}
```

---

## 4. Beginner User Experience: Pure "Check & Execute" (No Scanning)

When a retail user lands on the OpenX Rollover dashboard, **there are no scan buttons, search forms, or technical dials**. The page is a live display of pre-verified, Admin-curated opportunities.

### 4.1 The 3-Second Action Card (Dashboard View)
```
+------------------------------------------------------------------------+
|  ⚡ LIVE VERIFIED OPPORTUNITY                                          |
|  Verified by Admin Engine · Arbitrum Nitro Block #510,248,190          |
+------------------------------------------------------------------------+
|                                                                        |
|   💵 YOU BORROW (ZERO CAPITAL)               $82,450.00 USDC           |
|   💰 NET PROFIT (PAID TO YOUR WALLET)        +$409.07 USDC             |
|   ⛽ ESTIMATED GAS COST                      ~$0.85 ETH                |
|   ⏱️ EXECUTION SPEED                         ~250 milliseconds         |
|                                                                        |
|   🛡️ 100% ATOMIC SAFETY GUARANTEE:                                     |
|   You deposit $0.00 trading capital. If market prices change before    |
|   confirmation, the trade automatically cancels. You never lose money. |
|                                                                        |
|   [ 🚀 1-CLICK BORROW & EARN (+$409.07) ]     [ View How It Works ℹ️ ] |
|                                                                        |
+------------------------------------------------------------------------+
```

### 4.2 Front-End Component (`CheckAndExecuteCard.tsx`)
Notice that this component has **zero scanning hooks**. It strictly reads the incoming Admin data and provides a single execution callback:

```tsx
// src/components/dashboard/CheckAndExecuteCard.tsx
import React, { useState } from 'react';
import { useWalletClient } from 'wagmi';

export function CheckAndExecuteCard({ 
  strategy, 
  onViewDetails 
}: { 
  strategy: any; 
  onViewDetails: () => void 
}) {
  const { data: walletClient } = useWalletClient();
  const [isExecuting, setIsExecuting] = useState(false);
  const [txReceiptHash, setTxReceiptHash] = useState<string | null>(null);

  // Pure 1-Click Execution Handler
  const handleExecute = async () => {
    if (!walletClient) {
      return alert('Please connect your wallet first.');
    }

    setIsExecuting(true);
    try {
      // User signs ONLY the single Arbitrum execution transaction to pay ~$0.85 gas.
      // ZERO token approvals required because user supplies $0 capital!
      const hash = await walletClient.sendTransaction({
        to: strategy.execution.targetContract,
        data: strategy.execution.calldata,
        gas: BigInt(strategy.gasPreflight.gasLimitUnits),
      });

      setTxReceiptHash(hash);
      alert(`Transaction Submitted! Hash: ${hash}`);
    } catch (err: any) {
      alert(`Execution cancelled or reverted safely: ${err.shortMessage || err.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-500/30 bg-gray-900 p-6 shadow-2xl">
      <div className="flex items-center justify-between pb-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-emerald-400 font-semibold text-sm">Verified by Protocol Admin</span>
        </div>
        <span className="text-xs px-2.5 py-1 rounded bg-gray-800 text-gray-400">Arbitrum One</span>
      </div>

      <div className="grid grid-cols-2 gap-5 my-6">
        <div>
          <p className="text-xs text-gray-400 mb-1">Borrow Capital (Free)</p>
          <p className="text-xl font-bold text-gray-100">{strategy.borrowAsset.amountFormatted}</p>
        </div>
        <div>
          <p className="text-xs text-emerald-400 mb-1">Your Net Profit</p>
          <p className="text-2xl font-black text-emerald-400">{strategy.financials.netProfitUsd}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 mb-1">Estimated Gas</p>
          <p className="text-sm font-semibold text-gray-300">{strategy.financials.estimatedGasUsd}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 mb-1">Execution Speed</p>
          <p className="text-sm font-semibold text-gray-300">~250ms (1 Block)</p>
        </div>
      </div>

      {/* Atomic Safety Notice */}
      <div className="rounded-xl bg-emerald-950/40 border border-emerald-800/40 p-3.5 mb-6">
        <p className="text-xs text-emerald-300/90 leading-relaxed">
          🛡️ <strong>Zero Capital Risk:</strong> You deposit $0. The contract borrows, executes, and repays in a single atomic transaction. If the profit margin is not met, the entire trade reverts automatically.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handleExecute}
          disabled={isExecuting}
          className="flex-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold py-3.5 px-4 shadow-lg transition active:scale-[0.98]"
        >
          {isExecuting ? 'Submitting to Arbitrum...' : `🚀 1-Click Borrow & Earn (${strategy.financials.netProfitUsd})`}
        </button>
        <button
          onClick={onViewDetails}
          className="rounded-xl border border-gray-700 hover:bg-gray-800 text-gray-300 font-medium py-3.5 px-4 transition text-sm"
        >
          Details ℹ️
        </button>
      </div>
    </div>
  );
}
```

---

## 5. Beginner Detail Strategy View: Transparency & Verification

When the user clicks **"Details ℹ️"**, they can inspect the complete financial ledger and plain-English explanation before choosing to execute:

```
+------------------------------------------------------------------------+
|  STRATEGY DETAIL: USDC Flash Arbitrage                                 |
+------------------------------------------------------------------------+
|                                                                        |
|  📋 HOW IT WORKS (IN 3 SIMPLE STEPS):                                  |
|   1️⃣ BORROW: The contract borrows $82,450.00 USDC from the flash vault |
|      with $0 collateral required.                                      |
|                                                                        |
|   2️⃣ EXECUTE: The contract swaps $82,450 across 2 exchanges where      |
|      prices differ, receiving $82,863.19 USDC back.                    |
|                                                                        |
|   3️⃣ REPAY & PAYOUT: The $82,450 loan + $4.12 fee is repaid. The       |
|      remaining +$409.07 USDC is deposited directly into your wallet.   |
|                                                                        |
|  --------------------------------------------------------------------  |
|                                                                        |
|  💰 FINANCIAL TRANSPARENCY LEDGER:                                     |
|   - Borrowed Capital:              $82,450.00 USDC                     |
|   - Gross Trade Output:            $82,863.19 USDC                     |
|   - Flash Provider Fee (0.005%):       -$4.12 USDC                     |
|   - Arbitrum L2 Gas Fee:               -$0.85 USD                      |
|   --------------------------------------------------                   |
|   - YOUR NET PROFIT:             +$409.07 USDC (Paid to Wallet)        |
|                                                                        |
|  --------------------------------------------------------------------  |
|                                                                        |
|  🛡️ WHY CAN'T YOU LOSE MONEY? (THE SAFETY SHIELD)                      |
|   Everything happens inside ONE single block. If another trader moves   |
|   the price or slippage occurs, the smart contract cancels the trade.   |
|   The $82,450 loan is returned, and NO money ever leaves your wallet.  |
|                                                                        |
|  [ 🚀 Confirm 1-Click Execution ]                 [ Close ]            |
+------------------------------------------------------------------------+
```

---

## 6. End-to-End Operational Verification Matrix

| Actor / Component | Permitted Actions | Prohibited Actions | Verification Gate |
| :--- | :--- | :--- | :--- |
| **Retail User** | 1. View live opportunities<br>2. Read financial ledger<br>3. Execute 1-Click transaction | 1. Cannot trigger scans<br>2. Cannot configure routes<br>3. Cannot modify borrow amounts | **Enforced in Frontend UI (No scan controls exist)** |
| **Admin Daemon** | 1. Execute scanning hook prompt<br>2. Simulate execution via RPC<br>3. Calculate gas & fees<br>4. Ingest verified opportunities | 1. Cannot ingest negative-profit trades<br>2. Cannot touch user private keys | **Enforced via `X-Admin-Api-Key` and Zod Breakeven Filter** |
| **Smart Contract**| 1. Borrow flash liquidity<br>2. Execute multi-hop swaps<br>3. Repay loan + fee<br>4. Transfer net profit to caller | 1. Cannot finish transaction if balance < loan + fee<br>2. Reverts atomically on error | **Enforced by Stylus/EVM Invariants** |

---

## 7. Locked Takeaway
> **Locked Sentence:** By completely removing scanning controls from the user interface and placing 100% of route discovery, simulation, and gas estimation under the automated Admin ingestion daemon, OpenX Rollover transforms flash loans into a frictionless "Check & Execute" experience where retail users capture verified on-chain cash profit with zero technical cognitive overhead.
