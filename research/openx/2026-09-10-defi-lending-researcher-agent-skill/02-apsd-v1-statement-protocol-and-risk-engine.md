# 02 — APSD v1 Statement Protocol & Quantitative Risk Engine

**Date**: 2026-09-10  
**Topic**: `openx`  
**Slug**: `2026-09-10-defi-lending-researcher-agent-skill`  

---

## 1. Quantitative Risk Model

The `defi_lending_researcher` engine implements mathematical risk checks before synthesizing any statement:

### 1.1 Loan-To-Value (LTV) Bounds

$$\text{LTV} = \begin{cases} 0.0 & \text{if } \text{Collateral}_{\text{USD}} = 0 \text{ and } \text{Debt}_{\text{USD}} = 0 \\ \infty & \text{if } \text{Collateral}_{\text{USD}} = 0 \text{ and } \text{Debt}_{\text{USD}} > 0 \\ \frac{\text{Debt}_{\text{USD}}}{\text{Collateral}_{\text{USD}}} & \text{if } \text{Collateral}_{\text{USD}} > 0 \end{cases}$$

- **Hard Policy Ceiling ($\text{LTV}_{\text{max}} = 0.40$)**: Positions with $\text{LTV} > 40\%$ are immediately rejected by both the Python engine and Gateway's Zod refinement (`value.debt_usd / value.collateral_usd <= 0.4`).
- **Recommended Operating Threshold ($\text{LTV}_{\text{rec}} = 0.32$)**: Positions between $32\%$ and $40\%$ are flagged with `ELEVATED_RISK`, prompting rebalance recommendations.
- **Conservative Safe Band ($\text{LTV} \le 0.32$)**: Marked as `CONSERVATIVE_SAFE`.

### 1.2 Health Factor & Liquidation Proximity

$$\text{HF} = \frac{\text{Collateral}_{\text{USD}} \times \lambda}{\text{Debt}_{\text{USD}}}$$

Where $\lambda$ is the protocol liquidation threshold (e.g. $82.5\%$ on Aave v3, $91.5\%$ on Morpho Blue).
- If $\text{HF} < 1.0$: In liquidation territory.
- If $1.0 \le \text{HF} < 1.5$: `MODERATE_RISK`, high sensitivity to collateral price volatility.
- If $\text{HF} \ge 1.5$: Safe buffer against market downturns.

### 1.3 Mark-to-Market Net Asset Value (NAV)

$$\text{NAV} = \text{Collateral}_{\text{USD}} - \text{Debt}_{\text{USD}}$$
$$\text{Unrealized PnL} = \text{NAV} - \text{Cost Basis}_{\text{USD}}$$

---

## 2. Canonical APSD v1 Report Specification

The Gateway schema requires exact type conformity and regex validation:

```json
{
  "report_id": "f17d1c9b-bdf4-4ea7-8111-7d0a8ffb39f8",
  "content_hash": "0a03cf3c6e1e8bd25266c843383ef1b4cda1a855aa5b19dbbd3c94d7f5d3c398",
  "visibility": "public",
  "source_chain": "arbitrum",
  "source_block": "250100200",
  "source_timestamp": "2026-09-10T12:55:56.000Z",
  "finality": "finalized",
  "wallet_address": "0x123FC5C0B2dBa03284BA259879E531DE59d0d1b3",
  "venue": "Aave v3 (Arbitrum)",
  "collateral_usd": 12500.0,
  "debt_usd": 3500.0,
  "realized_pnl_usd": 0.0,
  "unrealized_pnl_usd": 0.0,
  "pnl_methodology": "Mark-to-market NAV audit on Aave v3 (Arbitrum) (arbitrum). Collateral: 12,500.00 USD, Debt: 3,500.00 USD. PnL reflects net equity variance against initial capital basis plus harvested yield. Oracle: Chainlink WETH/USD + USDC/USD Feeds.",
  "status": "received",
  "summary": "Aave v3 (Arbitrum) position analysis: Collateral $12,500.00 vs Debt $3,500.00. LTV is 28.00% (Cap: 40%, Rec: 32%). Health Factor: 2.95. Status: CONSERVATIVE_SAFE. Market Utilization: 74.8%.",
  "attestation": {
    "status": "pending",
    "chain": "arbitrum"
  }
}
```

### Deterministic Content Hash Algorithm

To prevent formatting ambiguities across platforms:
1. All keys are sorted alphabetically.
2. Minimal JSON separators are applied (`,`, `:` with zero extra whitespace).
3. Encoded as canonical UTF-8 bytes.
4. Lowercase hexadecimal SHA-256 digest is calculated.

```python
def generate_content_hash(data: Dict[str, Any]) -> str:
    canonical = json.dumps(data, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(canonical).hexdigest().lower()
```

---

## 3. Decentralized Storage & Verification Pipeline

Once ingested by OpenX Gateway:
1. **SQLite Storage**: Inserted into `statement_reports` table; indexed for instant leaderboard retrieval.
2. **0G Archival**: Queued to `agentKnowledgeArchive` as a `position_statement` record, uploaded to 0G decentralized storage nodes.
3. **Arbitrum Commitment**: Operator commits `0x${content_hash}` via `StatementCommitmentRegistry.sol`.
4. **Ethereum Relaying & Attestcoin**: Relayer anchors canonical receipt hash to Ethereum Sepolia `ReceiptAnchor.sol`, enabling CC3 Testnet Attestcoin single-proof verification.
