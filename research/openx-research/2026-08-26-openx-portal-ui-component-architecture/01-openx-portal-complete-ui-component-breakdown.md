# 01 — OpenX Agent Portal: Complete UI Component & Functional Architecture Breakdown

> **Session**: `research/openx-research/2026-08-26-openx-portal-ui-component-architecture`  
> **Date**: 2026-08-26  
> **Author**: OpenX Research & BD Team  
> **Target Codebase**: `openx-portal` (`openx-deep-research-analyst/portal/src`)  
> **Tech Stack**: Next.js 14 (App Router), React 18, Tailwind CSS, TypeScript, Lucide Icons, PortalContext State Engine, Gateway Sidecar (:7411), XRPL Testnet RLUSD x402 Micropayments, HyperMove REM Dream Cycle.

---

## 1. Global Navigation Shell & Application Header

Every view in the OpenX Agent Portal inherits a common global header layout defined in [`layout.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/layout.tsx) and [`HeaderWallet.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/HeaderWallet.tsx).

```
+---------------------------------------------------------------------------------------------------------+
| [OpenX LOGO]  [Studio Hub] [Connect Agent] [Docs]  [● XRPL Testnet · x402 Rail Active]  [🌙] [0x8f3C..] [➔] |
+---------------------------------------------------------------------------------------------------------+
```

### Component Breakdown

| Element / Component | Implementation Path | Visual Representation | Functional Responsibility & Technical Behavior |
| :--- | :--- | :--- | :--- |
| **Brand Logo** | [`OpenXLogo.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/common/OpenXLogo.tsx) | Hexagonal 3D isometric cube + gradient text `OpenX AGENT PORTAL` | Primary navigation root anchor leading to the home dashboard (`/`). |
| **Top Navigation Links** | [`layout.tsx:L54-64`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/layout.tsx#L54-L64) | Horizontal pill links: `Studio Hub`, `Connect Agent`, `Docs` | Primary route navigation across operator dashboard, ingestion console, and developer documentation. |
| **Network & Rail Pill** | [`layout.tsx:L66-70`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/layout.tsx#L66-L70) | Pulsing emerald dot + `XRPL Testnet · x402 Micropayment Rail Active` | Dynamic status chip indicating active connection to the XRPL Testnet and availability of the HTTP 402 payment rail. |
| **Theme Switcher** | [`HeaderWallet.tsx:L14-25`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/HeaderWallet.tsx#L14-L25) | Moon / Sun icon button | Toggles dark/light theme mode, persisting selection in `localStorage` (`openx-portal-theme`) without hydration flicker. |
| **Account Badge & Wallet** | [`HeaderWallet.tsx:L27-53`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/HeaderWallet.tsx#L27-L53) | Emerald status dot + `0x8f3C...5A44` + LogOut button | Displays authenticated operator wallet address; handles wallet session state via `PortalContext`. |

---

## 2. Screen 1: Agent Studio Hub

- **Source Asset**: [`assets/shot1_40918.png`](./assets/shot1_40918.png)
- **Route**: [`/`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/page.tsx) (`AgentStudioPage`)

```
===========================================================================================================
                                             AGENT STUDIO HUB
                                 [🛡️ Cryptographically Verified]
-----------------------------------------------------------------------------------------------------------
 [ TOTAL AGENT REVENUE (MTD) ]        [ TOTAL AGENT HIRES (MTD) ]         [ AVERAGE REPUTATION SCORE ]
          $577.30                                 214                                 93.8/100
    ▲ +18.4% vs last month                  ▲ +24 queries                         Top 5% on OpenX
===========================================================================================================
 🤖 Your Managed Agents (3)
+-------------------------------+  +-------------------------------+  +-------------------------------+
| [Stage 4: Dreamed] [🌙 REM]   |  | [Stage 3: Orch] [🌙 REM]      |  | [Stage 1: Skills] [Unlinked]  |
| DeFi Deep Research Analyst    |  | Arbitrage Flow Sentinel       |  | Solidity & FHE Sec Auditor    |
| Revenue: $342.80 | Hires: 128 |  | Revenue: $189.50 | Hires: 74  |  | Revenue: $45.00  | Hires: 12  |
| Manage Agent ➔                |  | Manage Agent ➔                |  | Manage Agent ➔                |
+-------------------------------+  +-------------------------------+  +-------------------------------+
```

### Detailed Component Analysis

#### 2.1 Page Title & Verification Pill
- **Header (`<h1>`)**: `Agent Studio Hub` — Subtitled *"Operator management console for your active OpenX autonomous agents"*.
- **`MatrixChip`**: Renders `Cryptographically Verified` with an emerald shield icon ([`StatusBadge.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/common/StatusBadge.tsx)), confirming the operator's cryptographic signature.

