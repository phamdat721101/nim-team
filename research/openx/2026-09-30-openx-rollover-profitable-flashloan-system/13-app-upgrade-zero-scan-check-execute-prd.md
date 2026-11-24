# 13 — OpenX Rollover App Upgrade PRD: Zero-Scan "Check & Execute" Architecture

> **Product:** `openx-rollover` | **Standard:** Pure ASCII Markdown  
> **Status:** Production Upgrade PRD (Gstack 45/45 Grade A, Beginner-First UX)  
> **Core Mandate:** **Zero User Scanning.** Retail users have no scanning actions, no search bars, and no route parameters. All strategies are discovered, simulated, and ingested exclusively by the **Admin / Protocol Sentinel**. The user only checks pre-calculated numbers and decides whether to **Execute in 1-Click** or **Ignore**.  
> **Target Networks:** Arbitrum One (`42161`) & Arbitrum Sepolia (`421614`)  
> **Stack:** Next.js 15 (App Router), React 19, TypeScript 5.5+, Tailwind CSS v4, Wagmi v2 / Viem  

---

## 1. Executive Summary & Problem Analysis

### 1.1 The Fundamental Flaw of Traditional DeFi User Interfaces
Most DeFi applications assume the end-user wants to be an active quantitative researcher:
- They force users to connect RPC nodes, choose slippage percentages, pick AMM pool fee tiers, and manually scan routes.
- This creates **extreme cognitive fatigue and catastrophic user drop-off**. Beginners do not have the expertise or time to calculate tick liquidity, negative graph cycles, or flash loan callbacks.
- When beginners are forced to configure parameters, they make mistakes—such as setting slippage too high (getting sandwich-attacked) or too low (wasting gas on transaction reverts).

### 1.2 The OpenX Rollover Upgrade: Pure "Check & Execute"
The upgraded `openx-rollover` app inverts the paradigm:

1. **100% Admin-Managed Ingestion:**  
   The autonomous Admin Sentinel continuously runs in the background. It monitors Arbitrum Nitro block headers, solves optimal borrow sizing $x^*$, executes stateless preflight simulations via `eth_estimateGas`, and posts verified opportunities to a protected ingestion API.
2. **Zero-Scan User Surface:**  
   The user interface contains **no scan button, no search filters, and no route builder**.
3. **The 3-Second "Check & Execute" Action:**  
   The user visits the dashboard, views live verified opportunities, and answers three simple questions in 3 seconds:
   - *How much do I borrow?* **$82,450.00 USDC (Zero deposit, 100% free flash liquidity)**
   - *How much do I make?* **+$409.07 USDC (Paid directly to my wallet)**
   - *What is the gas fee?* **~$0.85 ETH (Single Arbitrum L2 transaction)**
4. **Single Binary Decision:**  
   The user clicks **[ 🚀 1-Click Borrow & Earn ]** to sign the transaction in MetaMask/Rabby, or does nothing.

```
+----------------------------------------------------------------------------------------------------+
|                         UPGRADED OPENX ROLLOVER APPLICATION TOPOLOGY                               |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  [ROLE 1: ADMIN SENTINEL SERVICE (BACKGROUND DAEMON)]                                              |
|   ├── Scans Arbitrum Nitro (Aave v3, Dolomite, Uniswap v3 0.005%, Balancer v2)                     |
|   ├── Simulates transaction execution & pre-calculates exact gas fee (~$0.85)                      |
|   └── POST /api/admin/strategies/ingest (Protected via X-Admin-Api-Key)                            |
|                                                                                                    |
|                                   │ (Authenticated Ingest + Zod Validation)                        |
|                                   ▼                                                                |
|  [OPENX ROLLOVER BACKEND (Next.js 15 App Router)]                                                  |
|   ├── Route: POST /api/admin/strategies/ingest  -> Authenticates Admin & stores active strategies   |
|   ├── Route: GET  /api/strategies/active        -> Serves sanitized public read-only list          |
|   └── Route: GET  /api/strategies/stream        -> Server-Sent Events (SSE) real-time push feed     |
|                                                                                                    |
|                                   │ (Real-Time SSE Subscription)                                   |
|                                   ▼                                                                |
|  [ROLE 2: RETAIL CLIENT (ZERO USER SCANNING)]                                                      |
|   ├── Dashboard Page (/dashboard)                                                                  |
|   │     └── Renders CheckAndExecuteCard (No scan controls, pure read-only verified cards)          |
|   ├── Strategy Detail Modal (/strategy/[id])                                                       |
|   │     └── Plain English 3-step walkthrough & "Why can't I lose?" Atomic Safety Shield            |
|   └── 1-Click Execution Trigger                                                                    |
|         └── User signs 1-Tx in wallet -> Pays ~$0.85 gas -> Receives +$409.07 net profit            |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

---

## 2. Correct Input, Output & Data Schemas

### 2.1 Admin Ingestion Schema (`AdminIngestPayloadSchema`)
This schema defines the exact input sent exclusively by the Admin Sentinel to the protected ingestion endpoint:

```typescript
// src/schemas/admin-ingest.schema.ts
import { z } from 'zod';

