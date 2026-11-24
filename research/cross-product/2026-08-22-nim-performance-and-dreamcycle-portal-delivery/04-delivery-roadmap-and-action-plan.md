# Next-Week Delivery Roadmap & Action Plan

> **Session:** `research/cross-product/2026-08-22-nim-performance-and-dreamcycle-portal-delivery/`  
> **Artifact:** `04-delivery-roadmap-and-action-plan.md`

---

## 1. 5-Day Delivery Schedule

```mermaid
gantt
    title Next-Week Execution Plan: Dream Cycle Extraction Resilience & Agent Portal
    dateFormat  YYYY-MM-DD
    section Phase 1: Upstream Extraction Hardening
    Implement Multi-Provider Fallback & JSON Repair :p1, 2026-08-23, 1d
    Verify Zero Upstream Errors on 10 Clusters      :p2, 2026-08-23, 1d
    section Phase 2: Portal Dynamic Ingestion
    Land PRD 002 Fix B in portalContext.tsx         :p3, 2026-08-24, 1d
    Wire Dream Cycle Telemetry Dispatcher          :p4, 2026-08-24, 1d
    section Phase 3: Integration & Dogfooding
    Connect ADK Agent to Gateway & Portal          :p5, 2026-08-25, 2d
    Execute Multi-Agent Daily Dream Loop           :p6, 2026-08-26, 1d
    section Phase 4: Verification & Release
    End-to-End Smoke Tests & Harness Audit         :p7, 2026-08-27, 1d
    Production Deployment & Portal Launch          :p8, 2026-08-28, 1d
```

---

## 2. Daily Task Checklist

### Day 1: Extraction Reliability Hardening & Error Elimination
- [ ] In `hypermove-app/src/dream/pipeline.ts`, implement multi-provider LLM fallback (Gemini 3.5 $\to$ Claude 3.5 $\to$ OpenAI) on `upstream_error`.
- [ ] Add JSON syntax sanitizer / repair (`jsonrepair`) before Zod validation to eliminate `parse_error`.
- [ ] Update episode state tracking to only mark episodes `processed: true` if cluster extraction succeeds.
- [ ] Execute `dream-cycle-daily-loop.ts --force --preset balanced --budget 0.10` with paid XRPL settlement and assert $0$ `upstream_error` / $0$ `parse_error` and `memories_count >= 1`.

### Day 2: Dynamic Agent Ingestion in OpenX Portal
- [ ] Implement PRD 002 Fix B in `portalContext.tsx`:
  - Query `GET /v1/agent/telemetry` to discover all active agent UUIDs.
  - Dynamically synthesize "Live Session" cards for non-mocked running agents.
- [ ] Update `ConnectPage` dropdown to include dynamic sessions.
- [ ] Add HTTP telemetry reporting to `bd-team/scripts/dream-cycle-daily-loop.ts` to post run outcomes to `POST http://localhost:7411/v1/agent/telemetry`.

### Day 3–4: End-to-End Integration & Agent Dogfooding
- [ ] Run `python3 agent/main.py` against Gemini 3.5.
- [ ] Verify `GET /v1/agent/status` returns complete 5-section health before research execution.
- [ ] Verify live research telemetry appears in `/connect` within 5 seconds.
- [ ] Wire Portal `/dream-cycle` view to display memory promotion stats from `agentIngestionStore`.

### Day 5: Verification & Safety Hardening
- [ ] Run TypeScript typechecks: `npx tsc --noEmit` across `bd-team/scripts`, `hypermove-app`, and `openx-deep-research-analyst/gateway`.
- [ ] Run automated smoke suite:
  - `cd scripts && npx tsx smoke-dream-loop-harness.ts`
  - `cd scripts && npx tsx smoke-once-per-day-gate.ts`
  - `cd scripts && npx tsx smoke-cumulative-budget-gate.ts`
  - `cd /Users/phamdat/openx/openx-deep-research-analyst/gateway && npm test`
- [ ] Verify WR-01..WR-06 compliance and log final memory entries to `.nim/agent-support-log.md`.

### Day 6–7: Production Deployment & Operator Launch
- [ ] Deploy Gateway sidecar and Next.js Portal to public staging/production.
- [ ] Run live end-to-end demo combining research execution, Dream Cycle consolidation, and live Portal monitoring.
- [ ] Update `README.md` and `_brain/product-state.md` with verified live deployment status.
