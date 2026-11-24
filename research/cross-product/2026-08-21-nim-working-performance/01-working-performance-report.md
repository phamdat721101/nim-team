# nim-skill working-performance report

## Scope and method

This review reads the current bd-team agent context (`AGENTS.md` and
`_brain/product-state.md`), its harness configuration and all local `.nim`
artifacts, then inventories and analyses every `.nim` artifact in each
connected, present repository identified by product state.

The product snapshot names 11 products. Nine are present; only three have a
`.nim` directory: bd-team, HyperMove, and OpenX. The other six present
repositories have no `.nim` artifact to inspect. The corpus reviewed contains
**38 files / 679,751 bytes**. It includes current traces and support records,
HyperMove lessons and memory, and OpenX's root-cause, caching, implementation,
and session reports. This is a retrospective evidence review, not a new
production test or an assertion that historical plans still match current
source.

| Workspace | `.nim` evidence | What it contributes |
|---|---:|---|
| bd-team | 5 files | current harness config, proposal, owner profile, support log, traces |
| HyperMove | 6 files | 12 structured lessons, verification cache, session notes, support log, trace telemetry |
| OpenX | 27 files | historical integration/credit-rail post-mortems, memory architecture, cache and enforcement designs |
| Other six connected present repos | 0 | no local nim evidence; do not infer performance |

## Measured performance signal

| Trace source | Records | Successful + verified | Error | Compacted output | Reduction |
|---|---:|---:|---:|---:|---:|
| bd-team | 55 | 51 | 4 | 720,116 → 201,366 chars | 72.0% |
| HyperMove | 202 | 181 | 21 | 308,591 → 104,628 chars | 66.1% |
| Combined | 257 | 232 | 25 | 1,028,707 → 305,994 chars | 70.3% |

The aggregate success/verified rate is **90.3%**. These values are useful
operational telemetry, but not an overall agent-quality score: successful
traces are not necessarily successful product outcomes, errors may be expected
external failures, and the trace sample is not randomly collected.

Two important data-quality findings:

- `healCount` is zero in both trace samples. This means no recorded self-heal,
  not that errors never needed diagnosis or that the recovery layer is proven
  ineffective.
- Recorded `tokensSavedEstimate` totals only 19 across both trace files, while
  the narrative documents contain much larger savings estimates. Treat the
  compact-output reduction above as measured; treat broader token claims as
  scenario estimates until each run records token input/output and cache hits.

## What is working well

### 1. Evidence beats plausible narrative

The strongest repeated behavior is refusing to call a proposed change,
deployment, payment path, or memory conclusion “done” without direct evidence.
Examples across the logs include rechecking a false-negative file search with
an independent method, proving a payment rail was server-side blocked before
using a wallet, and distinguishing an implemented source fix from a PRD that
merely proposed one. This is the most valuable behavior: it prevents confident
but fabricated completion reports.

**Keep:** baseline → direct source/live evidence → named verification command
→ explicit result.

### 2. Lessons are specific enough to change future actions

HyperMove has 12 lessons; three are critical and three high severity. They are
not generic reminders. They encode operational triggers and corrected actions:

- never infer file absence from one zero-result search;
- branch configuration checks by chain/backend instead of applying EVM
  credentials to XRPL;
- treat missing XRPL proof as a client-input state, never a reason to request
  a seed;
- trace an entire dependency cascade after an ESM/CJS failure;
- compile and test uncommitted WIP before trusting a feature claim;
- pin the project package-manager version when deployment uses a frozen lockfile.

This is a good memory format because it specifies symptom, root cause, and
the next action. It also aligns with the bd-team work-rule requirement to
search for repeated patterns beyond the first affected file.

### 3. Scope and safety constraints have practical effects

The support logs repeatedly document restrained decisions: no guessed payment
destination, no wallet seed handling, no automatic external write, no broad
migration deletion, and no production claim before deployment evidence. This
is not merely procedural overhead; it prevented irreversible or misleading
actions in payment and cross-product work.

### 4. Compaction is demonstrably effective

The two active trace stores show 70.3% fewer characters after compacting tool
output. For long test, build, and search logs, this preserves operator context
while retaining the key evidence. The bd-team Telegram extraction record is a
useful qualitative companion: it used targeted verification instead of loading
dozens of large chat exports into the main context.

## What limits working performance

### 1. Memory is fragmented and mostly narrative

The OpenX `.nim` archive has 27 prose artifacts, while HyperMove has a mix of
structured JSONL and long Markdown. Valuable facts are therefore repeated in
multiple places, discovery depends on filenames/headings, and old plans can be
mistaken for current state. The current bd-team harness points to a lessons
file that is not present, so this workspace is not capturing new structured
lessons despite having memory and trace stores enabled.

