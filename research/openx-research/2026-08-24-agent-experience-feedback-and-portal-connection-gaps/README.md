# Session — Agent Experience Feedback & Portal Connection Gaps

**Date:** 2026-08-24 (Monday)  
**Topic:** [openx-research](../README.md)  
**Owner:** Pham Nim & Antigravity Assistant  
**Methodology:** Lived agent execution trace analysis, cross-repository codebase inspection (`fhe-ai-context`, `openx-deep-research-analyst`, `bd-team`), and strict `nim-skill` verification.

---

## Source

- **Analyzed Codebases:**
  - `/Users/phamdat/openx/openx-deep-research-analyst` (`agent/`, `gateway/`, `portal/`)
  - `/Users/phamdat/openx/fhe-ai-context` (`packages/api`, `packages/openx-mcp`, `packages/agent-portal`)
  - `/Users/phamdat/biz-team/bd-team` (`.kiro/`, `.nim/`, `_brain/product-state.md`)
  - `/Users/phamdat/.kiro/` (`settings.json`, `agents/`, `hooks/`)
- **Research Sessions Referenced:**
  - [`../2026-08-20-rem-tracker-site-data-model/`](../2026-08-20-rem-tracker-site-data-model/)
  - [`../2026-08-21-rem-tracker-ux-spec/`](../2026-08-21-rem-tracker-ux-spec/)
  - [`../2026-08-22-agent-portal-management-upgrade/`](../2026-08-22-agent-portal-management-upgrade/)
  - [`../2026-08-22-agent-portal-subproject/`](../2026-08-22-agent-portal-subproject/)

---

## Files in this session

| # | File | What it covers | Read time |
|---|------|----------------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive summary of the agent connection breakdown and remediation roadmap. | 3 min |
| 1 | [`01-agent-experience-friction-log.md`](./01-agent-experience-friction-log.md) | First-person lived experience friction log of an autonomous agent attempting to register, introspect status, report telemetry, and link Dream Cycle. | 6 min |
| 2 | [`02-architectural-gap-matrix.md`](./02-architectural-gap-matrix.md) | Rigorous technical gap matrix across 4 architectural seams: Gateway, Portal UI, Host hooks, and Identity auth. | 5 min |
| 3 | [`03-actionable-remediation-plan.md`](./03-actionable-remediation-plan.md) | Step-by-step engineering plan with code schemas, endpoint specs, hook implementations, and verification criteria. | 7 min |

**Recommended reading order:** Read `00-tldr.md` for the core findings, then `01-agent-experience-friction-log.md` for the agent's exact failure points, and `03-actionable-remediation-plan.md` for the implementation specs.

---

## Headline takeaways

1. **Autonomous CLI agents (such as Kiro) are currently invisible to OpenX Portal:** `portalContext.tsx` strictly polls a fixed array of 3 hardcoded `MOCK_AGENTS` UUIDs, completely ignoring any dynamically running agents emitting telemetry to the Gateway.
2. **Gateway lacks an autonomous agent self-registration endpoint:** `gateway/src/server.ts` exposes ingestion routes for telemetry and memory episodes, but lacks a `POST /v1/agent/register` endpoint, while upstream OpenX (`fhe-ai-context`) requires human Privy wallet JWT signatures.
3. **No automated post-tool telemetry forwarding exists in Kiro host settings:** Kiro executes tasks locally in isolation without an OpenX MCP client or `postToolUse` webhook sending token and execution telemetry to `:7411/v1/agent/telemetry`.
4. **Dream Cycle linking is an in-memory mock check:** The portal UI's `linkDreamCycle()` validates a client-side string prefix (`hypermove_agent_`) without verifying ownership via HyperMove's `list_my_dream_agent_ids` MCP tool or persisting state in the backend.
5. **A 4-step remediation plan cleanly resolves all gaps:** (1) Immediate UUID aliasing for zero-code testing; (2) Dynamic fleet discovery in `portalContext.tsx`; (3) Gateway in-memory auto-registration; and (4) Standardized Kiro `postToolUse` telemetry hook.

---

## Open follow-ups

- **On-chain ERC-8004 identity for CLI agents:** How should autonomous CLI agents obtain cryptographic provenance and on-chain verification without requiring interactive browser wallet popups?
- **Telemetry stream backpressure:** When multiple agents emit high-frequency telemetry, should the Gateway sidecar introduce SQLite persistence or keep the in-memory circular ring buffer?

---

## Cross-references

- **HyperMove Dream Cycle Retro:** [`../../hypermove/2026-08-18-dream-cycle-product-retro/`](../../hypermove/2026-08-18-dream-cycle-product-retro/)
- **Live Portal Repository:** [`/Users/phamdat/openx/openx-deep-research-analyst`](file:///Users/phamdat/openx/openx-deep-research-analyst)
- **OpenX Monorepo:** [`/Users/phamdat/openx/fhe-ai-context`](file:///Users/phamdat/openx/fhe-ai-context)

---

## Locked sentence

Local autonomous agents cannot be tracked by OpenX Portal today because the Portal UI hardcodes a 3-agent mock filter, the Gateway sidecar lacks an autonomous registration route, and host environments lack a standardized post-tool telemetry hook; fixing this requires dynamic fleet discovery, Gateway auto-registration, and lightweight hook forwarding rather than redesigning the underlying data models.