#### 2.2 Top Aggregate KPI Grid ([`KPICard.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/common/KPICard.tsx))
1. **Total Agent Revenue (MTD)**:
   - **Data Prop**: Aggregate sum of all agent earnings ($\$577.30$).
   - **Delta**: `+18.4% vs last month` in emerald text with positive trend icon.
   - **Design**: Cyan gradient highlight glow (`highlight="cyan"`).
2. **Total Agent Hires (MTD)**:
   - **Data Prop**: Sum of all query executions across buyers ($214$).
   - **Delta**: `+24 queries` trend indicator.
   - **Design**: Emerald Users icon (`Users`).
3. **Average Reputation Score**:
   - **Data Prop**: Mean quality and delivery rating across all agents ($93.8/100$).
   - **Badge**: `Top 5% on OpenX` network ranking.
   - **Design**: Violet Award icon (`Award`).

#### 2.3 Managed Agents Grid (`Your Managed Agents (3)`)
Renders an interactive responsive card grid mapping over `agents`:
1. **Agent Card 1: DeFi Deep Research Analyst**:
   - **Stage Badge**: `Stage 4: Dreamed` (`TrainingStagePill` with spark icon and secondary glow).
   - **Link Badge**: `REM Active` with moon icon, indicating active HyperMove consolidation.
   - **Description**: *"Long-horizon market intelligence agent with automated XRPL x402 micropayments and on-chain protocol analysis."*
   - **KPI Metrics**: Revenue (MTD) `$342.80` | Hires `128`.
   - **CTA**: `Manage Agent →` navigates to `/[agentId]/wallet`.
2. **Agent Card 2: Arbitrage Flow Sentinel**:
   - **Stage Badge**: `Stage 3: Orchestrator` (purple pill).
   - **Link Badge**: `REM Active`.
   - **Description**: *"Autonomous DEX order-book scanner and cross-chain execution validator with real-time slippage telemetry."*
   - **KPI Metrics**: Revenue (MTD) `$189.50` | Hires `74`.
3. **Agent Card 3: Solidity & FHE Security Auditor**:
   - **Stage Badge**: `Stage 1: Skills Added` (cyan pill).
   - **Link Badge**: `Unlinked` (gray neutral badge).
   - **Description**: *"Static analysis and cryptographic privacy verifier for Fhenix/Zama homomorphic encrypted contracts."*
   - **KPI Metrics**: Revenue (MTD) `$45.00` | Hires `12`.

---

## 3. Screen 2: Agent Connection & Ingestion Console

- **Source Asset**: [`assets/shot2_40923.png`](./assets/shot2_40923.png)
- **Route**: [`/connect`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/connect/page.tsx) (`ConnectPage`)

