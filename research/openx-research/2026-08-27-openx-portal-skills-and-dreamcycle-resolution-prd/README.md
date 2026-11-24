# 2026-08-27 — OpenX Portal Skills Visibility & Dream Cycle Setup Resolution PRD

> **Topic:** `research/openx-research/`  
> **Session:** `2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd`  
> **Status:** Gstack Verified / Review Complete  
> **Date:** 2026-08-27  

---

## 1. Takeaways

1. **Root Cause of Missing Skills in Portal (`/[agentId]/skills`):** The Portal client (`portalContext.tsx`) looked up skills strictly from static `MOCK_SKILLS_DATA[agentId]`. Dynamic agents registered at the Gateway had capabilities stored in `agent.capabilities`, but the Gateway lacked a `GET /v1/agents/:agentId/skills` projection endpoint to bridge capability strings into rich `SkillItem` table objects.
2. **Root Cause of Dream Cycle Setup Failure:** Clicking *"Set Up Dream Cycle"* in `DreamLinkCTA.tsx` dispatched `POST /v1/agents/:agentId/dream/setup`, which called `mcpTokenFor(agentId)` and failed with `409 mcp_token_not_configured`. Credential configuration was locked behind an admin-only secret (`OPENX_DREAM_CREDENTIAL_ADMIN_TOKEN`), and the Portal lacked an interactive token input modal.
3. **Tool Execution Privacy Architecture:** Tool calls are tracked via `POST /v1/agent/telemetry` and `POST /v1/agent/usage-events`. In compliance with Rule #6, raw arguments, prompts, and completions are censored, but execution metadata (call frequency, latency, success rate) will now be surfaced directly in the Skills view.
4. **Gstack Resolution Blueprint:** The 4-artifact PRD suite specifies:
   - Gateway `GET /v1/agents/:agentId/skills` capability-to-skill auto-projection.
   - Self-service token storage authenticated via `x-agent-key`.
   - Atomic Dream Cycle setup (`POST /setup { token }`).
   - Dual-mode Portal setup modal with copyable CLI device-auth commands (`npx hypermove auth`).

---

## 2. File Index

| File | Description |
| :--- | :--- |
| [`00-tldr.md`](file:///Users/phamdat/biz-team/bd-team/research/openx-research/2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/00-tldr.md) | Executive summary, gap comparison diagram, root-cause matrix, and navigation guide. |
| [`01-portal-skills-and-tooling-analysis.md`](file:///Users/phamdat/biz-team/bd-team/research/openx-research/2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/01-portal-skills-and-tooling-analysis.md) | Deep analysis of the client-side state decoupling, string-vs-item schema mismatch, and privacy boundaries. |
| [`02-dream-cycle-setup-failure-root-cause.md`](file:///Users/phamdat/biz-team/bd-team/research/openx-research/2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/02-dream-cycle-setup-failure-root-cause.md) | Complete failure trace of the Dream setup flow, admin credential gate, and HyperMove MCP requirements. |
| [`03-gstack-system-architecture-spec.md`](file:///Users/phamdat/biz-team/bd-team/research/openx-research/2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/03-gstack-system-architecture-spec.md) | Complete technical specifications for Gateway REST endpoints, SQLite data storage, and Portal UI components. |
| [`04-gstack-verification-and-implementation-plan.md`](file:///Users/phamdat/biz-team/bd-team/research/openx-research/2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/04-gstack-verification-and-implementation-plan.md) | Three-phase implementation roadmap, file-by-file checklist, automated E2E test suites, and delivery contract. |

---

## 3. Cross-References

- Gateway Core Server: [`/Users/phamdat/openx/openx-deep-research-analyst/gateway/src/server.ts`](file:///Users/phamdat/openx/openx-deep-research-analyst/gateway/src/server.ts)
- Portal Global Context: [`/Users/phamdat/openx/openx-deep-research-analyst/portal/src/lib/portalContext.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/lib/portalContext.tsx)
- Dream Cycle CTA Component: [`/Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/dream-cycle/DreamLinkCTA.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/dream-cycle/DreamLinkCTA.tsx)
- Prior Session: [`../2026-08-27-agent-connection-db-persistence-and-tracking-prd/`](file:///Users/phamdat/biz-team/bd-team/research/openx-research/2026-08-27-agent-connection-db-persistence-and-tracking-prd/)

---

## 4. Locked Sentence

Self-service agent key authentication and an automated capability projection layer eliminate the disconnect between live agent telemetry and the OpenX Portal interface, turning raw host execution into an auditable, operator-friendly skills and memory consolidation experience.
