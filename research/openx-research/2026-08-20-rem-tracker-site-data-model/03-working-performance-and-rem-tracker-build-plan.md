# Working-performance retrospective and REM tracker build plan

**As-of:** 2026-08-20. This is a compact synthesis of the workspace's durable
operating record, rather than a claim that every historical chat transcript was
replayed. It covers 239 dated research sessions (2026-05-26 through
2026-08-20), `_brain/` operating state, bd-team nim traces/memory, HyperMove
task history, connected-repository status, and the durable `.nim` / Kiro
lessons available locally.

## 1. What has actually been accomplished

The workspace has built a coherent three-layer system, not a collection of
unrelated experiments:

1. **HyperMove** supplies agent connectivity, paid MCP, Dream Cycle memory,
   and validated skillification.
2. **n-payment** supplies cross-chain settlement, including XRPL/RLUSD and
   Stellar work.
3. **OpenX** supplies the marketplace and buyer/seller surface where a proven
   agent can become a supplier.

The research record is unusually sustained: XRPL has 64 dated sessions,
cross-product 56, OpenX 33, HyperMove 21, Flare 19, and n-payment 13. The
research cadence kept the portfolio grounded in specific integration paths
rather than generic agent-market commentary.

Execution evidence is similarly strong where a task boundary is explicit:

| Signal | Evidence | Reading |
|---|---|---|
| HyperMove delivery | 45/45 tracked tasks are `done`; 41.6 actual hours against 45.8 estimated | Small scoped tasks are estimated and closed well (91% of estimate). |
| Reliability work | Recent HyperMove commits close payment-proof, MCP-header, dependency, and install defects | Real production seams are being fixed, not only documented. |
| Research hygiene | Topic/session structure, numbered artifacts, locked sentences, and recent quality-gated Tech Pulse | Findings are usually traceable and explicitly distinguish no-result coverage from evidence. |
| Learning machinery | nim traces show 38 prior compacted runs; recent large runs reduced tool-output context by 70–99% | The operational system is increasingly able to retain lessons without repeatedly ingesting raw logs. |
| Full-history live learning probe | On 2026-08-20, 35 real work-log episodes were accepted and consumed by Dream Cycle, but both extraction clusters returned `upstream_error`, leaving 0 promoted memories/skills | Ingestion and payment/session plumbing work; the extraction service is the present blocker to proving a live supplier-promotion loop. |

## 2. What the work pattern says

### Strengths to preserve

- **Depth before code.** The XRPL/RLUSD and Dream Cycle work repeatedly traced
  a failure to a concrete protocol, dependency, or deployment condition before
  changing code. This is why late-stage findings such as the ESM/CJS dependency
  chain and proof-shape handling were actionable.
- **Composable product thinking.** The strongest work joins a live capability
  across products: HyperMove's Dream Cycle + nim verification + n-payment
  settlement can become OpenX supply quality, rather than creating a fourth
  separate agent pipeline.
- **Honest scope boundaries.** Recent REM research correctly identifies that
  Dream Cycle already implements episode consolidation and skillify. The
  OpenX contribution is presentation and an approval-gated supplier bridge,
  not a duplicate backend.
- **Fast, bounded delivery.** The 45-task HyperMove ledger shows a consistent
  bias toward small, independently verifiable slices. Keep this shape for the
  REM tracker.

### Constraints holding back leverage

1. **The portfolio has more proven surfaces than a single operating funnel.**
   Research and implementation are ahead of conversion: the historic cash-gate
   context explicitly identifies collection/paid adoption as the constraint.
   A tracker is valuable only if it turns validated agent behavior into a
   reviewable OpenX supply candidate and then a human-approved listing.
2. **Operating state is fragmented.** The source of truth is split across
   `research/`, `_brain/`, per-repo `.nim` files, Kiro lessons, task logs, and
   code. This makes remembering reliable work depend on manual synthesis.
   The REM tracker should consume these signals; it should not attempt to
   replace all of them in v1.
3. **Connected-product hygiene is uneven.** `n-payment`, `payment-skill`, and
   `agent-payment` currently have uncommitted changes; OpenX's last commit is
   2026-07-25 while HyperMove is current through 2026-08-19. These are not
   automatically defects, but they prevent a clean, confidently reproducible
   cross-product release boundary.
4. **Dream Cycle extraction is a live reliability dependency.** The
   full-history run on 2026-08-20 accepted all 35 episodes but produced zero
   promoted memory because both extraction clusters failed upstream. The
   tracker must show this state honestly and use recorded fixtures for its
   promoted-skill UI until the service is reliable.
5. **Two upstream Dream Cycle data gaps limit trustworthy UI.** There is no
   itemized episode read API, and confidence/importance can be flat `0.5` / `0.5`
   placeholders. A v1 dashboard must present an aggregate digest and disclose
   score quality rather than falsely imply a ranked, per-action timeline.
6. **Marketplace-wide discovery is intentionally unavailable.**
   `list_my_dream_agent_ids` is owner-scoped. A multi-agent supplier board
   therefore needs explicit agent registration/opt-in; it must never sidestep
   that privacy boundary.