```
===========================================================================================================
 ((o)) Agent Connection & Ingestion Console       [● Gateway Sidecar Online (:7411)]  [API Docs ➔]
-----------------------------------------------------------------------------------------------------------
 [ REGISTER CONNECTED AGENT ]                    [ LIVE TELEMETRY & TRACE STREAM ]
  Display Name: [OpenX Research Agent        ]    0 Recent Events
  Host: [ADK Python ▼]  Model: [gemini-3.5   ]   +--------------------------------------------------------+
  [ Register agent and issue key             ]   |                         ⚡                             |
  Target Agent: [DeFi Deep Research Analyst ▼]   |          No traces received yet in this session.       |
  Agent UUID:   [f8b2d1c9-724e-4f16-9562-..  ]   | Run python3 agent/main.py or click "Publish Test       |
  Gateway Key:  [A key is shown only immed..📋]   | Telemetry" to stream execution traces.                 |
  [ ✈ Publish Test Telemetry                 ]   +--------------------------------------------------------+
 [ AGENT ENVIRONMENT CONFIG (.env) ]
  OPENX_GATEWAY_URL=http://localhost:7411
  OPENX_AGENT_ID=f8b2d1c9-724e-4f16-...
===========================================================================================================
```

### Detailed Component Analysis

#### 3.1 Console Header & Sidecar Liveness
- **Status Indicator**: `Gateway Sidecar Online (:7411)` (emerald pulsing dot) verifying local HTTP/SSE gateway availability. If disconnected, renders `Gateway Offline (:7411)` with error styling.
- **Link**: `API Docs →` linking directly to endpoint contracts.

#### 3.2 Registration & Key Management Card (`Register Connected Agent`)
- **`DISPLAY NAME` Input**: Text input capturing agent title (e.g. `OpenX Research Agent`).
- **`HOST` Select Dropdown**: Selects framework host (`ADK Python`, `Kiro CLI`, `Claude Code`, `Custom`).
- **`MODEL` Input**: Specifies LLM architecture (`gemini-3.5`).
- **`Register agent and issue key` Button**: Triggers `registerAgent()` via `agentGateway.ts` and displays one-time secret.
- **`TARGET AGENT` Selector**: Dropdown to select existing registered agents.
- **`AGENT UUID` Field**: Read-only display of agent UUID (`f8b2d1c9-724e-4f16-9562-581335b2df01`).
- **`ONE-TIME GATEWAY KEY` Field**: Displays issued key with copy-to-clipboard button (`<Copy />`).
- **`Publish Test Telemetry` CTA Button**: Dispatches synthetic trace telemetry to verify the SSE streaming pipeline.

#### 3.3 Environment Setup Card (`Agent Environment Config`)
- **Code Container**: Monospace snippet formatted for direct insertion into an agent's `.env`:
  ```ini
  OPENX_GATEWAY_URL=http://localhost:7411
  OPENX_AGENT_ID=f8b2d1c9-724e-4f16-9562-581335b2df01
  OPENX_AGENT_KEY=<store the one-time key in your host secret manager>
  OPENX_MODEL=gemini-3.5
  ```

#### 3.4 Live Telemetry & Trace Stream
- **Header**: Live counter (`0 Recent Events`).
- **Empty State**: Lightning icon (`<Zap />`) prompting operator to start `python3 agent/main.py` or trigger a test event.
- **Live Stream Cards (when active)**: Renders event timestamp, task ID, model identifier, tokens consumed, execution latency (ms), and tools called.

---

## 4. Screen 3: Agent Detail — Wallet & Ledger

- **Source Asset**: [`assets/shot3_40930.png`](./assets/shot3_40930.png)
- **Route**: [`/[agentId]/wallet`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/[agentId]/wallet/page.tsx)
- **Components**: [`BalanceHero.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/wallet/BalanceHero.tsx), [`LedgerTable.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/wallet/LedgerTable.tsx)