**Effect:** good local reasoning can occur, but cross-session retrieval is
costly and stale instructions remain easy to surface.

### 2. Definition of done is not consistently end-to-end

OpenX's historical credit UI review found components that built and passed
isolated tests but were absent from required pages; it estimated 85% of user
flows blocked. The underlying issue was a component-level completion gate
without an integration/journey gate. HyperMove logs show the complementary
failure: uncommitted changes can describe a new Dream capability while
TypeScript and end-to-end tests still fail.

**Effect:** “build passes” and “feature works for the user” are different
claims and must have different evidence.

### 3. Observability lacks a common outcome model

Current traces identify command status and compacted output, but they do not
reliably connect a run to feature, changed files, test suite, deployment,
lesson, cache hit, human decision, or customer outcome. That makes it
impossible to calculate defect recurrence, time-to-verification, prevention
effectiveness, or true token ROI across projects.

### 4. Liveness is already drifting

bd-team's workspace guard correctly reports that `_brain/product-state.md` is
stale on its declared refresh day. This did not block the work, but it is a
warning that a future agent may use an old connected-project map. Liveness
must be a routine operating signal, not a warning repeatedly carried forward.

## Root-cause model

```text
Narrative-heavy memory + component-only checks + disconnected telemetry
                             │
                             ▼
          Hard to find current constraints and prove full outcomes
                             │
                             ▼
      Re-analysis, stale assumptions, and “built ≠ integrated” escapes
                             │
                             ▼
Structured task evidence + integration gates + current workspace snapshot
```

The current harness already supplies most primitives. The missing layer is
their shared, machine-readable link.

## Recommended operating model

### Minimum viable task record

For every non-trivial task, append one local JSONL record (or generate it from
the harness) with:

```json
{
  "task_id": "2026-08-21-rem-dashboard",
  "workspace": "bd-team",
  "intent": "make latest Dream Cycle outcomes understandable",
  "sources_read": ["wake.ts", "pipeline.ts"],
  "files_changed": ["01-ui-ux-spec.md", "02-rem-tracker-visual-prototype.html"],
  "verification": [{"command": "python3 tools/build-research-data.py", "passed": true}],
  "lesson_ids_checked": ["lesson-..."],
  "outcome": "complete|partial|blocked",
  "evidence_refs": ["trace-id-or-report-path"],
  "measured": {"input_tokens": null, "output_tokens": null, "cache_hit": null}
}
```

This is not a new runtime dependency. It is a local, append-only join key for
the trace, lesson, workrule log, and handoff.

### Completion gates by risk

| Work type | Required evidence before “complete” |
|---|---|
| Research/report | source links, contradiction check, generated index if applicable |
| UI/multi-component feature | build/typecheck, integration map, one journey smoke test, visual review |
| Payment or external write | chain-specific configuration evidence, exact destination/approval, live or explicit simulated result |
| Dependency/build fix | failing baseline, dependency-tree/call-site sweep, targeted regression, full relevant gate |

### 30-day improvement plan

1. **Week 1 — repair memory capture.** Create the configured bd-team lessons
   store on first captured lesson; add a startup command that shows stale
   liveness, recent lessons, and unfinished handoffs.
2. **Week 2 — add task records.** Make `nim-skill run` wrapper or a lightweight
   script append the minimum record for multi-file work. Do not migrate old
   prose archives; index them gradually.
3. **Week 3 — add integration evidence.** For features spanning more than one
   component/page, require an expected integration map and an affected journey
   smoke test within the enforced command.
4. **Week 4 — measure, then tune.** Record real input/output tokens where the
   host exposes them, cache hit/miss, time to verify, and recurrence of a
   lesson trigger. Retire any proposed gate that has high cost and no detected
   defects.

## Success measures

Do not use a single “agent health” score. Track these separately:

| Measure | Why it matters | Initial target |
|---|---|---|
| Verified completion rate | distinguishes finished work from claims | keep ≥90%, with denominator clearly defined |
| Integration coverage | catches built-but-unused features | 100% of declared required surfaces |
| Lesson recurrence | tests whether memory changes behavior | no repeat of a high/critical trigger without explicit exception |
| Stale context age | protects project selection and assumptions | product snapshot refreshed on declared cadence |
| Measured compact reduction | validates context/log efficiency | maintain or improve current 66–72% range |
| Measured cache/token ROI | prevents optimistic planning numbers | report unknown until instrumentation exists |

## Final assessment

nim-skill is already valuable as a discipline system: it causes agents to
search prior lessons, establish honest baselines, respect scope, verify real
behavior, and preserve decisions. Its next maturity step is operational
coherence. Convert the best repeated practices into a concise structured task
record, make integration evidence part of completion, and measure savings
rather than extrapolating them. That will turn the existing archives into a
reliable learning loop instead of a collection of strong but disconnected
post-mortems.
