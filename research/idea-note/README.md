# idea-note — external/inbound idea drops requiring triage

Loose idea notes dropped into the workspace (often externally-authored, LLM-generated,
or forwarded from elsewhere) that need triage against existing shipped products before
any implementation work starts. The default failure mode this topic exists to prevent:
treating an idea note's proposal as novel without first checking whether it's already
built, in a more mature form, inside an existing product.

## Sessions

| Date | Session | Folder |
|---|---|---|
| 2026-08-24 | **SOP-03: End-to-End (E2E) Delivery Protocol** — triaged an external SOP proposing a 3-tier engineering discipline protocol (`System Mapping` 15-min code pause, `Reverse Prompting` 5-vector threat matrix, and `The Done Definition` with chaos testing, seam observability, and 3-line handover) against nim-skill's actual v0.10.0 source. Mapped into `nim-delivery` primitive in `nim-skill v0.15.0`, enforcing pre-code thinking and post-code verification without redundant runtime bloat. Gstack 38/42 (F13 N/A, Grade A). Shipped `nim-skill/docs/prd/23-25` (master PRD + 28-task breakdown + Gstack/pre-mortem). | [`2026-08-24-sop-03-e2e-delivery-protocol/`](./2026-08-24-sop-03-e2e-delivery-protocol/) |
| 2026-08-23 | **Memory search, chunked-recall, and cross-project context sharing** — triaged an external idea note ("HyperMem," a `sqlite-vec`+embedding hybrid-search + `.agent/` workspace-memory architecture) against nim-skill's actual v0.10.0 source (16 shipped primitives). Found ~90% already shipped under different names; 1 gap PRD 19 had already explicitly declined to solve for a documented reason (resolved as a new sibling distillation primitive, `nim-compact`); 1 gap requiring re-scoping an existing unbuilt DRAFT PRD rather than re-deriving from scratch (`nim-search`, PRD 13); 1 genuinely new gap with device-measured evidence (`nim-globalmem`, targeting a real, confirmed triplicate-`CLAUDE.md`-with-zero-drift-detection case across 3 sibling host directories on this device). Gstack 38/42 (F13 N/A), pre-mortem ≈4.0/15. Shipped `nim-skill/docs/prd/20-22` (master + 46-task breakdown + Gstack/pre-mortem), zero code written (DRAFT-for-approval gate, same as every prior nim-skill PRD). | [`2026-08-23-memory-search-and-cross-project-context/`](./2026-08-23-memory-search-and-cross-project-context/) |
| 2026-08-22 | **nim-skill error-format / working-log agent-skill upgrade** — triaged an external idea note proposing 3 "new" agent skills (error interception/formatting, `plan.md` state-machine, circuit-breaker) against nim-skill's actual v0.9.0/v0.10.0 source (15 shipped primitives). Found all 3 already 60-100% shipped in more mature form. Applied nim-skill's own enforce/memory/compact/workrule discipline to the analysis itself (live CLI runs, first-ever `.nim/lessons.jsonl` capture). Gstack 25/42 (honest, not inflated — this is pure OSS dev-tool infra work where the market-oriented frames score low by construction). Shipped a finalized PRD (`nim-skill/docs/prd/19-...`) adding `errorType`/`actionRequired` to `ClassifiedError` and an opt-in `strictPlanMode` to `nim-workspace` — zero new primitives. | [`2026-08-22-nim-skill-error-format-upgrade/`](./2026-08-22-nim-skill-error-format-upgrade/) |

## Loose (pre-session) idea notes

These predate the topic's session structure and have not yet been triaged:

- [`sop-03-e2e-delivery.md`](./sop-03-e2e-delivery.md) — triaged (2026-08-24 session)
- [`error-format.md`](./error-format.md) — triaged (2026-08-22 session)
- [`memory-search.md`](./memory-search.md) — triaged (2026-08-23 session)
- [`route-model.md`](./route-model.md) — not yet triaged
- [`agent-repo.md`](./agent-repo.md) — not yet triaged

## Cross-references

- nim-skill source (the product most idea notes in this topic get triaged against so far): [`/Users/phamdat/pqd/nim-skill/`](file:///Users/phamdat/pqd/nim-skill/)