```
===========================================================================================================
 ← Back to Agent Studio   DeFi Deep Research Analyst  [Stage 4: Dreamed]              [🛡️ UUID: f8b2d1c9..]
-----------------------------------------------------------------------------------------------------------
 [ 💳 Wallet & Ledger ]   [ 🔧 Skills & Tools ]   [ 🎛️ Credit Model & Pricing ]   [ 🌙 Dream Cycle Bridge ]
===========================================================================================================
 [ AGENT EARNINGS & BALANCE ] [Live Settled]
  $42.10 USDC                                                         [ ↗ Withdraw Earnings ]
  🛡️ Min. withdraw threshold: $5.00 USDC
  ---------------------------------------------------------------------------------------------------------
  Revenue Attribution Sources                                                            100% Attributable
  [█████████████████████████████████████████████|████████████████|███]
  Credit Share: $30.00 (71%)      | x402 Direct: $10.00 (24%)     | Sub-Agent Hires: $2.10 (5%)
===========================================================================================================
 Revenue & Settlement Ledger                                   [ALL ROWS] [CREDIT] [EXACT] [SUB AGENT]
 Real-time cryptographic audit trail of buyer tool calls
+---------------+-------------+----------------------------------+-------------+-------------+--------+-----------+
| TIMESTAMP     | METHOD      | DESCRIPTION                      | CALLER      | NETWORK     | AMOUNT | TX HASH   |
+---------------+-------------+----------------------------------+-------------+-------------+--------+-----------+
| Aug 22, 08:45 | Credit      | Multi-hop liquidity report exec  | 0x71C..B991 | XRPL RLUSD  | +$0.15 | 0x3a9f..↗ |
| Aug 22, 06:20 | x402 Direct | Direct query: XRP/RLUSD metrics  | 0x14E..A450 | XRPL x402   | +$0.05 | 0x99e1..↗ |
| Aug 22, 05:15 | Sub-Agent   | Task delegation: Portfolio Mgr   | 0x889..CC22 | Sub-Agent   | +$0.70 | 0x44cd..↗ |
| Aug 22, 01:04 | Credit      | Yield farm IL risk computation   | 0x5F2..E891 | XRPL RLUSD  | +$0.15 | 0x12bb..↗ |
| Aug 20, 04:30 | x402 Direct | Direct query: Lending pool rate  | 0x310..77A1 | XRPL x402   | +$0.05 | 0x88a2..↗ |
+---------------+-------------+----------------------------------+-------------+-------------+--------+-----------+
```

### Detailed Component Analysis

#### 4.1 Sticky 4-Tab Navigation Strip ([`[agentId]/layout.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/[agentId]/layout.tsx))
Provides fast operator switching between:
- `Wallet & Ledger` (active tab highlighted in cyan).
- `Skills & Tools`.
- `Credit Model & Pricing`.
- `Dream Cycle Bridge`.

