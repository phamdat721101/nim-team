# 01 — DeFi Lending Research Architecture & OpenX Gateway Ingestion

**Date**: 2026-09-10  
**Topic**: `openx`  
**Slug**: `2026-09-10-defi-lending-researcher-agent-skill`  

---

## 1. System Context & Prior Work

Prior to this implementation, the `openx-portal/agent` directory contained an experimental shell:
- `gateway_client.py`: Implemented foundational HTTP primitives for Gateway communication.
- `task_reporter.py`: Handled background heartbeat threads and task event spooling.
- `skills/statement-tracking-researcher/SKILL.md`: Outlined a minimal 22-line specification without an executable research engine.
- `main.py`: Ran a stub tool (`gws_read_sheet_stub`) with simulated telemetry.

The portal UI (`portal/src/app/[agentId]/statements/page.tsx`) explicitly required an authenticated agent to submit an APSD v1 statement report, otherwise rendering the fallback:
> *"No statement received. Install the statement-tracking-researcher skill in the connected agent and push its first authenticated report."*

---

## 2. Technical Architecture

The completed research engine bridges quantitative protocol modeling with OpenX Gateway's ingestion protocol via `defi_lending_researcher.py`.

```mermaid
sequenceDiagram
    autonumber
    participant Agent as Agent Worker (Python 3.11)
    participant Engine as defi_lending_researcher.py
    participant Reporter as TaskReporter Spool
    participant Gateway as OpenX Gateway (:7411)
    participant Storage as 0G Decentralized Storage
    participant Portal as OpenX Portal UI

    Agent->>Engine: run_defi_lending_research(venue, collateral, debt, wallet)
    Engine->>Engine: fetch_or_simulate_market_telemetry(venue)
    Engine->>Engine: audit_lending_position(LTV, HF, NAV)
    Engine->>Engine: create_statement_report() -> content_hash (SHA-256)
    
    rect rgb(240, 248, 255)
        Note over Engine,Reporter: Lifecycle Telemetry
        Engine->>Reporter: __enter__() -> task_state="started"
        Reporter->>Gateway: POST /v1/agent/telemetry
        Engine->>Reporter: update("evaluating_lending_markets", 20%)
        Reporter->>Gateway: POST /v1/agents/:id/tasks/:id/working-log
    end

    rect rgb(255, 250, 240)
        Note over Engine,Gateway: Authenticated Ingestion
        Engine->>Gateway: POST /v1/agents/:id/statements (APSD v1)
        Gateway->>Storage: Archive Canonical Report in 0G
        Engine->>Gateway: POST /v1/agent/memory/episode ("protocol_research")
        Engine->>Gateway: POST /v1/agent/skills/candidate
    end

    Engine->>Reporter: update("completed_portal_submission", 95%)
    Engine->>Reporter: __exit__() -> task_state="completed", 100%
    Portal->>Gateway: GET /v1/agents/:id/statements/latest
    Gateway-->>Portal: Return StatementRecord (LTV, Collateral, Hash)
```

---

## 3. Protocol Coverage & Data Models

The research engine supports four primary allowlisted lending venues on Arbitrum One:

1. **Aave v3 (Arbitrum)**
   - Pair: WETH / USDC
   - Base LTV: 80.0%, Liquidation Threshold: 82.5%
   - Reserve Contract: `0x794a61358D6845594F94dc1DB02A252b5b4814aD`
   - Oracle: Chainlink WETH/USD + USDC/USD Feeds

2. **Morpho Blue (Arbitrum)**
   - Pair: wstETH / USDC (91.5% LLTV)
   - Base LTV: 86.0%, Liquidation Threshold: 91.5%
   - Contract: `0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`
   - Oracle: Morpho Redstone / Chainlink Composite

3. **Compound v3 (Arbitrum Comet)**
   - Pair: ARB / USDC Comet
   - Base LTV: 70.0%, Liquidation Threshold: 77.0%
   - Contract: `0x9c4ec768c28520b50860ea7a15bd7213a9ff58bf`
   - Oracle: Compound Comet Chainlink Anchor

4. **Fluid (Arbitrum)**
   - Pair: USDC / USDT
   - Base LTV: 90.0%, Liquidation Threshold: 94.0%
   - Contract: `0x52Aa899454998Be5b000Ad077a46Bbe360F4e497`
   - Oracle: Fluid Native DEX TWAP & Pyth Oracles

---

## 4. Multi-Phase Working Log Telemetry

The research engine streams detailed, structured progress logs through `TaskReporter`, which feeds the split-screen deliverable viewer on `/app/[agentId]/tasks`:

| Phase | Progress | Kind | Description |
|---|---|---|---|
| `started` | 0% | `started` | Task initialized; gateway working-log sync active. |
| `evaluating_lending_markets` | 20% | `phase` | Queried reserve liquidity, utilization, and borrow/supply APYs. |
| `auditing_position_ltv` | 50% | `decision` | Calculated LTV and Health Factor against risk policy caps. |
| `synthesizing_canonical_statement` | 75% | `artifact` | Formatted APSD v1 report and calculated SHA-256 hash. |
| `completed_portal_submission` | 95% | `phase` | Dispatched statement report, memory episode, and skill candidate. |
| `completed` | 100% | `completed` | Research run complete; deliverables verified. |