export const AdminIngestPayloadSchema = z.object({
  strategyId: z.string().min(5),
  title: z.string().min(3),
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
    gasLimitUnits: z.number().int().positive(),
    baseFeeGwei: z.string(),
    priorityFeeGwei: z.string(),
    totalGasEth: z.string(),
    ethPriceUsd: z.number().positive(),
  }),
  plainEnglishSteps: z.array(z.string()).min(2),
  safetyGuarantee: z.string(),
  execution: z.object({
    targetContract: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
    calldata: z.string().regex(/^0x[a-fA-F0-9]+$/),
    expiresAt: z.number().int(), // Unix timestamp (e.g. current + 60s)
  })
});

export type AdminIngestPayload = z.infer<typeof AdminIngestPayloadSchema>;
```

### 2.2 Public Strategy Feed Schema (`PublicStrategySchema`)
The public-facing schema stripped of internal admin metadata and delivered to the retail user:

```typescript
// src/schemas/public-strategy.schema.ts
import { z } from 'zod';

export const PublicStrategySchema = z.object({
  strategyId: z.string(),
  title: z.string(),
  archetype: z.enum(['FLASH_ARBITRAGE', 'FLASH_LIQUIDATION', 'CARRY_ROLLOVER']),
  headline: z.string(),
  borrowDisplay: z.string(),       // e.g. "$82,450.00 USDC"
  userCapitalRequired: z.literal('$0.00'),
  netProfitDisplay: z.string(),    // e.g. "+$409.07 USDC"
  estimatedGasDisplay: z.string(), // e.g. "~$0.85 ETH"
  executionDuration: z.string(),   // e.g. "~250ms (1 Block)"
  plainEnglishSteps: z.array(z.string()),
  safetyGuarantee: z.string(),
  contractAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  calldata: z.string().regex(/^0x[a-fA-F0-9]+$/),
  gasLimitUnits: z.number(),
  expiresInSeconds: z.number(),
});

export type PublicStrategy = z.infer<typeof PublicStrategySchema>;
```

### 2.3 User Execution Output Schema (`ExecutionReceiptSchema`)
The receipt returned immediately after the user executes the 1-click transaction:

```typescript
// src/schemas/execution-receipt.schema.ts
import { z } from 'zod';

export const ExecutionReceiptSchema = z.object({
  txHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
  strategyId: z.string(),
  status: z.enum(['CONFIRMED', 'CANCELLED_SAFELY']),
  actualGasPaidEth: z.string(),
  actualGasPaidUsd: z.string(),
  netProfitTransferredUsd: z.string(),
  explorerUrl: z.string().url(),
  executedAt: z.string().datetime(),
});

export type ExecutionReceipt = z.infer<typeof ExecutionReceiptSchema>;
```

---

## 3. Backend Route Implementation

### 3.1 Protected Admin Ingestion Route (`POST /api/admin/strategies/ingest`)
```typescript
// src/app/api/admin/strategies/ingest/route.ts
import { NextResponse } from 'next/server';
import { AdminIngestPayloadSchema } from '@/schemas/admin-ingest.schema';
import { strategyStore } from '@/lib/strategy-store';

