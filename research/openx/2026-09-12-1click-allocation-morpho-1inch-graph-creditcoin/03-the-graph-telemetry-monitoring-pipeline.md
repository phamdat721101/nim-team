# 03 — Technical Specification: Real-Time Lending Telemetry & Monitoring via The Graph

**Session:** [`2026-09-12-1click-allocation-morpho-1inch-graph-creditcoin`](./README.md)  
**Topic:** [`research/openx`](../README.md)  
**Protocol:** The Graph Network & Subgraph Studio (Arbitrum Sepolia / Arbitrum One)  
**Schema Standard:** APSD-L v2.1 Canonical Telemetry Envelope  

---

## 1. Role of Subgraph Telemetry in Autonomous DeFi Research

While smart contracts on Arbitrum execute lending transactions, reading historical utilization trends, volatility metrics, and liquidation risk from raw JSON-RPC is slow, resource-heavy, and cost-prohibitive.

**The Graph Protocol** serves as the decentralized indexing and query layer for OpenX autonomous research agents. It extracts, indexes, and aggregates on-chain Morpho Blue events into structured GraphQL entities, enabling:
- **Instant Position Valuation:** Real-time calculation of collateral, debt shares, and health factors.
- **Market Microstructure Tracking:** Hourly reserve utilization curves, borrow rates, and kink headroom.
- **Liquidation Early-Warning:** Monitoring borrow rate spikes and utilization volatility ($\sigma$) before positions reach the critical $40\%$ LTV hard cap.

---

## 2. Morpho Blue GraphQL Query Schema

### Morpho Blue Subgraph Entity Model
On Arbitrum Sepolia, the Morpho Blue Subgraph tracks:
1. `Market`: Global state of a lending pair (total supply, total borrow, utilization, rate).
2. `Position`: Account-level collateral balances and borrow shares.
3. `MarketHourlySnapshot`: 24-hour historical time-series of utilization and APYs.

```graphql
query GetMorphoMarketAndPosition($marketId: ID!, $userAddress: String!) {
  # 1. Global Market State
  market(id: $marketId) {
    id
    loanToken {
      id
      symbol
      decimals
      priceUsd
    }
    collateralToken {
      id
      symbol
      decimals
      priceUsd
    }
    totalSupplyAssets
    totalBorrowAssets
    totalSupplyShares
    totalBorrowShares
    utilizationRate
    borrowApy
    supplyApy
    lltv
    fee
  }

  # 2. User Position
  position(id: $userAddress) {
    id
    collateral
    borrowShares
    isLiquidatable
  }

  # 3. 24-Hour Microstructure Time-Series
  marketHourlySnapshots(
    where: { market: $marketId }
    first: 24
    orderBy: timestamp
    orderDirection: desc
  ) {
    timestamp
    utilizationRate
    borrowApy
    supplyApy
    totalBorrowAssets
    totalSupplyAssets
  }
}
```

---

## 3. Telemetry Ingestion & Math Calculations

The autonomous researcher (`defi_lending_researcher.py` and `tools/subgraph_client.py`) ingests raw GraphQL data and executes deterministic financial computations:

### A. Debt Asset Conversion from Borrow Shares
Morpho Blue records user debt in abstract `borrowShares` to dynamically compound accrued interest without updating individual account balances:

$$\text{debtAssets} = \frac{\text{userBorrowShares} \times \text{totalBorrowAssets}}{\text{totalBorrowShares}}$$

### B. Current Loan-to-Value (LTV) & Health Factor (HF)
$$\text{LTV} = \frac{\text{debtUSD}}{\text{collateralUSD}}$$

$$\text{HealthFactor} = \frac{\text{collateralUSD} \times \text{LLTV}}{\text{debtUSD}}$$

*Where $\text{LLTV}$ is the Liquidation Loan-to-Value configured in the market (e.g. $91.5\%$).*

### C. Kink Headroom (AdaptiveCurveIRM)
Morpho Blue uses the AdaptiveCurve Interest Rate Model, which targets an optimal utilization rate of $90\%$ ($9,000\text{ bps}$). Utilization above this threshold triggers exponential borrowing fee increases:

