# 01 — Architecture Deep Dive: Data Pipeline Context & Autonomous DeFi Engine

> **Module:** Core Pipeline Specification · **Version:** v1.0.0 · **Target Footprint:** ~110 Tokens/Context Card

---

## 1. The Fundamental Flaw of Naive Agentic DeFi

Most early "AI DeFi agents" fail catastrophically in production due to an architectural anti-pattern: **conflating data processing, financial computation, reasoning, and key management into a single prompt loop**.

```
❌ THE NAIVE PROMPT LOOP (Fragile & Expensive):
[RPC Raw Logs (35KB)] ──> [LLM: "Calculate the net yield of pool A vs pool B and give me raw calldata"]
                           │
                           ├── 1. Context Bloat: Burns 15,000–40,000 tokens per evaluation ($0.30–$1.20/run).
                           ├── 2. Mathematical Hallucination: Floating-point division and compound APY math in LLM weights are unreliable.
                           ├── 3. Execution Latency: 4–15s LLM generation window leads to front-running and stale slippage.
                           └── 4. Security Vulnerability: Agent prompt injection can trick model into emitting malicious drain txs.
```

### The Solution: Decoupled Separation of Concerns

To turn on-chain data into an autonomous profit engine, the system must separate:
1. **Deterministic Off-Chain Computation (Math)**: Handled by high-performance native code (Rust/Go/Python).
2. **Probabilistic Strategic Reasoning (Cognition)**: Handled by LLM/SLM evaluating compact structured state cards (~100 tokens).
3. **Cryptographic & Policy Enforcement (Execution)**: Handled by deterministic harnesses (Safe, ERC-4337, XRPL batch, session keys).

---

## 2. The 5-Stage System Architecture

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 1. STREAMING INGESTION LAYER                                                           │
│    • RPC / WebSocket Streams: DEX swaps, orderbook deltas, vault rate ticks, mempool   │
│    • Off-Chain Feeds: TradFi pre-market, SEC filings, CEX perp funding rates, news     │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Raw Event Streams (< 15ms)
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 2. DETERMINISTIC STATE ENGINE (Rust / Go / Python)                                     │
│    • Mathematical Modeling: Net Yield Spread, TWAP/TWAR drift, Basis Delta, Health     │
│    • State Storage: High-throughput Redis Time-Series / Memory Buffer                  │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ State Vectors (< 5ms)
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 3. CONTEXT SYNTHESIZER & MCP SERVER (HyperMove WebMCP)                                 │
│    • Compression: Packages state into high-density "Decision Context Cards" (~110 tok) │
│    • Typed MCP Tools: `inspect_opportunity`, `simulate_intent`, `execute_tx`          │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Injected Context Card / SSE Tool Stream
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 4. AGENT DECISION LAYER (Gemini / Claude / OpenX Autonomous Agent)                     │
│    • Strategic Evaluation: Risk mandate vs return; Formulates execution intent        │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Signed Intent Payload (JSON)
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 5. DETERMINISTIC POLICY & EXECUTION HARNESS (n-payment SDK)                            │
│    • Hard Invariants: Slippage ceiling, single-tx budget cap, protocol whitelist       │
│    • Atomic Dispatch: Safe Multi-Send / ERC-4337 UserOp / XRPL Batch / Flash Loan     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Mathematical Formalisms in the State Engine

All financial computations are performed off-chain in the deterministic state engine before ever reaching an agent's context window:

### 3.1 Lending Utilization & Rate Kink Detection

Lending protocols (Morpho, Aave, Compound) use piecewise linear interest rate curves with an optimal utilization point (kink $U_{optimal}$):

$$U = \frac{\text{Total Borrows}}{\text{Total Assets}}$$

$$\text{Borrow Rate } R_{borrow} = \begin{cases} 
R_0 + \frac{U}{U_{optimal}} R_{slope1} & \text{if } U \le U_{optimal} \\
R_0 + R_{slope1} + \frac{U - U_{optimal}}{1 - U_{optimal}} R_{slope2} & \text{if } U > U_{optimal}
\end{cases}$$

$$\text{Supply Yield } R_{supply} = U \cdot R_{borrow} \cdot (1 - \text{Reserve Factor})$$

*The State Engine calculates when utilization crosses the kink ($U > U_{optimal}$), flagging sudden yield spikes that warrant capital deployment.*

### 3.2 Delta-Neutral Basis & Carry Spread

Calculates the net annualized spread between spot staking/lending yield and perpetual short funding rates:

$$\text{Net Spread}_{annual} = (r_{\text{spot\_staking}} + r_{\text{perp\_funding}}) - r_{\text{borrow\_fee}} - \text{Amortized Rebalance Costs}$$

Where perpetual funding rate $r_{\text{perp\_funding}}$ is annualized from 8-hour funding rates:

$$r_{\text{perp\_funding}} = F_{8h} \times 3 \times 365$$

### 3.3 Time-Weighted Average Reserves (TWAR) & Price Drift

Identifies arbitrage opportunities between on-chain AMMs and external order books (CEX/TradFi NBBO):

$$\text{TWAR}_{t_1, t_2} = \frac{\int_{t_1}^{t_2} \frac{R_{asset0}(t)}{R_{asset1}(t)} dt}{t_2 - t_1}$$

$$\Delta_{\text{drift}} = \left| \frac{\text{Price}_{\text{external}} - \text{TWAR}}{\text{Price}_{\text{external}}} \right|$$

*If $\Delta_{\text{drift}} > \text{Threshold} + \text{Slippage} + \text{Gas}$, an arbitrage signal trigger is generated.*

---

## 4. The Decision Context Card Specification

