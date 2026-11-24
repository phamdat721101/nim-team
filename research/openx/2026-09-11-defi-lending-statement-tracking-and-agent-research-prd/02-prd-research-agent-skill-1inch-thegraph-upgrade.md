# 02 — Product Requirements Document: Research Agent Skill Upgrade (1inch & The Graph)

**Module:** `openx-portal/agent` (`defi_lending_researcher.py` & `skills/statement-tracking-researcher`)  
**PRD Reference:** PRD 010 (Part 2)  
**Status:** Ready for Implementation  

---

## 1. Objectives & Scope

1. Upgrade the autonomous DeFi lending agent from relying solely on static benchmark tables to actively ingesting **live decentralized subgraphs** via The Graph and **DEX pricing/liquidity telemetry** via 1inch.
2. Maintain strict read-only execution guardrails while assembling **APSD-L v2.1** statements and calculating the dense 110-token `decision_context_card`.
3. Support zero-gas, MEV-protected deleveraging quotes so downstream execution can be triggered with one click on Arbitrum.

---

## 2. Component Architecture: New Agent Tools

```
openx-portal/agent/
├── tools/
│   ├── subgraph_client.py   # The Graph GraphQL client for Aave v3 / Morpho Blue
│   └── oneinch_client.py    # 1inch Spot Price, Pathfinder & Fusion quote client
├── defi_lending_researcher.py  # Orchestrator: Ingestion -> Math -> Audit -> Statement
└── gateway_client.py        # OpenX Gateway HTTP client (:7411)
```

---

## 3. Subgraph Telemetry Client (`tools/subgraph_client.py`)

### Target Subgraph Endpoints (Arbitrum One)
- **Aave v3**: `https://gateway-arbitrum.network.thegraph.com/api/{api_key}/subgraphs/id/JCNWRypm7FYwV8CD5DcZhRUtY5eJ9jG5mFRh8tRR5Wvg`
- **Morpho Blue**: `https://gateway-arbitrum.network.thegraph.com/api/{api_key}/subgraphs/id/4zVqX2p52n1...`

### Extracted Metrics & Math
1. **24-Hour Utilization Volatility $\sigma(U)$**:
   $$\sigma(U) = \sqrt{\frac{1}{N} \sum_{i=1}^{N} (U_i - \bar{U})^2}$$
   Where $U_i$ are the hourly utilization rates from the 24 hourly snapshots.
2. **Kink Headroom Percentage**:
   $$\text{Kink Headroom} = (U^* - U_{\text{current}}) \times 100$$
3. **Historical Liquidations Count**:
   Sums all liquidation events in the pool over the trailing 24 hours. If $> 3$, flags elevated liquidation stress.

---

## 4. 1inch Telemetry & Execution Client (`tools/oneinch_client.py`)

### Endpoints Integrated
1. **Spot Price API**:
   `GET https://api.1inch.dev/price/v1.1/42161/{token_address}?currency=USD`
   - Returns aggregated DEX volume-weighted price.
   - Compares with on-chain Oracle price:
     $$\text{Divergence}_{\text{bps}} = \frac{|P_{\text{1inch}} - P_{\text{oracle}}|}{P_{\text{oracle}}} \times 10,000$$
   - Sets `divergence_status`:
     * $\le 25\text{ bps}$: `NORMAL_ALIGNED`
     * $25 - 50\text{ bps}$: `MILD_DRIFT`
     * $> 50\text{ bps}$: `DIVERGENCE_ALERT`
2. **Pathfinder Swap Quote API**:
   `GET https://api.1inch.dev/swap/v5.2/42161/quote`
   - Parameters: `src=wstETH&dst=USDC&amount={rebalance_units}`
   - Returns split routing across DEXs and estimated slippage percentage.
3. **Fusion Intent Formatter**:
   - Generates EIP-712 structured order data conforming to 1inch Fusion Settlement contract on Arbitrum (`0x111111125421cA6dc452d289314280a0f8842A65`).

---

## 5. Risk Engine Invariants & Task Stepper

### Invariants
1. **Hard LTV Limit**: Reject any statement with $\text{LTV} > 0.40$ immediately.
2. **Health Factor Floor**: Require $\text{HF} \ge 1.50$ for conservative classification.
3. **No Secret Exposure**: Zero private keys or API secrets in statements or logs.

### Multi-Phase Task Stepper (`task_reporter.py`)
The research agent emits structured working logs into the Gateway:
```python
task_reporter.log(1, "ingesting_the_graph_telemetry", "Fetching 24h hourly snapshots from Morpho Blue subgraph...")
task_reporter.log(2, "evaluating_1inch_fair_value", "Querying 1inch Spot API: wstETH=$3,504.20 vs Oracle=$3,500.00 (Div: 12 bps)...")
task_reporter.log(3, "auditing_position_ltv", "Auditing risk bounds: LTV=28.00% (Cap: 40.0%), HF=3.07, Buffer=67.44%...")
task_reporter.log(4, "synthesizing_canonical_apsd_l", "Generating APSD-L v2.1 payload and canonical SHA-256 hash...")
task_reporter.log(5, "submitting_to_openx_gateway", "Submitting statement to OpenX Gateway and archiving to 0G storage...")
```