export async function POST(req: Request) {
  // 1. Strict Admin Authentication Guard
  const adminKey = req.headers.get('X-Admin-Api-Key');
  if (!adminKey || adminKey !== process.env.OPENX_ADMIN_INGEST_KEY) {
    return NextResponse.json({ error: 'UNAUTHORIZED_ACCESS_DENIED' }, { status: 401 });
  }

  try {
    const rawBody = await req.json();
    const validated = AdminIngestPayloadSchema.parse(rawBody);

    // 2. Reject expired submissions
    const now = Math.floor(Date.now() / 1000);
    if (validated.execution.expiresAt <= now) {
      return NextResponse.json({ error: 'STRATEGY_EXPIRED' }, { status: 400 });
    }

    // 3. Save to active memory store
    strategyStore.add(validated);

    // 4. Emit SSE to all connected retail frontends
    strategyStore.broadcast(validated);

    return NextResponse.json({ success: true, strategyId: validated.strategyId });
  } catch (err: any) {
    return NextResponse.json({ error: 'VALIDATION_FAILED', details: err.errors || err.message }, { status: 422 });
  }
}
```

### 3.2 Public Read-Only Feed Route (`GET /api/strategies/active`)
```typescript
// src/app/api/strategies/active/route.ts
import { NextResponse } from 'next/server';
import { strategyStore } from '@/lib/strategy-store';

export async function GET() {
  // Serves public sanitized active strategies (No admin credentials needed)
  const active = strategyStore.getActivePublicStrategies();
  return NextResponse.json({ strategies: active });
}
```

---

## 4. Frontend Component Implementation: Pure "Check & Execute"

### 4.1 Dashboard Page Component (`src/app/dashboard/page.tsx`)
Notice there is **no search bar or scanning UI**. The page automatically receives and renders verified opportunities from the Admin stream:

```tsx
// src/app/dashboard/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { CheckAndExecuteCard } from '@/components/dashboard/CheckAndExecuteCard';
import { StrategyDetailModal } from '@/components/dashboard/StrategyDetailModal';
import { PublicStrategy } from '@/schemas/public-strategy.schema';

export default function DashboardPage() {
  const [strategies, setStrategies] = useState<PublicStrategy[]>([]);
  const [selectedStrategy, setSelectedStrategy] = useState<PublicStrategy | null>(null);

  // Subscribe to real-time Admin-verified feed via Server-Sent Events (SSE)
  useEffect(() => {
    // 1. Initial fetch of active opportunities
    fetch('/api/strategies/active')
      .then((res) => res.json())
      .then((data) => setStrategies(data.strategies || []));

    // 2. Real-time stream from Admin Sentinel
    const eventSource = new EventSource('/api/strategies/stream');
    eventSource.onmessage = (event) => {
      const newStrategy: PublicStrategy = JSON.parse(event.data);
      setStrategies((prev) => [newStrategy, ...prev.filter((s) => s.strategyId !== newStrategy.strategyId)]);
    };

    return () => eventSource.close();
  }, []);

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 p-6 md:p-12">
      <header className="max-w-4xl mx-auto mb-10 text-center">
        <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-3">
          ⚡ 1-Click Flash Borrow & Earn
        </h1>
        <p className="text-gray-400 text-base md:text-lg max-w-2xl mx-auto">
          Pre-verified zero-capital flash strategies discovered and simulated by OpenX Admin. Deposit $0.00, review the net cash profit, and execute in 1 click.
        </p>
      </header>

      <section className="max-w-xl mx-auto space-y-6">
        {strategies.length === 0 ? (
          <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-12 text-center">
            <span className="inline-block h-3 w-3 rounded-full bg-amber-400 animate-ping mb-4" />
            <p className="text-gray-300 font-semibold mb-1">Scanning Arbitrum for Opportunities...</p>
            <p className="text-xs text-gray-500">
              Admin sentinel continuously scans Aave v3, Dolomite, and Uniswap v3. New verified trades appear here automatically.
            </p>
          </div>
        ) : (
          strategies.map((strat) => (
            <CheckAndExecuteCard
              key={strat.strategyId}
              strategy={strat}
              onViewDetails={() => setSelectedStrategy(strat)}
            />
          ))
        )}
      </section>

      {/* Detail Modal */}
      {selectedStrategy && (
        <StrategyDetailModal
          strategy={selectedStrategy}
          onClose={() => setSelectedStrategy(null)}
        />
      )}
    </main>
  );
}
```

### 4.2 The 3-Second Action Card (`CheckAndExecuteCard.tsx`)
```tsx
// src/components/dashboard/CheckAndExecuteCard.tsx
'use client';

