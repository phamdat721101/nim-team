# 06 — Deep Dive: Format 1 (WebMCP Server & Autonomous Agent SDK)

> **Module:** Technical Implementation & Developer Surfaces · **Protocols:** WebMCP (Streamable HTTP SSE), x402 Micropayments, ERC-4337, Safe MultiSend · **Package:** `@openx/rollover-kit`

---

## 1. System Topology & Connection Architecture

Format 1 is built for **autonomous software agents, algorithmic trading desks, and quantitative yield vaults**. Rather than rendering a graphical user interface for a human, it delivers high-density financial intelligence and execution rails directly into an agent's cognitive loop via two primary interfaces:
1. **The WebMCP Tool Surface (Zero-Code Agent Ingestion)**: Exposes typed tools over Server-Sent Events (SSE) compliant with the Model Context Protocol (MCP).
2. **The Standalone TypeScript / Python SDK (`@openx/rollover-kit`)**: A programmatic library for custom bot frameworks (ElizaOS, Virtuals, LangGraph, AutoGPT).

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ FORMAT 1 ARCHITECTURAL TOPOLOGY                                                        │
│                                                                                        │
│   ┌────────────────────────────────────────────────────────────────────────────────┐   │
│   │ EXTERNAL AI AGENT (Claude 3.5, Gemini 1.5, DeepSeek, Custom Llama 3)           │   │
│   │ • Runtime: ElizaOS / Virtuals / LangGraph / Cursor / Claude Desktop            │   │
│   │ • Local Session Key: Scoped ERC-4337 or Safe Delegated Signer (No Root Key)    │   │
│   └───────────────────────┬────────────────────────────────▲───────────────────────┘   │
│                           │ 1. Tool Call                   │ 4. Verified State Card    │
│                           │ (HTTP POST JSON-RPC)           │ (Streamable HTTP SSE)     │
│                           ▼                                │                           │
│   ┌────────────────────────────────────────────────────────┴───────────────────────┐   │
│   │ OPENX GATEWAY WEBMCP SERVER (:7411)                                            │   │
│   │ • Auth & Payment Gate: Intercepts requests with RFC-9457 x402 Challenge        │   │
│   │ • Context Synthesizer: Queries Redis state cache for 118-token Decision Cards  │   │
│   │ • Pre-Flight Engine: Triggers `revm` in-memory EVM state-fork simulation       │   │
│   └───────────────────────┬────────────────────────────────▲───────────────────────┘   │
│                           │ 2. Settle Micropayment         │ 3. Return Sim Results     │
│                           ▼                                │                           │
│   ┌────────────────────────────────────────────────────────┴───────────────────────┐   │
│   │ ON-CHAIN EXECUTION & TELEMETRY RAILS                                           │   │
│   │ • Settlement: n-payment x402 payment channel (0.01 USDC on Base / Arbitrum)   │   │
│   │ • Simulation Sandbox: `revm` local block cache (0 gas cost, < 5ms latency)     │   │
│   │ • Execution Harness: Safe MultiSend / Balancer Flashloan / Morpho / Pendle     │   │
│   └────────────────────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. The x402 Micropayment Protocol Lifecycle

To monetize the context pipeline without requiring enterprise SaaS contracts, credit cards, or centralized API keys, Format 1 implements the **HTTP 402 Payment Required** standard powered by `n-payment SDK`:

```
AGENT / CLIENT                                                OPENX WEBMCP GATEWAY (:7411)
      │                                                                    │
      │ 1. POST /mcp/tools/get_rollover_context_cards                      │
      │───────────────────────────────────────────────────────────────────>│
      │                                                                    │
      │ 2. HTTP 402 Payment Required                                       │
      │    Header: X-Payment-Challenge: quoteId="q_9a8f2", amount="0.01"   │
      │    merchant="0xOpenXMerchant...", rail="eip155:42161" (Arbitrum)   │
      │<───────────────────────────────────────────────────────────────────│
      │                                                                    │
      │ [Client SDK auto-signs 0.01 USDC payment voucher via n-payment]    │
      │                                                                    │
      │ 3. POST /mcp/tools/get_rollover_context_cards                      │
      │    Header: X-Payment-Signature: "0x3b89f...nonce_781"              │
      │    Header: X-Payment-Quote-Id: "q_9a8f2"                           │
      │───────────────────────────────────────────────────────────────────>│
      │                                                                    │
      │ [Gateway verifies voucher on-chain/state channel in < 15ms]        │
      │                                                                    │
      │ 4. HTTP 200 OK (Streamable SSE)                                    │
      │    Body: { status: "success", card: { ... 118 tokens ... } }       │
      │<───────────────────────────────────────────────────────────────────│
```

### Protocol Invariants:
- **Zero Human Friction**: The agent’s local wallet automatically signs and caches payment channels.
- **Pay-As-You-Go**: If the agent evaluates 100 positions, it pays exactly $1.00. No $5,000/month recurring commitments.
- **Sybil Defense**: Prevents malicious actors from spamming the `revm` simulation cluster.