## 3. Next-day unlocks, ranked

| Priority | Unlock | Why it is next | Done when |
|---|---|---|---|
| P0 | **Lock the v1 contract and failure state** | Prevent the tracker from becoming a new Dream Cycle backend or an unreliable analytics product. | A short acceptance contract limits v1 to registered agent IDs, aggregate wake data, raw score disclosure, explicit extraction failure, and no automatic publishing. |
| P1 | **Write the SupplierCandidate bridge spec** | This is the missing OpenX value: `promoted` skill → review queue → approved onboarding. | One schema, state transitions, approval owner, idempotency key, and failure/retry states are specified. |
| P2 | **Create one read-only vertical slice** | It proves the real user loop before UI breadth. | Given one registered `agent_id`, the page calls existing HyperMove MCP tools and renders Activity Digest, Learning Queue, and Skillify Board. |
| P3 | **Add an explicit opt-in registry decision** | It unlocks future multi-agent views without privacy regression. | Decide and document human-maintained v1 registry versus a signed public registry; do not build either implicitly. |
| P4 | **Separate upstream reliability tickets** | Avoid blocking the useful v1 but keep false precision out of the roadmap. | HyperMove gets three explicit backlog items: extraction-service `upstream_error`, `list_episodes` read API, and computed confidence/importance provenance. |
| P5 | **Establish a clean release boundary** | Stops a tracker integration from being tested against unknown local changes. | Each touched repository has its current work either committed with tests or explicitly parked and excluded from the tracker scope. |

## 4. REM tracker v1 build sequence

### Day 1: contract and source adapter

1. Define a `RegisteredAgent` list owned by the operator; it contains only
   agent IDs they are entitled to inspect.
2. Implement a read adapter for `dream.session`, `get_dream_stats`,
   `get_wake_context`, `get_dream_skills`, and optional
   `get_dream_skill_validation`.
3. Normalize those responses into the four entities already defined in
   [01-data-model-and-api-mapping.md](01-data-model-and-api-mapping.md):
   `AgentProfile`, `ActivityDigest`, `LearningQueue`, and `SkillifyBoard`.
4. Carry `score_provenance: 'computed' | 'placeholder-or-unknown'` through
   the adapter. Flat `0.5/0.5` must be labelled, never ranked as a signal.

### Day 2: one-agent dashboard and evidence gates

1. Build a three-panel read-only page: **Did** (aggregate digest), **Learn**
   (constraints + score disclosure), **Skillify** (proposal state and
   validation evidence).
2. Test empty agent, no runs, unavailable MCP response, flat-score response,
   pending validation, promoted, and rejected skill states.
3. Measure source freshness and show it in the UI; stale data is a state, not
   a silently cached success.

### Day 3: approval-gated OpenX bridge

1. Render a `SupplierCandidate` only for a promoted, hash-bound skill.
2. Require an operator review step before invoking OpenX onboarding. The
   action must be idempotent and record `candidate → submitted → listed` or
   `rejected` with the reason.
3. Keep the bridge disabled by configuration until a real OpenX destination
   and the missing `openx-builder-skill` dependency are resolved. No
   unattended external write.

## 5. Acceptance criteria and non-negotiables

- The tracker calls existing HyperMove MCP endpoints; it does not duplicate
  episode storage, consolidation, or skill generation.
- It works for one explicitly registered, authorized agent before adding
  cross-agent aggregation.
- Every “what happened” view is labelled aggregate until `list_episodes`
  exists.
- Every learning score shows provenance; placeholder scores cannot drive
  ordering, promotion, or marketplace claims.
- Promotion only means a validated SOP artifact; OpenX listing remains a
  distinct, human-approved external action.
- The slice is verified with recorded MCP fixtures plus one live read-only
  agent run, and its integration contract is tested against malformed/absent
  upstream data.

## 6. Working operating rhythm after the build

The tracker should become a decision instrument, not another dashboard to
maintain. Use it in a 15-minute daily loop:

1. Inspect registered agents with new Wake Context or promoted skills.
2. Select one candidate with evidence, not only a high score.
3. Decide: improve the upstream skill, reject it, or submit it for OpenX
   review.
4. Record the decision and its outcome back into the durable operating log.

That closes the current gap between a large amount of valid work and a small
number of externally reviewable supplier outcomes.

## Sources consulted

- Workspace operating state: `_brain/product-state.md`, `_brain/next-week-focus.md`,
  bd-team `.nim` traces/memory, and the 2026-05-26–2026-08-20 research tree.
- HyperMove: `tracking/task-log.json`, recent git history, `.nim` memory,
  and the Dream Cycle product retro.
- OpenX: current git state and its durable `.nim` integration/learning
  records.
- Connected payment repositories: current git status and recent histories.

## Locked sentence

*The next valuable OpenX REM tracker is not a new learning system: it is a
one-agent, read-only evidence surface over HyperMove Dream Cycle, followed by
an explicit human gate that turns only a promoted, hash-bound SOP into a
reviewable OpenX supplier candidate.*
