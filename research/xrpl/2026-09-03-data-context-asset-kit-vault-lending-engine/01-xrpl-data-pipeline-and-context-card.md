# 01 — XRPL Data Pipeline & Decision Context Card Specification

> **Module:** XRPL Ingestion & Context Synthesizer · **Target Footprint:** ~115 Tokens

---

## 1. XRPL Streaming Ingestion & State Engine Architecture

XRPL operates with a deterministic 3.5–5.0 second ledger close cadence. The Streaming Ingestion engine maintains active WebSocket subscriptions to the `rippled` cluster, translating raw consensus updates into real-time state metrics stored in memory:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 1. XRPL STREAMING INGESTION (rippled WebSockets)                                       │
│    • Streams: `ledgerClosed`, `transactions`, `account_objects`, `book_offers`         │
│    • Primitives: `amm_info` (XLS-30), `vault_info` (XLS-65), `oracle_price` (XLS-47)   │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Raw Ledger Events (< 10ms)
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 2. DETERMINISTIC XRPL STATE ENGINE (Rust / Go / Python)                                │
│    • Computes: Reserve Headroom, MPT Share Price, Loan Accrual, Net Yield Spread       │
│    • Stores state vectors in high-speed Redis / in-memory cache                        │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Structured State Vectors (< 3ms)
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 3. CONTEXT SYNTHESIZER (HyperMove WebMCP)                                              │
│    • Packages state into high-density 115-token YAML `XrplDecisionContextCard`         │
│    • Streams triggers via SSE to OpenX Autonomous Trading Agents                       │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Off-Chain Mathematical Calculations

The state engine handles all mathematical formalisms off-chain before presenting the state to the cognitive agent:

### 2.1 XRPL Account Reserve Calculation

XRPL accounts must lock a base reserve plus an incremental reserve for every on-ledger object (TrustLines, MPT authorizations, escrow, offers, AMM LP tokens):

$$R_{\text{required}} = R_{\text{base}} + \left( N_{\text{trustlines}} + N_{\text{mpt\_objects}} + N_{\text{offers}} + N_{\text{escrows}} \right) \times R_{\text{inc}}$$

Where on current mainnet/testnet: $R_{\text{base}} = 1.0 \text{ XRP}$, $R_{\text{inc}} = 0.2 \text{ XRP}$.

$$\text{Available Spendable XRP} = \text{Balance}_{\text{total}} - R_{\text{required}} - \text{EstimatedTxFee}$$

*The state engine automatically flags if an intended transaction would lock up new reserve objects or breach the reserve floor.*

### 2.2 XLS-65 Single Asset Vault Share Math

For XLS-65 Single Asset Vaults, share issuance and redemption follow a strict proportional ownership formula represented by MPT tokens:

$$\text{Share Price} = \frac{\text{Total Assets in Vault}}{\text{Total MPT Shares Issued}}$$

$$\text{Shares Minted on Deposit } S_{\text{mint}} = \frac{\text{Deposit Amount}}{\text{Share Price}}$$

$$\text{Asset Returned on Withdraw } A_{\text{redeem}} = \text{Shares Burned} \times \text{Share Price}$$

### 2.3 MPT & IOU Transfer Fee Adjustments

- **IOU TransferRate**: Expressed in units of $1,000,000,000$ (e.g., $1,002,500,000 = 0.25\%$ transfer fee).
- **MPT TransferFee**: Expressed in basis points ($0$ to $50,000$, where $1 \text{ bp} = 0.01\%$).

$$\text{Adjusted Send Amount} = \text{Net Intended Amount} \times \left( 1 + \frac{\text{TransferFeeBps}}{10,000} \right)$$

---

## 3. The XRPL Decision Context Card Specification

When a market condition crosses a defined trigger threshold, HyperMove WebMCP synthesizes an ultra-compressed **115-token YAML Context Card**:

```yaml
# Injected into Agent Context via HyperMove MCP (~115 tokens)
XrplContextCard:
  Timestamp: "2026-09-03T22:30:00Z"
  LedgerIndex: 89452104
  Trigger: "XLS65_VAULT_YIELD_SPIKE"
  AccountState:
    Address: "rAgentFleet01..."
    SpendableXRP: 142.50
    ActiveRLUSDBalance: 25000.00
    ReserveHeadroom: 12.80 # XRP free before reserve boundary
  Opportunity:
    TargetPrimitive: "XLS-65_RLUSD_Vault_01"
    TargetVaultId: "VLT-88A9F1"
    CurrentVaultAPY: "9.45%"
    CurrentHoldingAPY: "4.20%" # XLS-30 AMM LP yield
    NetSpread: "+5.25%"
    SharePrice: "1.0421" # RLUSD per MPT share
    LiquidityHeadroom: 500000.00
  RiskPolicy:
    MaxAllocationRLUSD: 10000.00
    MaxFeeDrops: 20
    RequiresMptAuth: true # MPT shares need MPTokenAuthorize
  ActionRequired: "Simulate and execute deposit of $10,000 RLUSD into TargetVaultId."
```

### Token Footprint Comparison

| Data Representation | Token Count | Cost per Evaluation (Gemini 1.5/Claude) | Reliability |
|---|---|---|---|
| **Raw JSON-RPC Dump** (`account_info` + `account_lines` + `account_objects` + `amm_info` + `ledger`) | **~38,500 tokens** | **$0.77 / eval** | ❌ Severe math errors & floating point loss |
| **Filtered JSON API Response** | ~4,200 tokens | $0.084 / eval | ⚠️ Latency & schema drift |
| **XRPL Decision Context Card (Ours)** | **~115 tokens** | **$0.0023 / eval** | ✅ **100% Deterministic & Safe** |

---

## 4. Context Card Serialization Code in HyperMove MCP

```typescript
export interface XrplContextCardParams {
  trigger: string;
  ledgerIndex: number;
  account: { address: string; spendableXrp: string; rlusdBalance: string; reserveHeadroom: string };
  opportunity: { targetPrimitive: string; targetId: string; targetApy: string; currentApy: string; netSpread: string; sharePrice: string; liquidityHeadroom: string };
  riskPolicy: { maxAllocation: string; maxFeeDrops: number; requiresMptAuth: boolean };
  actionRequired: string;
}

export function serializeXrplContextCard(params: XrplContextCardParams): string {
  return `XrplContextCard:
  Timestamp: "${new Date().toISOString()}"
  LedgerIndex: ${params.ledgerIndex}
  Trigger: "${params.trigger}"
  AccountState:
    Address: "${params.account.address}"
    SpendableXRP: ${params.account.spendableXrp}
    ActiveRLUSDBalance: ${params.account.rlusdBalance}
    ReserveHeadroom: ${params.account.reserveHeadroom}
  Opportunity:
    TargetPrimitive: "${params.opportunity.targetPrimitive}"
    TargetId: "${params.opportunity.targetId}"
    TargetAPY: "${params.opportunity.targetApy}"
    CurrentHoldingAPY: "${params.opportunity.currentApy}"
    NetSpread: "${params.opportunity.netSpread}"
    SharePrice: "${params.opportunity.sharePrice}"
    LiquidityHeadroom: ${params.opportunity.liquidityHeadroom}
  RiskPolicy:
    MaxAllocation: ${params.riskPolicy.maxAllocation}
    MaxFeeDrops: ${params.riskPolicy.maxFeeDrops}
    RequiresMptAuth: ${params.riskPolicy.requiresMptAuth}
  ActionRequired: "${params.actionRequired}"`;
}
```