---

## 3. WebMCP Tool Suite Specification

The WebMCP server exports four typed tools that form the complete decision and execution pipeline:

### Tool 1: `inspect_rollover_opportunities`
Scans monitored debt positions and filters for rate-kink breaches or approaching maturity.

```typescript
// Tool Input
export interface InspectOpportunitiesInput {
  min_net_benefit_bps?: number; // Default: 150 bps (1.50% net APY uplift)
  urgency_filter?: 'ALL' | 'CRITICAL_ONLY'; // Filter for dH/dt < -0.02 or U > 90%
  target_protocols?: ('morpho' | 'pendle' | 'aave_v3' | 'euler_v2')[];
}

// Tool Output
export interface InspectOpportunitiesOutput {
  total_opportunities_found: number;
  critical_count: number;
  opportunities: Array<{
    card_id: string;
    position_id: string;
    current_market: string;
    target_market: string;
    net_apy_delta_bps: number;
    hours_to_maturity: number;
    urgency: 'LOW' | 'MODERATE' | 'HIGH_URGENCY' | 'CRITICAL_IMMEDIATE';
  }>;
}
```

---

### Tool 2: `get_rollover_context_card`
Retrieves the high-density, pre-labeled **Decision Context Card** (~118 tokens).

```typescript
// Tool Input
export interface GetContextCardInput {
  card_id: string;
}

// Tool Output (Injected directly into LLM cognitive context)
export interface GetContextCardOutput {
  card_id: string;
  yaml_context: string; // The 118-token pre-formatted YAML string
  structured_card: {
    regime: 'UTILIZATION_KINK_BREACH' | 'STABLE_EQUILIBRIUM' | 'LIQUIDITY_RUN';
    current_health_factor: number;
    health_gradient_per_day: number;
    recommended_route_archetype: 'ATOMIC_FLASH_MIGRATE' | 'ROLL_FORWARD_PT';
    estimated_annual_savings_usd: number;
    payback_period_hours: number;
    simulation_preflight_passed: boolean;
  };
}
```

---

### Tool 3: `simulate_rollover_route`
Executes an in-memory EVM state-fork simulation (`revm`) on the latest block to prove zero-slippage execution before signing.

```typescript
// Tool Input
export interface SimulateRouteInput {
  card_id: string;
  max_slippage_bps?: number; // Default: 15 bps (0.15%)
  flashloan_provider?: 'BalancerV2' | 'UniswapV3' | 'AaveV3';
}

// Tool Output
export interface SimulateRouteOutput {
  success: boolean;
  block_simulated: number;
  gas_estimate: number;
  gas_cost_usd: number;
  experienced_slippage_bps: number;
  pre_execution_health: number;
  post_execution_health: number;
  calldata_bundle: {
    to: string;        // Safe MultiSend or n-payment ExecutionRouter
    data: string;      // Packed atomic flashloan calldata
    value: string;     // '0x0'
  };
  revert_reason?: string;
}
```

---

### Tool 4: `execute_rollover_intent`
Dispatches the verified atomic batch to private RPC relays (Flashbots / Titan Builder) using the agent's scoped session key.

```typescript
// Tool Input
export interface ExecuteIntentInput {
  card_id: string;
  calldata_bundle: {
    to: string;
    data: string;
  };
  agent_session_signature: string; // Signed EIP-712 payload authorizing execution
}

// Tool Output
export interface ExecuteIntentOutput {
  status: 'MINED' | 'REVERTED';
  transaction_hash: string;
  block_number: number;
  explorer_url: string;
  execution_summary: {
    debt_repaid_usd: number;
    new_debt_drawn_usd: number;
    interest_saved_annualized_usd: number;
    actual_gas_spent_usd: number;
  };
}
```

---

## 4. Standalone TypeScript SDK Architecture: `@openx/rollover-kit`

For developers building custom bot workflows without MCP, the entire system is wrapped in an idiomatic, strongly-typed TypeScript SDK:

