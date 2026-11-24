# 02 — Dashboard Report Tab Design & Integration Architecture

> **Session**: `research/xrpl/2026-09-04-rlusd-onchain-data-scope-and-dashboard-report`  
> **Date**: 2026-09-04  
> **Target Substrate**: `bd-team/index.html` + OpenX Developer Portal UI  
> **Target Component**: On-Chain RLUSD & Liquidity Intelligence Report Tab  

---

## 1. End-to-End Data Pipeline Architecture

The narrowed research agent connects directly to the XRP Ledger, processes deterministic metrics, verifies outputs, and populates the dashboard report without manual human intervention:

```mermaid
flowchart LR
    subgraph Ledger["1. XRP Ledger Ground Truth"]
        A1[Issuer Gateway Balances]
        A2[XLS-30 AMM Pools]
        A3[DEX Book Offers]
        A4[Account Lines & Trustlines]
    end

    subgraph Agent["2. Narrowed Research Agent"]
        B1[Deterministic RPC Ingestion]
        B2[nim-enforcer Verify Gate]
        B3[JSON & Markdown Compiler]
        A1 & A2 & A3 & A4 --> B1
        B1 --> B2 --> B3
    end

    subgraph Storage["3. Repository & Build Pipeline"]
        C1["research/xrpl/.../*.md"]
        C2["tools/build-research-data.py"]
        C3["research-data.js (Static Bundle)"]
        B3 --> C1 --> C2 --> C3
    end

    subgraph Dashboard["4. Dashboard Report Tab"]
        D1["bd-team/index.html (#report)"]
        D2["OpenX Developer Portal"]
        C3 --> D1
        C3 --> D2
    end
```

---

## 2. Dashboard Report Tab UI Specification

The **On-Chain RLUSD Report Tab** is rendered directly in `bd-team/index.html` (and mirrored in OpenX Portal) as a data-dense, highly visual, offline-capable dashboard.

```
+---------------------------------------------------------------------------------------------------------------+
| [OpenX / BD-TEAM]  RESEARCH DASHBOARD  [Ledger #94,821,042] [Verified by nim-enforcer] [● XRPL Mainnet]     |
+---------------------------------------------------------------------------------------------------------------+
| [Overview]   [Research]   [REM Tracker]   [Daily Cadence]   [⚡ On-Chain RLUSD (Active)]   [nim-skill]        |
+---------------------------------------------------------------------------------------------------------------+
|                                                                                                               |
| 1. TOP PULSE METRICS (EVALUATED AT LEDGER #94,821,042 · 2026-09-04 21:30 UTC)                                 |
| ┌───────────────────────────┐ ┌───────────────────────────┐ ┌───────────────────────────┐ ┌────────────────┐ |
| │ RLUSD CIRCULATING (XRPL)  │ │ 24H NET MINT / BURN       │ │ XLS-30 AMM POOL DEPTH     │ │ ACTIVE LINES   │ |
| │ $1,024,580,000 RLUSD      │ │ +$14,250,000 (Net Mint)   │ │ $48.6M Total Liquidity    │ │ 14,820 accounts│ |
| │ Dual-Chain: $2.14B Total  │ │ 8 Mints / 2 Burns         │ │ 16.1M XRP + $24.3M RLUSD  │ │ 2,964 XRP lock │ |
| │ Share: 47.9% of Global Cap│ │ Backing: 100% Cash/T-Bills│ │ Dynamic Fee: 0.15% (12%APY│ │ Compliance:99% │ |
| └───────────────────────────┘ └───────────────────────────┘ └───────────────────────────┘ └────────────────┘ |
|                                                                                                               |
| 2. ON-CHAIN MOVEMENT & CAPITAL VELOCITY RADAR (PAST 24 HOURS)                                                 |
| +---------------------------+-------------------+--------------------+------------------+-------------------+ |
| | Liquidity / Flow Channel  | 24h Volume (RLUSD)| 24h Tx Count       | Avg Ticket Size  | Velocity Share (%)| |
| +---------------------------+-------------------+--------------------+------------------+-------------------+ |
| | XLS-30 AMM Swaps          | $22,450,000       | 18,420             | $1,218.78        | 46.5%             | |
| | DEX Orderbook (CLOB)      | $16,820,000       | 4,110              | $4,092.45        | 34.9%             | |
| | P2P & Treasury Transfers  | $8,420,000        | 890                | $9,460.67        | 17.5%             | |
| | Agent x402 Micropayments  | $545,000          | 142,800            | $3.81            | 1.1%              | |
| +---------------------------+-------------------+--------------------+------------------+-------------------+ |
| Total On-Chain Velocity: $48,235,000 RLUSD / day (4.71% daily turnover of circulating supply)                |
|                                                                                                               |
| 3. TRUSTLINE REGISTRY & CONFIGURATION AUDITOR                                                                 |
| +-----------------------------------------------+-----------------------------------------------------------+ |
| | Metric Dimension                              | Audit Finding & Invariant Status                          | |
| +-----------------------------------------------+-----------------------------------------------------------+ |
| | Total Accounts with Active Trustlines         | 14,820 unique accounts                                    | |
| | NoRipple Flag Compliance Rate                 | 99.82% (14,793 accounts enforcing tfSetNoRipple)          | |
| | High-Risk Accounts (Rippling Enabled)         | 27 accounts flagged (0.18%) — Warning sent to operators   | |
| | Total Owner Reserve Locked on Ledger          | 2,964.00 XRP ($4,475.64 at $1.51/XRP)                     | |
| | Average Account Balance Utilization           | 69.1% of declared credit limit                             | |
| +-----------------------------------------------+-----------------------------------------------------------+ |
|                                                                                                               |
| 4. CREDIT LIMIT DISTRIBUTION ACROSS ACCOUNTS                                                                  |
| [======================== 72% ========================][========== 24% ==========][== 4% ==]                  |
| Retail (< $10k limit): 10,670 accounts                 Commercial ($10k-$1M): 3,556  Institutional (> $1M):594|
|                                                                                                               |
| 5. REPRODUCIBLE AGENT QUERY CODE & AUDIT PROOF                                                                |
| ┌───────────────────────────────────────────────────────────────────────────────────────────────────────────┐ |
| │ // Verification Hash: sha256-4a9f82bc112d098e...                                                          │ |
| │ // Query: client.request({ command: 'gateway_balances', account: 'rQhWct...' })                           │ |
| │ // Enforcer Pass: 100% first-turn pass (0 heals needed)                                                   │ |
| └───────────────────────────────────────────────────────────────────────────────────────────────────────────┘ |
| [⚡ Export JSON Artifact]   [Download Markdown Report]   [Inspect Ledger Transaction #94821042]               |
+---------------------------------------------------------------------------------------------------------------+
```

