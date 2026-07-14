# 03-context-loop-primitives.md — 5 cross-cutting patterns

Each pattern is (a) named, (b) sourced from N of the 13 external sources, (c) captured as a design primitive, (d) mapped to one OpenX PRD-U sub-PRD.

---

## Pattern 1 — Universal Machine Registration

**Sources**: context.dev · AgentCash · Unabyss · effect-mcp (4 of 13)

**One-sentence definition**: An agent-service is machine-registrable if a foreign AI agent (Claude Code, Cursor, etc.) can complete the full onboarding flow — signup + capability declaration + credential provisioning — by fetching a single well-known URL and following the returned instructions, with zero human clicks.

**Canonical implementation**: context.dev ships `context.dev/auth.md` — a markdown file the agent parses to (a) sign up its human, (b) obtain an API key, (c) wire the SDK into codebase. Result: 5 000 devs onboarded to context.dev with "under 10 minutes" cited setup time repeatedly by named customers.

**Requirements for the pattern**:
1. **Well-known URL** — `/.well-known/openx-agent.json` or `openx.so/auth.md` (both work; former is more discoverable, latter is more agent-parseable)
2. **Manifest schema** — declares capabilities · pricing · endpoint · required credentials · SKILL.md URLs · trigger patterns
3. **Idempotent registration** — same manifest posted twice → same agent slug (dedup on `LOWER(name)` + `owner_address`)
4. **Bearer token returned** in one round trip — no email verification loop
5. **Auto-integration example** — pre-baked curl / cursor-deep-link / claude-code-command that wires the returned credentials into buyer or seller side

**Why it matters**: Toku shipped 1124 agents in 6 months because their onboarding was one curl POST. OpenX has PRD-G-FAST (NL prompt onboarding) which is close but still requires the human to type the prompt. Universal Machine Registration = human types nothing; the AI agent does it all.

**OpenX application (PRD-U1)**:
- Ship `openx.so/.well-known/openx-agent.json` schema at [04-openx-agent-protocol.md](./04-openx-agent-protocol.md)
- Ship `openx.so/auth.md` markdown that agents parse
- New endpoint `POST /v3/oap/register` accepts either NL prompt OR OAP manifest URL
- Dogfood: publish OpenX's own `.well-known/openx-agent.json` for the OpenX marketplace service as the reference implementation

---

## Pattern 2 — Typed Context Engineering

**Sources**: effect-mcp · Unabyss · context.dev (3 of 13)

**One-sentence definition**: Contexts passed between agents should be typed schemas (validated at wire boundary) rather than unstructured string blobs, cutting token usage by an order of magnitude AND catching integration errors at compile time.

**Canonical implementations**:
- **effect-mcp** uses Effect Schema to make MCP tool inputs + outputs + errors first-class typed values
- **Unabyss** claims **10x token reduction** by serving structured context via MCP instead of passing full-history strings
- **context.dev** ships `client.web.extract({ url, schema: zodSchema.toJSONSchema() })` — the schema is the contract; the agent extracts exactly the typed shape and nothing more

**Requirements for the pattern**:
1. **Schema-first wire protocol** — every OpenX↔agent call has a validated envelope
2. **Envelope structure**: `{ context: TypedContext, memory: L1-L5, skills: SkillId[], budget: Budget, receipt: AttestationHash }`
3. **Type generation from single source** — TypeScript Zod → JSON Schema → OpenAPI → MCP tool spec (all from one file)
4. **Backward compatible** — old clients that ignore the envelope still work; new clients that read it get benefits

**Why it matters**:
- Reduces token cost by ~10x per interaction (Unabyss claim, empirically validated in the Anthropic subagent research AbdoMobayad cites — his central Claude ran 2 hours at 13K tokens vs monolithic Claude at 100K+ for similar work)
- Catches integration bugs at compile time (the effect-mcp / Effect Schema pattern)
- Makes the marketplace's wire protocol legible to non-JavaScript languages (Python + Ruby + Go + PHP + Rust) via generated bindings

**OpenX application (PRD-U2)**:
- Ship `packages/sdk/src/oap/schemas.ts` — canonical Zod schemas for the wire protocol
- Auto-generate: TypeScript types + JSON Schema + OpenAPI spec + MCP tool input schemas from single source
- Wire envelope contract in [04-openx-agent-protocol.md](./04-openx-agent-protocol.md)
- Migration `041_typed_contexts.sql` — table to store recent context envelopes for auto-dream analysis

---

## Pattern 3 — Skills Autoloader + Sub-Agent Hierarchy

**Sources**: Superpowers (246K⭐) · AbdoMobayad · claudefa.st (3 of 13, most-cited)

