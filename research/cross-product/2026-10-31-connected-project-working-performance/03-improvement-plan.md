# Improvement proposals and acceptance criteria

All proposals below are advisory. Effort ranges are planning estimates, not measured delivery commitments. Explicit owner approval is required before turning a proposal into a cross-project procedure or rule. No project configuration, hook or operating rule was changed by this audit.

## Priorities

| Priority | Change | Suggested accountable role | Estimated effort | Acceptance evidence |
|---|---|---|---|---|
| P0 | Link task intent → action → verification → outcome with taskId/sessionId/traceId and artifact digest | Harness owner + project maintainers | 1–2 days for one pilot | Every accepted pilot deliverable has a reproducible verification reference and an outcome observation; negative/blocked results remain explicit |
| P0 | Check applicable lessons immediately before a risky action and record applicable/rejected/uncertain plus avoided/repeated/unknown afterward | Host-adapter owner | 1–2 days for one host | For the next 20 eligible shell/deployment actions, all have applicability decisions; measure recurrence instead of assuming prevention |
| P0 | Validate release dependency closure and target artifact identity | Deployment maintainer | 0.5–1 day per pilot | Target typecheck/build passes using the transferred bundle; binary digest matches acceptance run; failed post-deploy probe preserves rollback evidence |
| P1 | Capture provider-native usage and keep prefix stability as a separate property | Model integration owner | 0.5–1 day per provider | Actual usage payload records uncached/cached/write input and prices with date; unknown remains null; report cost per accepted task |
| P1 | Add a minimal current outcome trace to uninstrumented high-activity workspaces | Project maintainers | 0.5 day per pilot | Liventy next 10 completed tasks link acceptance evidence; missing records remain visible rather than scored as failures |
| P1 | Validate legacy JSONL on append and report malformed rows at read | Memory owner | 0.5–1 day | New malformed entries rejected; existing lines 247/278 preserved as historical exceptions until an owner-approved repair |
| P1 | Align overview file candidates with symbol hydration through a typed adapter | nim-skill maintainer | 0.5–1 day | File candidate resolves through IMPLEMENTS to a valid symbol or returns a documented file-read fallback; no repeated blind hydrate retries |
| P2 | Bound index scope, retrieved packets and diagnostic output | Search/host owner | 0.5 day | Compare retrieval relevance and wall time on the same 10 intents; retain hashes instead of dumping caches |
| P2 | Establish a weekly outcome review using comparable task cohorts | Owner | 30 minutes/week after pilot | Publish rates with denominators, exclusions and evidence links; separate command success, shipped acceptance and business effect |

## Proposed operating flow

1. Declare a concrete task outcome and the minimum acceptance evidence. Retrieve only relevant records with a bounded query, then hydrate exact citations.
2. Check the proposed action's shell/runtime/workspace shape against lessons. Record whether a hit applies; do not inject unrelated procedures as instructions.
3. Use an explicit host adapter. Classify failures before recovery: retry bounded transient read failures, fix missing artifacts/dependencies before re-running, escalate permission/auth or destructive operations through the host's actual approval mechanism.
4. Keep immutable rules and pinned context as the stable prefix; append task evidence after it. Record real provider usage when available. Verification caches for code/build outputs must bind artifact and relevant dependency/configuration identity; time-sensitive external checks need fresh evidence.
5. Verify the acceptance condition and relevant target/runtime behavior. Record skipped tests separately from executed passes. A transport timeout, quota hit or incomplete scan cannot count as complete coverage.
6. Append actual interventions and outcome evidence. Propose reusable learning only after distinguishing an observed fact from an inference or procedure.

This flow is a candidate for owner review, not an activated rule.

## Fourteen-day pilot

**Days 1–2:** Owner selects one engineering project and one research workflow. Define a small comparable task cohort and an acceptance rubric. Preserve the initial baseline and avoid a fleet-wide rollout before the pilot.

**Days 3–5:** Instrument IDs, verification references, target artifact identity and lesson applicability. Add provider usage only where the adapter can observe it. Track instrumentation overhead separately.

**Days 6–10:** Collect accepted, blocked, failed and abandoned task outcomes. Audit two random acceptance records and every repeated-error episode. Review whether retrieved lessons were actionable or merely similar.

**Days 11–14:** Compare matched tasks on median time to accepted outcome, first-attempt acceptance and cost per accepted task. Expand only if evidence improves outcomes enough to justify overhead. Owner decides which provisional learning becomes approved procedure.

## Measures and formulas

| Measure | Definition | Initial state / proposed target |
|---|---|---|
| Acceptance evidence coverage | Accepted tasks with verification + outcome references / all accepted tasks | Baseline unknown; pilot target 100% |
| First-attempt acceptance | Tasks accepted without a failed execution/rework / completed comparable tasks | Unknown; measure before setting improvement target |
| Repeat-error rate | Applicable known failure recurs / actions with applicable prior lessons | Unknown; instrument the next 20 eligible actions |
| Lesson applicability precision | Retrieved hits judged applicable / retrieved hits reviewed | Unknown; retain rejected/uncertain hits to avoid survivorship bias |
| Deployment completeness | Successful target acceptance runs / attempted releases | Unknown; begin with one release workflow |
| Cost per accepted task | Observed provider/tool spend / accepted comparable tasks | Unknown until usage and task IDs are captured |
| Output reduction | 1 − total compacted characters / total original characters | Historical measured subset: 70.0%; preserve failure context rather than maximizing reduction |
| Time to accepted outcome | Acceptance timestamp − task start timestamp | Unknown; do not substitute summed command durations |
| Unobserved outcomes | Tasks without a final evidence-backed state / started tasks | Unknown; report explicitly |

The [compiled specification evidence](./evidence/as-scp-verification.json) verifies three existing integration symbols. It does not imply that the new cross-project instrumentation is deployed.