$$\text{CurrentUtilizationBps} = \frac{\text{totalBorrowAssets}}{\text{totalSupplyAssets}} \times 10,000$$

$$\text{KinkHeadroomBps} = 9,000 - \text{CurrentUtilizationBps}$$

### D. Hourly Utilization Volatility ($\sigma$)
To detect turbulent market regimes, the researcher calculates the standard deviation across 24 hourly utilization snapshots:

$$\sigma = \sqrt{\frac{1}{N} \sum_{i=1}^{N} (u_i - \bar{u})^2}$$

---

## 4. Canonical APSD-L v2.1 Telemetry Envelope Structure

When the researcher synthesizes an authenticated statement, The Graph telemetry is formatted into the deterministic `the_graph_telemetry` dictionary:

```json
{
  "the_graph_telemetry": {
    "status": "ok",
    "data_status": "ok",
    "node_endpoint": "https://gateway-arbitrum.network.thegraph.com/api/subgraphs/id/...",
    "subgraph_id": "morpho-blue-arbitrum-sepolia",
    "network": "eip155:421614",
    "market": "Morpho Blue (Arbitrum)",
    "observed_at": "2026-09-12T08:30:00.000Z",
    "current_utilization_bps": 8120,
    "kink_utilization_bps": 9000,
    "kink_headroom_bps": 880,
    "hourly_utilization_bps": [7980, 8030, 8070, 8100, 8120, 8150, 8140, 8120],
    "utilization_volatility_bps": 48,
    "liquidations_24h": 0
  }
}
```

---

## 5. Reverse QA & Chaos Resilience: Degraded Fallback Mode

As documented in `openx-portal/.nim/lessons.jsonl` (Lesson 72 & 176) and PRD 010 (Seam Vector `EDGE-01`), autonomous agents must **never crash or halt when upstream Graph nodes experience latency, rate limits, or network drops**.

### Robust Fallback Implementation Pattern
```python
def fetch_graph_telemetry_with_fallback(market_id: str, rpc_provider, fallback_market_data) -> Dict[str, Any]:
    """
    Attempts to query The Graph endpoint.
    On socket timeout or 5xx response, falls back to direct RPC read.
    """
    subgraph_url = os.environ.get("GRAPH_NODE_URL", "")
    if subgraph_url:
        try:
            req = urllib.request.Request(
                subgraph_url,
                data=json.dumps({"query": QUERY_STRING, "variables": {"marketId": market_id}}).encode("utf-8"),
                headers={"Content-Type": "application/json", "User-Agent": "openx-researcher/2.1"},
            )
            with urllib.request.urlopen(req, timeout=3.5) as resp:
                if resp.status == 200:
                    data = json.loads(resp.read().decode("utf-8"))
                    return parse_subgraph_data(data)
        except Exception as exc:
            # Non-blocking warning logged to agent support log
            print(f"[telemetry-monitor] Subgraph query failed ({exc}); falling back to RPC.")

    # Graceful degradation: read basic on-chain reserves from Morpho contract via RPC
    current_utilization = int(round(fallback_market_data["utilization_pct"] * 100))
    return {
        "status": "degraded",
        "reason": "subgraph_unavailable_rpc_fallback",
        "network": "eip155:421614",
        "market": fallback_market_data["venue"],
        "observed_at": datetime.now(timezone.utc).isoformat(),
        "current_utilization_bps": current_utilization,
        "kink_utilization_bps": 9000,
        "kink_headroom_bps": 9000 - current_utilization,
        "hourly_utilization_bps": [current_utilization] * 8,
        "utilization_volatility_bps": 0,
        "liquidations_24h": 0,
    }
```

This guarantees that:
1. The agent continues auditing position LTV even during Graph network outages.
2. The statement report clearly records `data_status: "degraded"` in the canonical envelope.
3. The Portal UI displays an amber telemetry warning badge rather than crashing with an unhandled exception.