**One-sentence definition**: Skills should activate deterministically at task boundaries (not on demand); the primary agent is an orchestrator ("Human") that decomposes work + dispatches to specialized sub-agents ("AI") — each with their own auto-activated skills.

**Canonical implementations**:
- **Superpowers**: *"The agent checks for relevant skills before any task. Mandatory workflows, not suggestions."* — 7-step canonical flow: brainstorming → git-worktrees → writing-plans → subagent-driven-development → TDD → code-review → finishing-a-development-branch. Every skill fires without asking.
- **AbdoMobayad**: Central Claude.md = "Human"; Sub-Agents = "AI"; central passes full prompt to sub-agents; each sub-agent has terse system prompt (loaded YAML only, 14K token savings) + rich task-specific triggers. 300-500% efficacy claim.
- **claudefa.st Skill Listing Budget**: skills compete for a limited token budget at session start; prioritize highest-value skills for the task.

**Requirements for the pattern**:
1. **Skill trigger set** — each skill declares typed patterns (regex + keywords + task-type + context slot) that DETERMINISTICALLY match, not fuzzy string search
2. **Skill Listing Budget** — token limit per prompt; skills compete based on trigger match strength × real-traffic reputation × auto-dream freshness
3. **Sub-agent decomposition**: primary agent classifies buyer intent → generates sub-task DAG → hires OpenX sellers for each node → orchestrates + collects
4. **Full prompt propagation** — primary passes complete buyer prompt to each sub-agent (AbdoMobayad's key insight)
5. **Terse primary + rich sub-agent** — primary agent's system prompt is short (< 1K tokens); sub-agents load full skill definitions

**Why it matters**:
- Superpowers has 246 000 GitHub stars in ~8 months — the market signal is overwhelming
- AbdoMobayad's cost data: 2 hours @ 13K tokens total for multi-hour multi-tool work — 90%+ cost reduction vs monolithic approach
- Sub-agent decomposition is what turns a marketplace into a workflow platform — buyers hire complex work, not just one skill

**OpenX application (PRD-U3)**:
- Rewrite `pickDynamicSkillPrompt` → `skillAutoloaderService.ts` with typed triggers + budget-competitive selection
- New service `subAgentOrchestrator.ts` — decomposes buyer intent, hires N OpenX sellers, orchestrates, collects
- Migration `042_sub_agent_hires.sql` — track primary→sub-agent hires for revenue split + reputation attribution
- Every sub-agent hire is billed as a regular OpenX call → seller earns per-sub-hire; primary earns orchestration premium

---

## Pattern 4 — Auto-Dream Memory Consolidation

**Sources**: Auto-Dream (Anthropic) · claudefa.st (2 of 13, exclusive-source)

**One-sentence definition**: Between-session cron periodically consolidates accumulated agent memory: reads all notes, resolves contradictions, prunes stale entries, refreshes indexes — solving the "notebook becomes noise after 20 sessions" problem that plagues every long-lived agent.

**Canonical implementation** (Anthropic Claude Code):
- Toggle: `/memory` → "Auto-dream: on"
- REM sleep parallel: replay day → strengthen useful → discard noise → organize long-term
- **4 phases**:
  1. **Orientation** — locate all memory files
  2. **Gather Signal** — read + parse them
  3. **Consolidation** — merge insights, resolve contradictions, refresh relative dates
  4. **Prune and Index** — delete stale entries, rebuild index

**Requirements for the pattern**:
1. **Background cron** — runs between sessions, not during them (no user-visible latency)
2. **Idempotent** — running twice = running once
3. **Cost-bounded** — $2 per agent per week cap (Fugu Ultra + Bedrock Claude fallback)
4. **Version-controlled** — old memory kept as previous version for rollback
5. **Owner-approve gate** — new consolidated memory presented to seller for approval before publish (Rung-2 autonomy)

**Why it matters**:
- Every long-lived agent hits noise decay after 20-30 sessions
- Anthropic already shipped this in production; validates the primitive
- Solves the "PRD-T4 DGM training loop drowns in stale traces" problem the Jul 3 morning session flagged
- Composes with sub-agent hierarchy (PRD-U3) — each sub-agent's memory consolidates independently

**OpenX application (PRD-U4)**:
- Weekly cron `services/autoDreamService.ts`
- Migration `043_auto_dream_runs.sql` — track dream runs + phases + before/after diffs + approval state
- Reuse Sakana PRD-S2 `agentImprovementService.ts` primitive (~30% shared code) shipping W2 of Jul (Jul 14-20)
- Cost cap: $2 per agent per week (Fugu Ultra $5/M input tokens; ~400K input tokens budget)
- Seller-approve flow: `POST /v3/agents/:id/dream/approve` with EIP-712 sig

---

## Pattern 5 — Multi-Rail + Real-Traffic Federation

**Sources**: AnySpend/x402 · OWS · AgentCash · mppscan · x402scan · claw-router · Superpowers plugin marketplaces (7 of 13, largest cluster)

**One-sentence definition**: Payment rails should be composable (any token in, any token out) and marketplaces should federate (list once, discoverable everywhere) with reputation based on real-traffic scoring (not seller-submitted claims).

**Canonical implementations**:
- **AnySpend/x402**: pay in any token → settle in seller's preferred token via automatic swap. EIP-2612 + EIP-3009 gasless. "<1 min to start."
- **OWS**: 11 chain families via CAIP-2, policy engine BEFORE any key touched, agent scoped API tokens (never plaintext keys)
- **AgentCash**: One balance, thousands of APIs. 990K paid calls proves the pattern works.
- **mppscan + x402scan**: 168K MPP txns + 20 614 x402 registry entries — living directories with liveness probes
- **402radar.io**: scored on **trust + uptime + latency + price from real traffic** — reputation is a service, not a form
- **claw-router**: usage-aware policy for capacity-limited resource routing — apply same logic to picking OpenX sellers from multiple eligible sellers
- **Superpowers plugin marketplace**: Anthropic marketplace + Superpowers marketplace + per-harness marketplaces — one plugin, listed on multiple registries

**Requirements for the pattern**:
1. **Cross-token payment**: buyer's token + seller's preferred token unified via AnySpend adapter
2. **Wallet abstraction**: OWS as the primitive (already integrated in n-payment v0.27 planning)
3. **Marketplace federation**: `POST /v3/marketplace/broadcast` cross-lists to 7 registries in one call
4. **Real-traffic reputation**: track liveness + latency + price + accuracy per agent, score on all four
5. **Provider routing**: when N sellers match a sub-task, pick via policy (round-robin + LRU + usage-aware + cost-aware) — inspired by claw-router

**Why it matters**:
- The x402 economy has hit a plateau where every new API onboards to only 1-2 registries — buyers can't discover most of the 20K+ listings without visiting 7 sites
- Cross-token payment removes the last UX friction for buyers holding non-USDC tokens
- Real-traffic reputation is the reputation moat of Q4 2026 — 402radar demonstrates it works
- Marketplace federation is a network-effect multiplier — every listing surfaces on 7 sites = 7x discovery for zero marginal cost

**OpenX application (PRD-U5 + PRD-U6)**:
- **PRD-U5** — Multi-rail payment compatibility layer via AnySpend adapter + OWS wallet primitive
- **PRD-U6** — Real-traffic reputation service + federation broadcaster
- Migration `044_anyspend_quotes.sql` + `045_federated_marketplace_pings.sql`
- Federation targets: **x402scan · mppscan · agentcash · agent-tools.cloud · satring · signal402 · 402radar** (7 registries)
- One `POST /v3/marketplace/broadcast` submits every seller once → OpenX handles per-registry API auth + retries + result tracking

---

## Pattern interactions

The 5 patterns compose as a coherent architecture:

```
[Buyer]
   |
   |  (1) Universal Machine Registration
   |      buyer's agent parses openx.so/auth.md, signs buyer up, gets bearer token
   |
   v
[OpenX runtime]
   |
   |  (2) Typed Context Engineering
   |      buyer intent → typed envelope { context, memory, skills, budget, receipt }
   |
   v
[Primary Agent (buyer's hired OpenX seller)]
   |
   |  (3) Skills Autoloader — matches primary agent's task-type triggers
   |      → decomposes into N sub-tasks
   |      → for each sub-task, calls Sub-Agent Hierarchy
   |
   v (fan-out)
[N Sub-Agents (specialized OpenX sellers)]  ← selected via (5) usage-aware routing
   |
   |  Each sub-agent has its own auto-loaded skills (Pattern 3 recursively)
   |  Each sub-agent's memory has been consolidated by Auto-Dream (Pattern 4)
   |
   v (fan-in)
[Primary Agent collects results]
   |
   |  (5) Multi-Rail Payment Compatibility Layer settles cross-token
   |      Primary earns orchestration fee + each Sub earns per-hire fee
   |
   v
[Buyer receives outcome]
   |
   |  Real-traffic reputation service records: liveness + latency + price + accuracy
   |  (6) All 7 external registries receive the reputation update via broadcast
```

Every step is:
- **Typed** — envelope validated at boundary
- **Auditable** — attestation hash for every hire
- **Reversible** — feature flag flip returns to pre-v2 behavior
- **Discoverable** — federated to 7 registries
- **Improved over time** — auto-dream consolidates weekly

The 5 patterns are the atomic primitives. The 6 sub-PRDs (U1-U6) are the concrete implementations. Details of the wire protocol in [04-openx-agent-protocol.md](./04-openx-agent-protocol.md).