```typescript
import { OpenXRolloverClient } from '@openx/rollover-kit';
import { createWalletClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { arbitrum } from 'viem/chains';

// 1. Initialize Client with Delegated Session Key & x402 Micropayment Wallet
const sessionAccount = privateKeyToAccount(process.env.AGENT_SESSION_KEY as `0x${string}`);
const client = new OpenXRolloverClient({
  gatewayUrl: 'https://gateway.openx.ai:7411',
  chain: arbitrum,
  account: sessionAccount,
  x402Config: {
    paymentToken: 'USDC',
    maxBudgetPerDayUsd: 10.0, // Hard cap on context card purchases
  },
  policyBounds: {
    maxSlippageBps: 15,       // Max 0.15% DEX slippage allowed
    minPostHealthFactor: 1.15, // Never allow rollover if post-H < 1.15
  }
});

// 2. Continuous Agent Loop
async function runAutonomousRolloverWatcher() {
  console.log('🔍 Scanning monitored credit lines for rate kinks...');
  
  // Queries gateway; handles x402 challenge automatically under the hood
  const opportunities = await client.inspectOpportunities({
    urgencyFilter: 'CRITICAL_ONLY',
    minNetBenefitBps: 200 // Only alert if >= 2.00% net APY improvement
  });

  for (const opp of opportunities) {
    console.log(`⚠️ Alert: Position ${opp.position_id} breached kink! Net delta: +${opp.net_apy_delta_bps} bps`);

    // Fetch the 118-token Context Card
    const card = await client.getContextCard(opp.card_id);
    
    // Pass card.yaml_context to LLM reasoning engine or evaluate policy rules
    console.log('📄 Ingested Context Card:\n', card.yaml_context);

    // Run Pre-Flight In-Memory Simulation
    const simResult = await client.simulateRoute(opp.card_id);
    if (!simResult.success) {
      console.warn(`❌ Simulation failed: ${simResult.revert_reason}. Aborting execution.`);
      continue;
    }

    console.log(`✅ Pre-flight simulation passed (Gas: $${simResult.gas_cost_usd}, Slippage: ${simResult.experienced_slippage_bps} bps)`);

    // Dispatch Atomic Execution via Private RPC Relays
    const receipt = await client.executeIntent({
      cardId: opp.card_id,
      calldataBundle: simResult.calldata_bundle,
    });

    console.log(`🚀 Rollover successfully mined in block ${receipt.block_number}!`);
    console.log(`🔗 Explorer: ${receipt.explorer_url}`);
    console.log(`💰 Annual Interest Saved: $${receipt.execution_summary.interest_saved_annualized_usd}`);
  }
}
```

---

## 5. Security & Delegation: Scoped Session Keys (Zero Private Key Risk)

A critical failure mode of naive crypto bots is providing the LLM agent with the root private key of a multi-million-dollar treasury.

In Format 1, the agent **never touches the root key**:
1. **The Vault is a Safe (Multi-Sig) or ERC-4337 Smart Account**.
2. The treasury owner deploys an on-chain **Zodiac Scope Guard** or **ERC-4337 Session Key Module** granting the agent’s public address restricted execution rights:
   - **Target Contract Whitelist**: The agent can *only* interact with the `OpenXExecutionRouter`, `BalancerVault`, and `MorphoBlue`. Any call to transfer funds to an external EOA reverts instantly on-chain.
   - **Method Whitelist**: Can only invoke `executeAtomicFlashMigration()`. Cannot call `withdraw()`, `approve()`, or `setOwner()`.
   - **Daily Limit**: Can refinance debt up to $5,000,000/day, but cannot transfer out a single dollar of unbacked collateral.
   - **Invariable Health Guard**: An on-chain modifier requires that `HealthFactor_after >= HealthFactor_before`.

```solidity
// On-Chain Session Key Policy Invariant
modifier validateRolloverSafety(Id marketId, address user) {
    uint256 healthBefore = getHealthFactor(marketId, user);
    _;
    uint256 healthAfter = getHealthFactor(marketId, user);
    require(healthAfter >= healthBefore, "PolicyViolation: Health Factor Degraded");
    require(healthAfter >= MIN_POST_HEALTH_FACTOR, "PolicyViolation: Sub-Threshold Health");
}
```

---

## 6. End-to-End Walkthrough: What Happens in 1,200 Milliseconds

```
TIMELINE (T = 0ms to 1200ms)
──────────────────────────────────────────────────────────────────────────────────────────
T + 0ms     Gateway detects Morpho pool utilization hitting 94.2% on Arbitrum block 24891021.
T + 12ms    State Engine labels position: `UTILIZATION_KINK_BREACH`, $dH/dt = -0.042/day.
T + 25ms    Decision Context Card `dcc-roll-arb-08f32a` is generated and cached in Redis.
T + 50ms    External Agent wakes on WebMCP SSE event; calls `get_rollover_context_card`.
T + 65ms    Gateway challenges with HTTP 402; SDK settles 0.01 USDC; 118-token YAML returned.
T + 150ms   LLM (Gemini 1.5 Flash / Claude 3.5 Sonnet) parses YAML card; confirms net APY gain (+62.2%).
T + 180ms   Agent calls `simulate_rollover_route`.
T + 210ms   `revm` forks block 24891021; tests Balancer flashloan + Curve roll + Morpho debt borrow.
T + 245ms   Simulation passes: $182 total friction, 0.038% slippage, post-H = 1.182.
T + 280ms   Agent signs EIP-712 execution intent using delegated session key.
T + 310ms   Gateway submits atomic bundle to Titan Builder / Flashbots private RPC endpoint.
T + 1150ms  Arbitrum block 24891022 mined. Transaction confirmed.
T + 1200ms  Position safe; $258,130/yr interest bleed terminated. 0.00% MEV slippage incurred.
```