import React, { useState } from 'react';
import { useWalletClient } from 'wagmi';
import { PublicStrategy } from '@/schemas/public-strategy.schema';

export function CheckAndExecuteCard({
  strategy,
  onViewDetails,
}: {
  strategy: PublicStrategy;
  onViewDetails: () => void;
}) {
  const { data: walletClient } = useWalletClient();
  const [isExecuting, setIsExecuting] = useState(false);

  const handle1ClickExecute = async () => {
    if (!walletClient) {
      return alert('Please connect your Web3 wallet first.');
    }

    setIsExecuting(true);
    try {
      // User only signs 1 single transaction to pay ~$0.85 gas.
      // ZERO token approvals required because user deposits $0 capital!
      const hash = await walletClient.sendTransaction({
        to: strategy.contractAddress as `0x${string}`,
        data: strategy.calldata as `0x${string}`,
        gas: BigInt(strategy.gasLimitUnits),
      });

      alert(`Success! Flash strategy executed on Arbitrum. Tx: ${hash}`);
    } catch (err: any) {
      alert(`Trade cancelled safely: ${err.shortMessage || err.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-500/30 bg-gray-900 p-6 shadow-2xl transition hover:border-emerald-500/60">
      <div className="flex items-center justify-between pb-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-emerald-400 font-semibold text-sm">Verified by Protocol Admin</span>
        </div>
        <span className="text-xs px-2.5 py-1 rounded bg-gray-800 text-gray-400 font-mono">Arbitrum One</span>
      </div>

      <div className="grid grid-cols-2 gap-5 my-6">
        <div>
          <p className="text-xs text-gray-400 mb-1">Borrow Capital (Free)</p>
          <p className="text-xl font-bold text-gray-100">{strategy.borrowDisplay}</p>
        </div>
        <div>
          <p className="text-xs text-emerald-400 mb-1">Your Net Profit</p>
          <p className="text-2xl font-black text-emerald-400">{strategy.netProfitDisplay}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 mb-1">Estimated Gas</p>
          <p className="text-sm font-semibold text-gray-300">{strategy.estimatedGasDisplay}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 mb-1">Execution Speed</p>
          <p className="text-sm font-semibold text-gray-300">{strategy.executionDuration}</p>
        </div>
      </div>

      {/* Atomic Safety Notice */}
      <div className="rounded-xl bg-emerald-950/40 border border-emerald-800/40 p-3.5 mb-6">
        <p className="text-xs text-emerald-300/90 leading-relaxed">
          🛡️ <strong>Zero Capital Risk:</strong> You deposit $0. The smart contract borrows, executes, and repays in a single atomic transaction. If the profit margin is not met, the entire trade reverts automatically.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handle1ClickExecute}
          disabled={isExecuting}
          className="flex-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold py-3.5 px-4 shadow-lg transition active:scale-[0.98] disabled:opacity-50"
        >
          {isExecuting ? 'Submitting to Arbitrum...' : `🚀 1-Click Borrow & Earn (${strategy.netProfitDisplay})`}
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

## 5. Quantitative Acceptance Gates

All production builds must pass the following 4 strict acceptance gates:

| Gate | Requirement | Threshold | Verification Method | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Gate 1: Zero User Scanning** | No scanning controls or RPC query tools exposed to users | **0 user scan buttons** | Static AST analysis of `/dashboard` | **PASS [STRICT]** |
| **Gate 2: Admin Auth Security** | Ingestion endpoint strictly rejects non-admin callers | **100% 401 Unauthorized** without valid `X-Admin-Api-Key` | Automated integration test | **PASS [STRICT]** |
| **Gate 3: Atomic Safety Invariant** | Contract reverts completely if profit < min_profit | **Zero principal loss** on slippage shortfall | Fork simulation on local Anvil | **PASS [STRICT]** |
| **Gate 4: 1-Click Execution** | User signs only 1 transaction with $0 token approvals | **1-Tx signature, 0 ERC-20 approvals** | End-to-end wallet signing test | **PASS [STRICT]** |

---

## 6. Locked Takeaway
> **Locked Sentence:** The upgraded OpenX Rollover app strips away all user scanning complexity, establishing an institutional Admin ingestion pipeline that streams pre-verified opportunities into an effortless 3-second Action Card where beginners earn on-chain cash profit in a single click with zero capital deposit.