---

## 3. Data Schema & Integration Contract

The research agent writes its compiled findings to an immutable JSON structure that matches the following TypeScript contract:

```typescript
export interface OnChainRlusdReport {
  evaluated_at: string;             // ISO 8601 UTC
  ledger_index: number;             // e.g. 94821042
  verification_hash: string;        // SHA-256 digest of raw RPC payload
  enforcer_status: {
    passed: boolean;
    heals_needed: number;
    strategies_verified: string[];  // ['schema', 'math', 'ledger_proof']
  };
  supply: {
    xrpl_circulating: number;       // e.g. 1024580000.00
    ethereum_circulating: number;   // e.g. 1115420000.00
    total_combined_cap: number;     // e.g. 2140000000.00
    xrpl_share_percent: number;     // 47.88
    net_24h_mint_delta: number;     // +14250000.00
    mint_tx_count_24h: number;      // 8
    burn_tx_count_24h: number;      // 2
    issuer_address: string;         // 'rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV'
  };
  movement: {
    total_volume_24h: number;       // 48235000.00
    velocity_turnover_percent: number; // 4.71%
    channels: Array<{
      channel_name: string;         // 'XLS-30 AMM', 'Orderbook DEX', 'P2P/Treasury', 'Agent x402'
      volume_24h: number;
      tx_count_24h: number;
      avg_ticket_size: number;
      share_percent: number;
    }>;
    amm_details: {
      pair: string;                 // 'XRP/RLUSD'
      xrp_reserve: number;          // 16092715
      rlusd_reserve: number;        // 24300000
      pool_fee_percent: number;     // 0.15
      annualized_fee_apy: number;   // 12.4
    };
  };
  trustlines: {
    total_active_accounts: number;  // 14820
    no_ripple_compliance_percent: number; // 99.82
    high_risk_rippling_accounts: number;  // 27
    total_xrp_reserve_locked: number;     // 2964.00
    tier_breakdown: {
      retail_percent: number;       // 72.0
      commercial_percent: number;   // 24.0
      institutional_percent: number;// 4.0
    };
  };
}
```

---

## 4. Incorporation into `bd-team/index.html`

In `bd-team/index.html`, this report is natively integrated into the offline dashboard:

1. **New Tab Route**: Added to `VIEWS`:
   ```javascript
   const VIEWS = [
     ["research", "Research"],
     ["rlusd", "On-Chain RLUSD"], // <--- Dedicated On-Chain Intelligence Tab
     ["rem", "REM Tracker"],
     ["overview", "Overview"],
     ["cadence", "Daily Cadence"],
     ["products", "Products"],
     ["topics", "Topics"],
     ["sessions", "Sessions"],
     ["nim", "nim-skill"]
   ];
   ```
2. **Automated Bundle Assembly**:
   - `python3 tools/build-research-data.py` reads `research/xrpl/2026-09-04-rlusd-onchain-data-scope-and-dashboard-report/` and bundles all JSON/Markdown files into `research-data.js`.
   - When the user clicks the **`On-Chain RLUSD`** tab, the view loads instantly from client memory with **zero server dependencies and 100% offline reliability**.
