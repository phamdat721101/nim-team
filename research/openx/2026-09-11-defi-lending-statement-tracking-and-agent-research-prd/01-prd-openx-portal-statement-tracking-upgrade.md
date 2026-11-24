# 01 — Product Requirements Document: OpenX Portal Statement Tracking Upgrade

**Module:** `openx-portal/portal` & `openx-portal/gateway`  
**PRD Reference:** PRD 010 (Part 1)  
**Status:** Ready for Engineering Sprint  

---

## 1. Problem & Objectives

1. **Information Asymmetry**: Portal operators viewing the existing Statements tab see a single LTV number ($28.0\%$), completely unaware if pool utilization is $2\%$ away from the optimal kink ($U^*$) or if borrow rates are about to surge 10x.
2. **Missing Attribution**: Operators cannot determine whether portfolio growth came from conservative lending yields or speculative collateral price swings.
3. **Passive Impotence**: When risk is flagged, the portal offers no direct execution mechanism on Arbitrum to de-risk the position.

---

## 2. Portal Frontend Specification (`portal/src/app/[agentId]/statements/page.tsx`)

### Component 1: Market Microstructure & Utilization Kink Card
- **Data Source**: `report.the_graph_telemetry`
- **Elements**:
  * **Current Utilization ($U$)**: Large typography (e.g. `76.0%`).
  * **Kink Target ($U^*$ & Headroom)**: Visual progress bar showing distance to kink: `Headroom: +14.0% to kink [90.0%]`.
  * **24-Hour Utilization Volatility**: Indicator: `σ(U) = 2.45% (Low Volatility)`.
  * **Market Regime Status Badge**:
    * `REGIME_STEADY` (Green): Low volatility, $>10\%$ headroom.
    * `REGIME_PRE_KINK` (Amber): $<10\%$ headroom, borrow demand surging.
    * `REGIME_POST_KINK_SPIKE` (Red): $U > U^*$, punishing rate slope active.

### Component 2: 1inch Fair Market Valuation & Oracle Divergence Alert
- **Data Source**: `report.oneinch_telemetry_and_execution`
- **Elements**:
  * **Dual-Price Metric**: Displays `1inch Spot: $3,504.20` alongside `Oracle Price: $3,500.00`.
  * **Basis-Point Divergence**: `+12.0 bps (Normal Aligned)`.
  * **Dynamic Divergence Alert**: If `oracle_dex_divergence_bps > 50`, renders an amber warning banner:
    > ⚠️ **Oracle-DEX Divergence Alert:** 1inch DEX spot price deviates by 68 bps from the on-chain oracle. Higher liquidation sensitivity detected.

### Component 3: Decomposed PnL Attribution Card
- **Data Source**: `report.pnl_attribution`
- **4-Column Financial Matrix**:
  | Pillar | Value | Tooltip Explanation |
  |---|---|---|
  | **Accrued Lending Interest** | `+$142.30` | Pure yield paid by borrowers into your collateral reserve |
  | **Accrued Borrow Interest** | `-$48.10` | Total interest paid on outstanding debt |
  | **Collateral Price Drift** | `+$850.00` | Net portfolio valuation change from underlying asset beta |
  | **Net Realized/Unrealized PnL** | `+$944.20` | Combined position bottom line |

### Component 4: 1-Click Interactive Actions on Arbitrum
- **Action A: Commit Statement Hash (Existing)**:
  * Signs `StatementCommitmentRegistry.commit(reportHash, actionId)` via connected Privy wallet on Arbitrum Sepolia.
- **Action B: 1-Click Deleveraging via 1inch Fusion (New)**:
  * Trigger Condition: `report.risk_engine_audit.ltv > 0.32` or manually enabled via toggle.
  * Button: **"1-Click Deleverage Position via 1inch Fusion (Gasless)"**.
  * Interaction:
    1. User clicks button.
    2. Portal calls `POST /v1/agents/:id/statements/rebalance/prepare`.
    3. Privy wallet displays EIP-712 typed signature prompt (Order: Sell 0.85 wstETH to buy 2,975 USDC at 0.04% slippage).
    4. User signs without paying ETH gas.
    5. Order relayed to 1inch Dutch auction resolver network.
    6. Position LTV immediately resets to target $28.0\%$.

### Component 5: 110-Token Decision Context Card Drawer
- **Data Source**: `report.decision_context_card`
- One-click copyable code block rendering the dense 98-token representation for external agent prompting.

---

## 3. Gateway Sidecar API Specification (`gateway/src/server.ts`)

```typescript
// POST /v1/agents/:id/statements/rebalance/prepare
interface PrepareRebalanceRequest {
  report_id: string;
  target_ltv?: number; // default: 0.28
  mode: 'fusion' | 'pathfinder';
}

interface PrepareRebalanceResponse {
  ok: boolean;
  order_id: string;
  source_token: string;
  target_token: string;
  source_amount_units: string;
  expected_debt_repaid_usd: number;
  post_execution_ltv: number;
  typed_data?: {
    domain: Record<string, unknown>;
    types: Record<string, unknown>;
    message: Record<string, unknown>;
  };
  transaction?: {
    to: string;
    data: string;
    value: string;
  };
}
```