The Context Synthesizer compresses multi-megabyte state streams into an ultra-dense, 110-token YAML payload formatted for immediate LLM comprehension:

```yaml
# Injected into Agent Working Memory via MCP Tool Call (~110 tokens)
ContextCard:
  Timestamp: "2026-09-03T14:30:00Z"
  Trigger: "YIELD_DISPARITY_DETECTED"
  PortfolioState:
    LiquidCapital: 50000.00 # USDC
    ActiveVenue: "Morpho_Steakhouse_USDC"
    CurrentNetAPY: "4.85%"
    HealthFactor: 2.10
  MarketOpportunity:
    TargetVenue: "Ethena_sUSDe_Basis"
    TargetAPY: "11.20%"
    NetSpread: "+6.35%"
    LiquidityHeadroom: 1500000.00
    HistoricalDurationAtRate: "72h"
  RiskConstraints:
    MaxAllowedSingleAllocation: 25000.00
    SlippageTolerance: "0.05%"
    MaxUnwindGasUSD: 4.20
    ProtocolRiskTier: "A"
  ActionRequired: "Evaluate capital migration of $25,000 to TargetVenue."
```

### Field-Level Breakdown & Token Optimization

| Field Group | Keys | Purpose | Token Budget |
|---|---|---|---|
| **Header** | `Timestamp`, `Trigger` | Establishes freshness and activation condition | ~12 tokens |
| **PortfolioState** | `LiquidCapital`, `ActiveVenue`, `CurrentNetAPY`, `HealthFactor` | Quantifies current asset state and collateral safety | ~30 tokens |
| **MarketOpportunity** | `TargetVenue`, `TargetAPY`, `NetSpread`, `LiquidityHeadroom`, `Duration` | High-level pre-calculated alpha metrics | ~35 tokens |
| **RiskConstraints** | `MaxAllocation`, `Slippage`, `MaxUnwindGas`, `RiskTier` | Injects hard boundary context for the LLM reasoning | ~25 tokens |
| **ActionRequired** | `ActionRequired` | Directs the model to generate a specific structured intent | ~10 tokens |
| **Total** | | | **~112 tokens** |

---

## 5. The MCP Tool Boundary & Execution Harness

The agent interacts exclusively with an execution harness exposed as a typed **Model Context Protocol (MCP)** tool. 

```typescript
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { ExecutionHarness, APPROVED_VAULTS, POLICY_LIMITS } from "./executionHarness.js";

const server = new Server(
  { name: "autonomous-defi-harness", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// Expose Typed MCP Tools
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "inspect_opportunity",
      description: "Get the latest 110-token Decision Context Card for active yield opportunities",
      inputSchema: { type: "object", properties: { asset: { type: "string" } }, required: ["asset"] }
    },
    {
      name: "simulate_intent",
      description: "Simulate a DeFi intent without executing on-chain to verify net yield & slippage",
      inputSchema: {
        type: "object",
        properties: {
          action: { type: "string", enum: ["rebalance_vault", "basis_carry", "stock_arbitrage"] },
          fromVenue: { type: "string" },
          toVenue: { type: "string" },
          amountUSD: { type: "number" }
        },
        required: ["action", "toVenue", "amountUSD"]
      }
    },
    {
      name: "execute_rebalance_intent",
      description: "Dispatch validated rebalance transaction through policy firewall and session keys",
      inputSchema: {
        type: "object",
        properties: {
          fromVenue: { type: "string" },
          toVenue: { type: "string" },
          amountUSD: { type: "number" },
          maxSlippageBps: { type: "number" }
        },
        required: ["fromVenue", "toVenue", "amountUSD"]
      }
    }
  ]
}));

// Enforcement Handler: 3-Tier Firewall
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "execute_rebalance_intent") {
    const { fromVenue, toVenue, amountUSD, maxSlippageBps = 5 } = request.params.arguments as any;

    // TIER 1: HARD POLICY FIREWALL (Non-bypassable rule engine)
    if (amountUSD > POLICY_LIMITS.MAX_SINGLE_TX_USD) {
      return {
        isError: true,
        content: [{ type: "text", text: `POLICY REJECTION: Amount $${amountUSD} exceeds max limit of $${POLICY_LIMITS.MAX_SINGLE_TX_USD}.` }]
      };
    }
    if (!APPROVED_VAULTS.includes(toVenue)) {
      return {
        isError: true,
        content: [{ type: "text", text: `POLICY REJECTION: Destination ${toVenue} is not in the approved protocol whitelist.` }]
      };
    }

    // TIER 2: ATOMIC DRY-RUN SIMULATION (Fork state verification)
    const simulation = await ExecutionHarness.simulateRebalance(fromVenue, toVenue, amountUSD);
    if (!simulation.success) {
      return {
        isError: true,
        content: [{ type: "text", text: `SIMULATION FAILED: ${simulation.errorDetail}` }]
      };
    }
    if (simulation.realizedSlippageBps > maxSlippageBps) {
      return {
        isError: true,
        content: [{ type: "text", text: `SLIPPAGE BREACH: Simulation slipped ${simulation.realizedSlippageBps} bps (max allowed: ${maxSlippageBps} bps).` }]
      };
    }

    // TIER 3: DISPATCH VIA ATOMIC MULTI-SEND / SESSION KEY
    const dispatchResult = await ExecutionHarness.dispatchBatch({
      fromVenue,
      toVenue,
      amountUSD,
      nonce: simulation.nonce,
      executionDeadline: Date.now() + 60000 // 60s validity window
    });

    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          status: "EXECUTED",
          txHash: dispatchResult.txHash,
          amountUSD,
          netYieldDelta: simulation.expectedYieldGain,
          settledVenue: toVenue
        })
      }]
    };
  }
});
```
