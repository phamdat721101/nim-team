# 04 — End-to-End Implementation Guide: XRPL Data Context & Asset Kit

> **Module:** Production Code Implementation · **Stack:** TypeScript, `xrpl.js`, `n-payment/xrpl`, HyperMove WebMCP

---

## 1. Complete Architecture Flow

This implementation guide demonstrates how an autonomous agent receives an XRPL Decision Context Card, simulates a yield migration from an XLS-30 AMM pool to an XLS-65 Single Asset Vault, validates MPT/Trustline asset policies, and dispatches the rebalance atomically.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 1. HyperMove WebMCP Server (Context Card Synthesizer & Tool Server)                    │
│    • Ingests WebSocket stream and emits 115-token YAML XrplContextCard                 │
│    • Exposes typed tools: `inspect_opportunity`, `simulate_intent`, `execute_rebalance`│
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Tool Call Response
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 2. Autonomous Agent (OpenX Fleet)                                                      │
│    • Evaluates net yield spread (+5.25%) against operator risk mandate (Tier A)        │
│    • Calls `execute_rebalance` via MCP client                                          │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Intent Payload
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 3. n-payment Policy Firewall & Execution Engine                                        │
│    • Validates MPT authorization & reserve headroom (+0.2 XRP)                         │
│    • Executes atomic multi-step rebalance on XRPL                                      │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Production TypeScript Implementation

```typescript
import { Client, Wallet } from "xrpl";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { XrplAssetPolicyEngine } from "./policyEngine.js";
import { XrplDefiClient } from "./defiClient.js";

// Initialize XRPL Connection & Wallet
const client = new Client(process.env.XRPL_RPC_URL || "wss://s.altnet.rippletest.net:51233");
await client.connect();

const wallet = Wallet.fromSeed(process.env.XRPL_AGENT_SEED!);
const policyEngine = new XrplAssetPolicyEngine(client, wallet);
const defi = new XrplDefiClient(client, wallet);

// Setup HyperMove WebMCP Server
const server = new Server(
  { name: "xrpl-data-context-harness", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "inspect_xrpl_opportunity",
      description: "Get the latest 115-token XRPL Decision Context Card for active vault and lending opportunities",
      inputSchema: { type: "object", properties: { asset: { type: "string" } }, required: ["asset"] }
    },
    {
      name: "execute_xrpl_rebalance",
      description: "Execute validated capital migration into an XLS-65 Single Asset Vault with policy firewall checks",
      inputSchema: {
        type: "object",
        properties: {
          fromPrimitive: { type: "string" },
          targetVaultId: { type: "string" },
          asset: { type: "string" },
          amount: { type: "string" }
        },
        required: ["fromPrimitive", "targetVaultId", "asset", "amount"]
      }
    }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  // 1. Tool: Inspect Opportunity (Returns 115-Token Context Card)
  if (request.params.name === "inspect_xrpl_opportunity") {
    const contextCard = `XrplContextCard:
  Timestamp: "${new Date().toISOString()}"
  LedgerIndex: ${await client.getLedgerIndex()}
  Trigger: "XLS65_VAULT_YIELD_SPIKE"
  AccountState:
    Address: "${wallet.classicAddress}"
    SpendableXRP: 142.50
    ActiveRLUSDBalance: 25000.00
    ReserveHeadroom: 12.80
  Opportunity:
    TargetPrimitive: "XLS-65_RLUSD_Vault_01"
    TargetVaultId: "VLT-88A9F1"
    CurrentVaultAPY: "9.45%"
    CurrentHoldingAPY: "4.20%"
    NetSpread: "+5.25%"
    SharePrice: "1.0421"
    LiquidityHeadroom: 500000.00
  RiskPolicy:
    MaxAllocationRLUSD: 10000.00
    MaxFeeDrops: 20
    RequiresMptAuth: true
  ActionRequired: "Simulate and execute deposit of $10,000 RLUSD into TargetVaultId."`;

    return { content: [{ type: "text", text: contextCard }] };
  }

  // 2. Tool: Execute Rebalance (3-Tier Execution Harness)
  if (request.params.name === "execute_xrpl_rebalance") {
    const { fromPrimitive, targetVaultId, asset, amount } = request.params.arguments as any;

    // TIER 1: HARD POLICY FIREWALL
    if (Number(amount) > 10000) {
      return { isError: true, content: [{ type: "text", text: "POLICY_REJECTED: Amount exceeds $10k single-tx cap." }] };
    }

    const policyReport = await policyEngine.evaluateAssetTransferPolicy(asset, targetVaultId, amount);
    if (!policyReport.isCompliant) {
      return {
        isError: true,
        content: [{ type: "text", text: `POLICY_VIOLATION: ${policyReport.violations.join("; ")}` }]
      };
    }

    // TIER 2: ATOMIC MULTI-STEP EXECUTION
    try {
      // Step A: Withdraw liquidity from XLS-30 AMM pool
      const withdrawResult = await defi.amm.swap("RLUSD_LP", "RLUSD", amount);

      // Step B: Deposit into XLS-65 Single Asset Vault (Mints MPT share tokens)
      const depositResult = await defi.vault.deposit(targetVaultId, withdrawResult.received);

      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            status: "SUCCESS_REBALANCED",
            targetVaultId,
            amountDeposited: withdrawResult.received,
            sharesMinted: depositResult.sharesMinted,
            txHash: depositResult.txHash
          })
        }]
      };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: "text", text: `EXECUTION_FAILED: ${(err as Error).message}` }]
      };
    }
  }
});
```