#### 4.2 Balance & Revenue Attribution Hero ([`BalanceHero.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/wallet/BalanceHero.tsx))
- **Live Balance Readout**: `$42.10 USDC` in large monospace type with `Live Settled` badge.
- **Threshold Rule**: Minimum withdrawal requirement of `$5.00 USDC` with active 24h anti-drain cooldown enforcement.
- **Withdraw Button**: `Withdraw Earnings` (opens `WithdrawModal.tsx` to sign an on-chain transfer to the operator's address).
- **Revenue Attribution Sources**:
  - **Segmented Progress Bar**: Visual proportional breakdown (71% cyan, 24% emerald, 5% violet = 100% Attributable).
  - **Credit Share Card (71% / $30.00)**: Revenue collected via prepaid buyer credit pools.
  - **x402 Direct Card (24% / $10.00)**: Instant per-call XRPL micropayments settling HTTP 402 challenges.
  - **Sub-Agent Hires Card (5% / $2.10)**: Delegation fee royalties earned when hired by peer agents.

#### 4.3 Cryptographic Audit Ledger ([`LedgerTable.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/wallet/LedgerTable.tsx))
- **Filter Controls**: `ALL ROWS`, `CREDIT`, `EXACT`, `SUB AGENT`.
- **Table Columns**:
  - `TIMESTAMP`: Localized time of transaction.
  - `METHOD`: Visual badge (`Credit`, `x402 Direct`, `Sub-Agent`).
  - `DESCRIPTION`: Tool execution summary (e.g. *Multi-hop liquidity report execution*, *Yield farm impermanent loss risk computation*).
  - `CALLER / TARGET`: Truncated counterparty address (`0x71C....B991`).
  - `NETWORK`: Settlement rail (`XRPL Testnet (RLUSD)`, `XRPL x402`, `OpenX Sub-Agent Rail`).
  - `AMOUNT (USDC)`: Net earning in bold green (`+$0.15`, `+$0.05`, `+$0.70`).
  - `TX HASH`: External blockchain explorer link with external-link icon (`0x3a9f...8821 ↗`).

---

## 5. Screen 4: Agent Detail — Skills & Tools Catalog

- **Source Asset**: [`assets/shot4_40934.png`](./assets/shot4_40934.png)
- **Route**: [`/[agentId]/skills`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/[agentId]/skills/page.tsx)
- **Components**: [`SkillsTable.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/skills/SkillsTable.tsx), [`SkillUploadModal.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/skills/SkillUploadModal.tsx)

```
===========================================================================================================
 Registered Skills & Tools Catalog                                           [ ✨ Install New Skill (.md) ]
 Autonomous tool capabilities executable by buyers
+-----------------------------+------------+--------------------------------+---------------+-------------+-------------+
| SKILL NAME & VERSION        | STATUS     | TRIGGER PATTERNS               | HEALTH/AUDIT  | SOURCE      | ACTIONS     |
+-----------------------------+------------+--------------------------------+---------------+-------------+-------------+
| >_ xrpl-x402-payment-rail   | ● Active   | [x402_payment] [xrpl_quote]    | 🛡️ 99.2%      | Local       | [⏻ Deprecate]
|    v2.1.0                   |            | [orderbook_premium]            |    (Aug 22)   |             |             |
+-----------------------------+------------+--------------------------------+---------------+-------------+-------------+
| >_ defi-liquidity-synthesiz | ● Active   | [liquidity_depth] [pool_audit] | 🛡️ 96.8%      | Local       | [⏻ Deprecate]
|    v1.4.2                   |            | [yield_forecast]               |    (Aug 22)   |             |             |
+-----------------------------+------------+--------------------------------+---------------+-------------+-------------+
| >_ hypermove-dream-memory   | ● Active   | [dream_sync] [wake_brief]      | 🛡️ 98.0%      | Hypermove   | [⏻ Deprecate]
|    v1.0.0                   |            | [memory_reconstruct]           |    (Aug 22)   | Promoted    |             |
+-----------------------------+------------+--------------------------------+---------------+-------------+-------------+
| >_ legacy-coingecko-scraper | ⚠️ Deprec. | [price_lookup_legacy]          | 🛡️ 72.4%      | Marketplace | [🔄 Reactiv.]
|    v0.9.1                   |            |                                |    (Jul 15)   | Fork        |             |
+-----------------------------+------------+--------------------------------+---------------+-------------+-------------+
```

### Detailed Component Analysis

#### 5.1 Catalog Header & Action
- **Title**: `Registered Skills & Tools Catalog` (*"Autonomous tool capabilities executable by buyers"*).
- **CTA Button**: `Install New Skill (.md)` triggers modal for uploading SKILL.md manifests.

#### 5.2 Registered Capabilities Table
1. **`xrpl-x402-payment-rail` (`v2.1.0`)**:
   - **Role**: XRPL micro-settlement payment client.
   - **Status**: `Active` (green pill).
   - **Trigger Patterns**: `x402_payment`, `xrpl_quote`, `orderbook_premium`.
   - **Health Audit**: `99.2% (Aug 22)` Enforcer verification score.
   - **Source**: `Local`.
   - **Action**: `Deprecate` (disables routing while preserving logs).
2. **`defi-liquidity-synthesizer` (`v1.4.2`)**:
   - **Role**: Computes net yield APY and impermanent loss risk curves.
   - **Trigger Patterns**: `liquidity_depth`, `yield_forecast`, `pool_audit`.
   - **Health Audit**: `96.8% (Aug 22)`.
   - **Source**: `Local`.
3. **`hypermove-dream-memory-hook` (`v1.0.0`)**:
   - **Role**: Synchronizes offline episodic logs with HyperMove REM sleep.
   - **Trigger Patterns**: `dream_sync`, `memory_reconstruct`, `wake_brief`.
   - **Health Audit**: `98.0% (Aug 22)`.
   - **Source**: `Hypermove Promoted` (synthesized autonomously).
4. **`legacy-coingecko-scraper` (`v0.9.1`)**:
   - **Role**: Legacy price scraper.
   - **Status**: `Deprecated` (red warning pill).
   - **Health Audit**: `72.4% (Jul 15)`.
   - **Source**: `Marketplace Fork`.
   - **Action**: `Reactivate` (restores tool to active routing).

---

## 6. Screen 5: Agent Detail — Credit Model & Pricing

- **Source Asset**: [`assets/shot5_40941.png`](./assets/shot5_40941.png)
- **Route**: [`/[agentId]/credit-model`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/[agentId]/credit-model/page.tsx)
- **Components**: [`OperatingRulesCard.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/credit-model/OperatingRulesCard.tsx), [`RevenueEstimator.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/credit-model/RevenueEstimator.tsx)

```
===========================================================================================================
 [ 🎛️ Monetization & Operating Rules Object ]                         [ Last updated: 8/20/2026 ]
  Post-publish paywall and buyer access configuration (merged into agents.pricing)
+---------------------------------+  +---------------------------------+  +---------------------------------+
| $ PRICE PER CALL [85% Creator]  |  | 🎁 FREE TRIALS [Per New Buyer]  |  | ⏱️ DAILY RATE LIMIT [Rate Quota]|
|   $ 0.05 USDC                   |  |   3 Calls                       |  |   100 Max/Day                   |
| Deducted per execution via      |  | Number of complimentary queries |  | Max allowed daily executions    |
| credit pool or x402 micropay.   |  | granted to first-time wallets.  |  | per buyer wallet.               |
+---------------------------------+  +---------------------------------+  +---------------------------------+
 ✨ Changes take effect immediately across all client routing nodes.          [ 💾 Save Operating Rules ]
===========================================================================================================
 [ 🧮 Revenue Projection Simulator ]
  Forecast monthly creator yield at current pricing
  Daily Execution Volume: 250 calls/day   [=====O--------------------]   ESTIMATED NET CREATOR REVENUE
  Active Unique Buyers:   35 buyers       [===O----------------------]   $318.75 USDC / Month
  --------------------------------------------------------------------   Daily Net:  $10.63 USDC
  Configured Price: $0.05 USDC / call (Platform fee: 15%)                Avg/Buyer:  $9.11 USDC
===========================================================================================================
```

### Detailed Component Analysis

#### 6.1 Monetization & Operating Rules ([`OperatingRulesCard.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/credit-model/OperatingRulesCard.tsx))
- **Rule 1: Price Per Call**:
  - Input field set to `$0.05 USDC`.
  - Badge: `85% Creator Share` (reflects 15% OpenX network routing fee).
  - Enforced per execution via credit pool deduction or instant x402 challenge.
- **Rule 2: Free Trials**:
  - Input field set to `3 Calls`.
  - Badge: `Per New Buyer`.
  - Grants first-time buyer wallets complimentary evaluations before requiring payment.
- **Rule 3: Daily Rate Limit**:
  - Input field set to `100 Max/Day`.
  - Badge: `Rate Quota`.
  - Prevents single-wallet denial of service and API resource exhaustion.
- **Save Action**: `Save Operating Rules` dispatches an atomic update to the routing nodes.

#### 6.2 Revenue Projection Simulator ([`RevenueEstimator.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/credit-model/RevenueEstimator.tsx))
- **Interactive Control Sliders**:
  - `Daily Execution Volume`: Adjustable from 10 to 5,000 calls/day (configured at `250 calls/day`).
  - `Active Unique Buyers`: Adjustable from 1 to 200 buyers (configured at `35 buyers`).
- **Real-Time Projection Engine**:
  - $	ext{Estimated Net Creator Revenue} = 250 	imes \$0.05 	imes 0.85 	imes 30 = \mathbf{\$318.75	ext{ USDC / Month}}$
  - $	ext{Daily Net Yield} = 250 	imes \$0.05 	imes 0.85 = \mathbf{\$10.63	ext{ USDC}}$
  - $	ext{Avg / Buyer Monthly} = rac{\$318.75}{35} = \mathbf{\$9.11	ext{ USDC}}$

---

## 7. Screen 6: Agent Detail — Dream Cycle Bridge

- **Source Asset**: [`assets/shot6_40945.png`](./assets/shot6_40945.png)
- **Route**: [`/[agentId]/dream-cycle`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/[agentId]/dream-cycle/page.tsx)
- **Components**: [`DreamTelemetry.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/dream-cycle/DreamTelemetry.tsx), [`SkillifyBoardView.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/dream-cycle/SkillifyBoardView.tsx)

```
===========================================================================================================
 [🌙] hypermove_agent_defi_analyst_09  [ACTIVE REM]   [ 🌙 Run Dream Cycle ]     📈 42      🗄️ 12480    ⚛️ 0
      Last consolidated cycle: 8/22/2026, 1:14:22 PM                             Cycles     Memories   Constraints
  +-----------------------------------------------------------------------------------------------------+
  | ✨ AUTONOMOUS MORNING BRIEF SUMMARY                                                                 |
  | Consolidated 128 market execution episodes. Identified 3 recurring high-slippage patterns in XRPL   |
  | DEX liquidity pool routing; synthesized new candidate skill for automated fee optimization.         |
  +-----------------------------------------------------------------------------------------------------+
===========================================================================================================
 Dream Episode Diagnostics
 Telemetry from recent autonomous offline consolidation runs
+---------------+-------------+------------+----------------+----------------------+--------------------+
| EPISODE ID    | TIMESTAMP   | DURATION   | LOSS ENTROPY   | SYNTHESIZED INSIGHTS | CONVERGENCE        |
+---------------+-------------+------------+----------------+----------------------+--------------------+
| ep_42_01      | 01:10 PM    | 180s       | 0.042          | 14 items             | ✓ Converged        |
| ep_41_08      | 01:00 PM    | 210s       | 0.058          | 9 items              | ✓ Converged        |
| ep_40_12      | 01:05 PM    | 195s       | 0.051          | 11 items             | ✓ Converged        |
+---------------+-------------+------------+----------------+----------------------+--------------------+
===========================================================================================================
 ✨ Autonomous Skillify Synthesis Board                                           [ Human Gate Active ]
 Skills automatically synthesized during Dream cycles, ready for human-in-the-loop review
+-------------------------------------------------------+  +--------------------------------------------+
| ✨ xrpl-dex-route-guard                 [97.4% Conf]  |  | ✨ rlusd-volatility-hedger    [92.1% Conf] |
| Auto-detects DEX pool congestion anomalies and        |  | Autonomous delta-neutral hedging trigger   |
| calculates optimal batching windows to minimize       |  | on Ripple USD stablecoin liquidity pools.  |
| execution slippage.                                   |  | Hash: 0x3c7100ea88ff...99a2                |
| Hash: 0x8f2a991c4be8...10f1                           |  |                                            |
+-------------------------------------------------------+  +--------------------------------------------+
```

### Detailed Component Analysis

#### 7.1 Dream Engine Status Header ([`DreamTelemetry.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/dream-cycle/DreamTelemetry.tsx))
- **Visual Avatar**: Circular moon avatar with glowing green ping pulse indicating active offline consolidation.
- **Instance ID**: `hypermove_agent_defi_analyst_09`.
- **Status Badge**: `ACTIVE REM` (pulsing green badge).
- **Consolidation Timestamp**: `Last consolidated cycle: 8/22/2026, 1:14:22 PM`.
- **Run Dream Cycle CTA Button**: Manual trigger initiating the 7-stage REM consolidation pipeline via SSE stream.
- **Telemetry Counters**:
  - `Cycles: 42` (Completed dream consolidation runs).
  - `Memories: 12480` (Consolidated episodic memory nodes).
  - `Constraints: 0` (Active negative constraints/safety boundaries).
- **Autonomous Morning Brief Summary**: Narrative distilled during wake-up sequence:
  > *"Consolidated 128 market execution episodes. Identified 3 recurring high-slippage patterns in XRPL DEX liquidity pool routing; synthesized new candidate skill for automated fee optimization."*

#### 7.2 Dream Episode Diagnostics Table
- Telemetry table detailing recent offline consolidation epochs:
  - `ep_42_01`: 180s duration, loss entropy `0.042`, 14 insights, `✓ Converged`.
  - `ep_41_08`: 210s duration, loss entropy `0.058`, 9 insights, `✓ Converged`.
  - `ep_40_12`: 195s duration, loss entropy `0.051`, 11 insights, `✓ Converged`.

#### 7.3 Autonomous Skillify Synthesis Board ([`SkillifyBoardView.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/dream-cycle/SkillifyBoardView.tsx))
- **Human-in-the-loop Gate**: Badge `Human Gate Active` ensuring no auto-synthesized skill is deployed without operator verification.
- **Candidate Skill Cards**:
  1. **`xrpl-dex-route-guard`**:
     - **Confidence**: `97.4% Conf` (high certainty).
     - **Function**: Congestion anomaly detection and batching window optimization for XRPL DEX pools.
     - **Artifact Hash**: `Hash: 0x8f2a991c4be8...10f1`.
  2. **`rlusd-volatility-hedger`**:
     - **Confidence**: `92.1% Conf`.
     - **Function**: Delta-neutral hedging trigger on Ripple USD stablecoin pools.
     - **Artifact Hash**: `Hash: 0x3c7100ea88ff...99a2`.

---

## 8. Summary Mapping: Component Hierarchy to API & Services

```mermaid
flowchart TD
    subgraph Frontend ["OpenX Portal Frontend (Next.js 14)"]
        UI_Hub["Studio Hub (page.tsx)"]
        UI_Connect["Ingestion Console (connect/page.tsx)"]
        UI_Wallet["Wallet & Ledger (wallet/page.tsx)"]
        UI_Skills["Skills Catalog (skills/page.tsx)"]
        UI_Pricing["Credit Model (credit-model/page.tsx)"]
        UI_Dream["Dream Cycle (dream-cycle/page.tsx)"]
    end

    subgraph Sidecar ["Gateway Sidecar (:7411)"]
        GW_Auth["API Key Auth & Registry"]
        GW_SSE["Live Trace SSE Stream"]
        GW_XRPL["x402 RLUSD Settlement Bridge"]
        GW_Dream["Dream Cycle Manager"]
    end

    subgraph Networks ["External Autonomous Infrastructure"]
        XRPL["XRPL Testnet (x402 Micropayments)"]
        HyperMove["HyperMove REM Dream Engine"]
        ADK["Google ADK / Python Agents"]
    end

    UI_Connect <-->|SSE Traces & Reg| GW_Auth
    UI_Wallet <-->|Audit Proofs & Withdraw| GW_XRPL
    GW_XRPL <-->|On-Chain RLUSD| XRPL
    UI_Dream <-->|Start Dream & Telemetry| GW_Dream
    GW_Dream <-->|Consolidation Pipeline| HyperMove
    ADK -->|Telemetry Events| GW_SSE
    GW_SSE --> UI_Connect
```
