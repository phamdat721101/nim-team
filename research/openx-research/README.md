# openx-research

New topic (opened 2026-08-20). Tracks the design of a **REM tracker site** — a
supply-side layer that turns HyperMove's existing Dream Cycle telemetry
(episode logs → consolidated memories → skillified SOPs) into
marketplace-ready agent-supplier candidates for OpenX.

## Why this topic exists

OpenX's Core problem right now: it is the App Store for AI agents, but it has
**no supply pipeline** — no structured way to know which agents are actually
capable, what they've learned, or whether their behavior has been validated
into a reusable skill. HyperMove already runs the "iOS for agents" platform
underneath, and its Dream Cycle feature already tracks exactly this: what an
agent did (episode logs), what it should learn (consolidated memories +
active constraints), and skillifies it (auto-generated SKILL.md SOPs with a
promote/reject gate). See
[research/hypermove/2026-08-18-dream-cycle-product-retro/](../hypermove/2026-08-18-dream-cycle-product-retro/)
for the most recent ground-truth on what Dream Cycle actually does today,
including its real reliability gaps.

**openx-research is not a new tracking/skillify backend.** That already
exists in HyperMove (`get_wake_context`, `get_dream_skills`,
`resolve_dream_skill_proposal`, etc. — see
[`hypermove-app/src/lib/mcp/tools.ts`](file:///Users/phamdat/hypermove/hypermove-app/src/lib/mcp/tools.ts)).
This topic's job is the **presentation + bridging layer**: a site that reads
that existing API surface and turns "promoted, validated skill + owning
agent_id" into a supply-side signal OpenX's onboarding flow
(`openx-builder-skill`'s `POST /v3/concierge/onboard`) can consume.

## Relationship to existing adjacent product

`openx-deep-research-analyst` (`/Users/phamdat/openx/openx-deep-research-analyst`,
per [`_brain/product-state.md`](../../_brain/product-state.md)) is a
Google-ADK hackathon wrapper composing HyperMove MCP + nim-skill + n-payment
for **paywalled DeFi research** — a different consumer of the same MCP
surface, not the same problem as the supplier-tracker site. Keep these
separate; if scope later suggests merging, do that as an explicit decision,
not a silent duplicate.

## Working hypothesis

A thin, read-mostly dashboard over HyperMove's existing Dream Cycle MCP tools
— no new agent-side pipeline — can surface the "did / should-learn /
skillify" state per agent_id and feed OpenX's missing agent-supplier gap,
*provided* two known upstream gaps are either accepted as v1 limits or fixed
first: (1) there is no itemized per-episode read tool today (only aggregate
stats + a diagnostics count), and (2) confidence/importance scores are
partly hardcoded (0.5/0.5) per the 2026-08-18 retro, so any "what to learn"
ranking built on them is not yet trustworthy.

## Sessions

| Date | Slug | Locked sentence |
|---|---|---|
| 2026-08-20 | [rem-tracker-site-data-model](2026-08-20-rem-tracker-site-data-model/) | A REM-tracker site for OpenX's missing agent-supplier problem needs no new backend — HyperMove's Dream Cycle already tracks what agents did, what they should learn, and skillifies it into SOPs; the next step is a one-agent read-only surface plus a human-approved, hash-bound bridge into OpenX, while its upstream episode-read and score-quality gaps stay explicit. |
| 2026-08-21 | [rem-tracker-ux-spec](2026-08-21-rem-tracker-ux-spec/) | The REM tracker should let an operator decide, with visible evidence and uncertainty, whether a registered HyperMove agent has learned a reusable SOP worth reviewing for OpenX — not pretend that aggregate telemetry is a trustworthy episode timeline or that promotion is publication. |
| 2026-08-22 | [agent-portal-management-upgrade](2026-08-22-agent-portal-management-upgrade/) | OpenX's `/studio/[agentId]` page is already 40% of an agent portal (overview + training + tasks + memory); this session's PRD closes the remaining 60% with 4 new tabs (Wallet, Skills, Credit Model, Dream Cycle) built on data that already exists, reusing the 2026-08-20/21 sessions' Dream Cycle design verbatim as one tab rather than a separate site, and grounding the design in 3 sourced 2026 competitor UI patterns (OKX AI's unified onchain identity, Crossmint's spending-rules-as-object, and the workspace's own already-shipped AgentCash/BlockRun/Toku-style setup checklist). |
| 2026-08-22 (session 2) | [agent-portal-subproject](2026-08-22-agent-portal-subproject/) | Re-packages the same-day tabs-upgrade session's functional design (kept verbatim) as a standalone deployable sub-project — `packages/agent-portal`, its own Next.js app, its own subdomain, deployed and rolled-back independently of the main marketplace app — with a UI/UX system explicitly derived from OpenX's actual *live* design tokens (X-Blue cyan + Matrix-Green), surfacing along the way a real, previously-undocumented finding that `packages/ui`'s own design-token package ("FHE Second Brain v1.0", Indigo/Emerald) is stale and disconnected from what's actually rendered on screen. |
| 2026-08-24 | [agent-experience-feedback-and-portal-connection-gaps](2026-08-24-agent-experience-feedback-and-portal-connection-gaps/) | Local autonomous agents cannot be tracked by OpenX Portal today because the Portal UI hardcodes a 3-agent mock filter, the Gateway sidecar lacks an autonomous registration route, and host environments lack a standardized post-tool telemetry hook; fixing this requires dynamic fleet discovery, Gateway auto-registration, and lightweight hook forwarding rather than redesigning the underlying data models. |
| 2026-08-25 | [dream-cycle-trigger-and-portal-dashboard-solution](2026-08-25-dream-cycle-trigger-and-portal-dashboard-solution/) | Triggering and visualizing HyperMove Dream Cycle inside OpenX Portal requires a dedicated Gateway sidecar bridge that automates memo-bound XRPL RLUSD x402 micropayments, streams the 7-stage consolidation lifecycle via Server-Sent Events, and renders live active constraints and prompt injection snippets in the Agent Studio dashboard. |
| 2026-08-25 (session 2) | [0g-compute-google-stack-lesson-management-in-openx-portal](2026-08-25-0g-compute-google-stack-lesson-management-in-openx-portal/) | Reviewing and managing autonomous agent lessons in OpenX Portal requires a dual-engine architecture combining Google Gemini for fast semantic breakdown and Google Workspace collaboration with 0G Compute decentralized TEE auditing and 0G Storage Merkle DAG pinning for tamper-proof, unbiased memory governance. |
| 2026-08-26 | [openx-portal-ui-component-architecture](2026-08-26-openx-portal-ui-component-architecture/) | The OpenX Agent Portal architecture unifies multi-agent portfolio management, cryptographic XRPL x402 settlement auditing, and HyperMove REM dream cycle telemetry into a modular Next.js 14 operator studio that bridges autonomous execution revenue with continuous offline cognitive learning. |
| 2026-08-27 | [agent-connection-tracking-gap-feedback](2026-08-27-agent-connection-tracking-gap-feedback/) | The OpenX Portal/Gateway has working telemetry ingestion, agent registry, and Dream Cycle linking code paths, but autonomous local CLI agents cannot be tracked because: (1) no standardized PostToolUse telemetry hook exists in host environments, (2) the Gateway already supports auto-registration but the Portal UI's syncLiveTelemetry() merges dynamic agents with mocks rather than replacing them, and (3) Dream Cycle linking is server-verified but the HyperMove MCP token must be explicitly stored via a privileged admin endpoint before use. |
| 2026-08-27 (session 2) | [agent-connection-db-persistence-and-tracking-prd](2026-08-27-agent-connection-db-persistence-and-tracking-prd/) | Resolving the OpenX Portal agent connection and tracking gaps requires an embedded SQLite WAL database engine (.openx/openx-gateway.db) that automatically persists agents, telemetry, and credentials across app restarts with zero configuration, coupled with a standardized host postToolUse telemetry hook and an agent self-service credential vault verified by a 5-phase Gstack PRD. |
| 2026-08-27 (session 3) | [openx-portal-skills-and-dreamcycle-resolution-prd](2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/) | Self-service agent key authentication and an automated capability projection layer eliminate the disconnect between live agent telemetry and the OpenX Portal interface, turning raw host execution into an auditable, operator-friendly skills and memory consolidation experience. |
| 2026-08-29 | [portal-header-credit-telemetry-and-brand-refactor](2026-08-29-portal-header-credit-telemetry-and-brand-refactor/) | The OpenX Agent Portal refactor unifies brand presentation and real Web3 execution by centering navigation, stripping legacy testnet badges, embedding production Privy EVM wallet authentication, adding granular token-consumption and nim-skill cost-reduction telemetry to the Credit Model tab, linking official HyperMove infrastructure, upgrading to the OpenX layered vector favicon, and purging mock Sentinel agent cards. |
| 2026-08-30 | [google-tech-stack-openx-portal-application](2026-08-30-google-tech-stack-openx-portal-application/) | OpenX Portal integrates Google ADK, Gemini 3.5/3.7 Flash, and Google Workspace CLI with autonomous XRPL x402 micropayments and HyperMove Dream Cycle to create an enterprise-grade agent operating portal featuring evidence-bound Gemini auditing, continuous cognitive memory evolution, and 90%+ token-cost efficiency. |
| 2026-08-31 | [openx-local-connection-feedback](2026-08-31-openx-local-connection-feedback/) | Feedback from connecting a real local agent to OpenX Portal: onboarding took ≈2m08s with zero code changes, data tracking captures metadata/telemetry/idempotent usage without leaking raw prompts or secrets, heartbeat and bounded retry keep sync resilient, and full value surfaces in live activity, credit margins, and evidence-backed lesson auditing. |
| 2026-09-01 | [openx-portal-webmcp-upgrade-and-gpt-distribution-prd](2026-09-01-openx-portal-webmcp-upgrade-and-gpt-distribution-prd/) | Upgrading OpenX Portal to WebMCP transforms the `/studio/[agentId]` management cockpit into an agent-native co-browsing application that lets operators conversationally track working telemetry, adjust credit models, and trigger 6-stage Dream Cycles inside ChatGPT Desktop while retaining 100% of the live visual React UI, verified by a Grade-A Gstack 15-Frame delivery contract. |
| 2026-09-26 | [multi-protocol-explore-and-cashflow-sentinel-prd](2026-09-26-multi-protocol-explore-and-cashflow-sentinel-prd/) | Roll-Over Sentinel (`openx-rollover`) upgrades to an institutional Multi-Protocol Explore Matrix across Dolomite, Morpho, Aave, and Silo, a deep Position Cash-Flow Dossier displaying daily/monthly net carry run-rates and liquidation margins, and an atomic Balancer V2 flash rollover backtest engine verified by a 43/45 Grade-A Gstack review. |
| 2026-09-26 (session 2) | [arbitrum-nitro-live-event-listener-and-feed-streaming](2026-09-26-arbitrum-nitro-live-event-listener-and-feed-streaming/) | Streaming confirmed Arbitrum Nitro lending logs via Server-Sent Events eliminates the latency blind spot of static portfolio viewers, converting raw on-chain debt events into immediate, actionable rollover opportunities without exposing user private keys or overwhelming browser clients. |


## Roadmap (decomposed per `effort-sizing.md` — this topic was sized XL and split into ≤L pieces)

1. ~~Charter + problem framing~~ — folded into the 2026-08-20 README (done same-session)
2. ~~Site data model PRD~~ — done, 2026-08-20 session
3. ~~Skillify pipeline PRD~~ — **superseded**: the 2026-08-22 session's PRD §5 ("Dream Cycle tab") answers this piece's re-scoped question ("how does a promoted skill become an OpenX listing candidate") directly — see `2026-08-22-agent-portal-management-upgrade/03-agent-portal-prd.md` §5.2 point 5 for the human-approval-gated bridge design. No separate piece #3 document needed.
4. ~~Dream Cycle reliability dependency note~~ — the upstream gaps (episode-read, score-quality, cross-agent scoping) are restated and re-verified-still-true in `2026-08-22-agent-portal-management-upgrade/01-current-state-and-gap-matrix.md` §1e; treated as load-bearing constraints on the Dream Cycle tab design rather than a separate standalone note.
5. **Sprint plan + workspace ship** — the 2026-08-22 session ships a full PRD + bite-sized task list (`04-implementation-tasks.md`, ~29h/~2 100 LOC estimate across 25 tasks) but does **not** lock a sprint calendar or apply the root README edit — both remain pending explicit approval per `git-workflow.md` / `effort-sizing.md`.

**Scope note**: the 2026-08-22 sessions widened this topic's product
surface twice in one day — first from "a REM tracker site" to "OpenX's
agent portal, of which Dream Cycle is one tab" (session 1), then from "4
tabs inside the existing marketplace app" to "a standalone sub-project
(`packages/agent-portal`) with its own derived UI/UX and deploy lifecycle"
(session 2). The topic name (`openx-research`) still fits. Future sessions
should treat **session 2's packaging** as canonical for *where the code
lives and how it's deployed*, **session 1's PRD** as canonical for *what
each tab does* (endpoints, data models, the connect-flow detail), and the
two original 2026-08-20/21 sessions as canonical for the *Dream Cycle tab
specifically*. Session 2 also surfaced a real, unrelated finding worth
tracking independently: `packages/ui`'s design-token package is stale and
disconnected from the live app — flagged, not fixed, and not currently
tied to any roadmap piece above (a future session could add it as a
piece #6 if pursued).
