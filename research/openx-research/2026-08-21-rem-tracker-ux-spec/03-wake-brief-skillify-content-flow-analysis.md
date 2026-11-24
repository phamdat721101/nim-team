# Why the prototype became text-heavy—and the correct Wake, Brief, and Skillify flow

This note grounds the simplified REM Tracker in the Dream Cycle code it is meant to visualize. It answers three implementation questions: how to show an agent’s Wake Context, how to show its Morning Brief, and how a human checks or uses a skill after skillification.

> Sources: [`wake.ts`](/Users/phamdat/hypermove/hypermove-app/src/lib/mcp/dream/wake.ts), [`morning-brief.ts`](/Users/phamdat/hypermove/hypermove-app/src/lib/mcp/dream/morning-brief.ts), [`skillify-insights.ts`](/Users/phamdat/hypermove/hypermove-app/src/lib/mcp/dream/skillify-insights.ts), and [`tools.ts`](/Users/phamdat/hypermove/hypermove-app/src/lib/mcp/tools.ts).  
> Session: [README.md](README.md)

## TL;DR

1. The first prototype tried to expose the run, retained memory, reliability caveats, SOP lifecycle, OpenX handoff, and product tutorial at the same visual level. That is six different operator questions competing for one screen.
2. **Wake Context** is the correct “start work” view: one run digest, a bounded list of active constraints, promoted skills, and a prompt-ready snippet. It is read-only and does not itself make the agent use anything.
3. **Morning Brief** is the correct “what changed overnight?” view, but `get_morning_brief` currently rebuilds Markdown from the latest stats. It does not prove a Telegram/Slack webhook was dispatched or expose the originally dispatched brief.
4. **Skillify** must be a three-step human gate: inspect the hash-bound SOP → run the supplied local validation command → promote or reject. Only promoted skills return in Wake Context; promotion is not an OpenX listing.

## 1. Why the first design felt like too much text

The original three-column console was technically accurate but cognitively wrong for a human who wants a quick answer. It mixed six layers of information:

| Layer shown together | Real user question | Why it overloaded the page |
|---|---|---|
| Run counters and stage trace | “Did the last run finish?” | Useful only when the top-line result is unclear. |
| Constraints with two scores | “What should the agent remember?” | Scores need provenance and caveats, which add jargon. |
| Partial-extraction diagnostics | “Can I trust this?” | Critical but exceptional; it should interrupt only when relevant. |
| SOP cards and hashes | “Is there a reusable skill?” | A separate review job, not part of everyday reading. |
| OpenX candidate CTA | “Should I publish this?” | A later, external decision—not the next action for every run. |
| Product walkthrough | “How does REM work?” | Teaching mode competes with monitoring mode when always expanded. |

The problem was not that the source data has too much text. The UI had no progressive disclosure boundary: every raw fact, caveat, and future action appeared before the operator had received the one-sentence answer.

### Correct reading order

The default screen should answer, in under ten seconds:

1. **Status:** “Your agent learned a useful rule, but part of the run needs review.”
2. **Did it work?:** one aggregate result from the latest run.
3. **What did it learn?:** one most-useful active constraint, in plain language.
4. **What should I do?:** one human action, only when needed.

Everything else belongs behind a named button: `Why needs review`, `See all wake rules`, `Read morning brief`, or `Review skill`.

## 2. How to show Wake Context

### What the API actually returns

`get_wake_context(agent_id, max_constraints?)` returns one `WakeContextResponse`:

| Field | Meaning | Default human UI |
|---|---|---|
| `daily_digest` | Latest completed/partial run totals and a generated narrative | “Did it work?” card |
| `active_constraints` | Rules, error patterns, and preferences ordered by importance × confidence | One “Remember this” card; full list on demand |
| `new_skills` | Valid Markdown SOPs whose status is already `promoted` | “Ready skills” count/link, not a default list |
| `prompt_injection_snippet` | Markdown packet combining active constraints and promoted skills | Copy/apply-to-next-start action, hidden by default |
| `generated_at` | Read-model generation time | Small freshness label |

The names matter: despite the name `new_skills`, the source query selects **all promoted skills** for the agent, ordered by creation time. The UI must label this “Promoted skills available at wake-up,” not claim all of them were newly created in the latest run.

### Recommended Wake screen

```text
Agent starts work
        │
        ▼
┌──────────────────────────────────────────────┐
│ Wake-up brief                                 │
│ Last run: completed · kept 5 useful memories  │
│ Remember now: Verify payment details before…  │
│ [Use these rules in next agent start]         │
│ [See all 3 rules]  [See 1 promoted skill]     │
└──────────────────────────────────────────────┘
```

`Use these rules in next agent start` should initially **copy** `prompt_injection_snippet` and explain where it is used. It must not silently inject the prompt into a separate agent runtime: the current MCP contract only returns the snippet; it does not include an agent-start or prompt-write call.

Show a maximum of one active constraint in the default card. If its scores are the known flat `0.50 / 0.50` placeholder state, replace “most useful” with “A retained rule to review” and display `Score quality unknown` after the user opens details.

## 3. How to show the Morning Brief

### What happens after a Dream Cycle

At the end of `runPipeline`, Dream Cycle creates a Morning Brief payload:

1. **Executed:** pending-validation SOP proposals created in this run.
2. **Neutralized:** contradictory SOP rules pruned during consolidation.
3. **Proposed:** a supervisor budget request if spend exceeds 80% of the cycle budget.
4. It passes the rendered Markdown to `dispatchMorningBrief`, which optionally sends it to the configured Telegram/Slack webhook.

This is a notification/recap layer, not the authoritative Wake Context. Use it as a daily changelog.

### Important current-contract limitation

The `get_morning_brief` MCP tool does **not** retrieve the persisted `SovereignMorningBrief` returned by `dispatchMorningBrief`. It re-runs `formatMorningBriefMarkdown` from `getDreamStats`:

- it can say an SOP proposal exists when `stages_completed` contains `skillification`;
- it can show pruned candidates from `stage_summaries.pruning_summary`;
- it always provides an empty `proposed` list in its current handler;
- it cannot prove whether the webhook was configured, sent, or accepted.

Therefore the UI must call the result **“Current Morning Brief preview”**, not “Delivered Morning Brief.” A delivery badge such as “Sent to Telegram” would be fabricated until an endpoint exposes `dispatched`, `timestamp`, and the original brief ID.

### Recommended Morning Brief card

Keep it collapsed below the daily status, with only one line shown:

```text
Morning Brief · generated from latest run
1 SOP proposal created · 2 outdated memories removed · No supervisor request
[Read full brief]
```

The expanded view renders the Markdown under three plain-language sections: **Completed**, **Cleaned up**, and **Needs your decision**. It does not repeat raw run counters already shown in the Wake card.

## 4. How a human checks, promotes, and uses a skill after Skillify

### Actual lifecycle

```text
High-confidence memory
  (confidence ≥ 0.8 and importance ≥ 0.7)
          │
          ▼
Generated SOP: pending_validation
          │ get_dream_skill_validation(agent_id, skill_id)
          ▼
Human runs exact local command
nim-skill enforce 'npx vitest run'
          │
          ├── fail → reject or fix; no promotion
          ▼
resolve_dream_skill_proposal(agent_id, skill_id, artifact_hash,
  decision: 'promoted', validation_command: exact command)
          │
          ▼
Promoted SOP → appears in next Wake Context → optional OpenX review
```

The server never executes, installs, or writes generated SOP content into application source. Promotion is an explicit, hash-bound state update: a stale or edited artifact cannot be promoted with the old hash.

### UI actions, by actual state

| State | Primary label | Read/write behavior | Next visible result |
|---|---|---|---|
| No candidate | `No new skill to review` | Read-only | Explain that future runs may create one. |
| `pending_validation` | `Review skill` | Calls `get_dream_skill_validation`; show SOP and hash | `Copy validation command` |
| Local validation recorded as passing | `Promote skill` | Confirmation required; call `resolve_dream_skill_proposal` with exact hash and command | Status becomes `promoted` |
| Local validation failed | `Keep pending` or `Reject skill` | Do not allow promotion | Capture result/reason, then reject explicitly if chosen. |
| `promoted` | `Use at next agent start` | Copies/includes Wake snippet in a separate, explicit agent-start flow | Promoted skill appears in Wake package. |
| `rejected` | `View reason` | Read-only | Hidden from default daily briefing. |

### Two actions that must stay separate

- **Use in agent:** copies or explicitly attaches the Wake snippet to the next agent start. It is a runtime-context action.
- **List on OpenX:** creates a reviewable supplier candidate only after promotion, validation evidence, and a human approval. It is an external marketplace action.

Neither exists implicitly in the current Dream Cycle tool surface. The UI can prepare/copy the former; the latter requires the separately specified approval-gated bridge.

## 5. The revised information architecture

| Screen or disclosure | Source | Default? | Human action |
|---|---|---:|---|
| Daily status + three answers | `get_wake_context.daily_digest` plus diagnostics state | Yes | Read and decide whether review is needed |
| One remembered rule | `active_constraints[0]` only when score quality is trustworthy | Yes | Use in next start or open all rules |
| Why needs review | `get_dream_stats.stage_summaries` + diagnostics | No | Investigate incomplete extraction/queued episodes |
| Morning Brief preview | `get_morning_brief` | No | Read daily change recap |
| Skill review queue | `get_dream_skills` | No, except when a pending skill exists | Inspect → validate locally → promote/reject |
| Ready skills at wake-up | `get_wake_context.new_skills` | Count only | Copy/apply Wake snippet |
| OpenX candidate | Tracker-side bridge only | Never default | Explicit review-gated external action |

## 6. Implementation sequence

1. Build a small adapter that calls Wake Context first and renders the three-answer briefing.
2. Add a collapsible reliability detail fed from `get_dream_stats` and `get_dream_episode_diagnostics`.
3. Add a collapsible Morning Brief preview with the delivery limitation stated in copy.
4. Add a separate Skill Review page only when `get_dream_skills` returns a pending proposal.
5. Record local validation evidence outside the generated SOP; only then enable the promoted-state request.
6. Add an agent-start integration only when a concrete runtime API exists. Until then, make “Use in next start” a copy action.

## 7. Investigation resolution: why charts and descriptions were absent

### Testable root cause

The prototype flattened three independent MCP read models into short prose
cards without a field-to-visual contract. The sources have different scopes:
Wake Context contains one aggregate digest plus constraints and already
promoted skills; Morning Brief is reconstructed from current stats; Skillify
is a separate hash-bound review queue. Without an explicit mapping, the
prototype substituted generic sentences for the fields that make each surface
useful, and had no safe basis for choosing a chart.

Code review confirms the hypothesis:

- `StageSummaries` supplies a current-run funnel: `episodes_in`,
  `clusters_total`, `candidates_extracted`, and retained-memory outcomes.
- `getWakeContext` supplies constraint type/content/scores and the prompt
  packet. Its `new_skills` query selects every **promoted** skill, despite the
  field name.
- `get_morning_brief` rebuilds Markdown and currently sends `proposed: []`;
  it cannot prove an earlier Telegram or Slack delivery.
- `GeneratedSkill` includes the missing human description, SOP artifact,
  hash, status, and creation time. The validation bundle supplies the exact
  local command; it never executes it for the human.

### Resolved UI contract

1. Lead with four labelled counts and a **latest-cycle** funnel plus stage
   rail. It answers “what happened?” without pretending to be a historical
   performance graph.
2. Make Wake Context a described start-of-work card: one lesson in plain
   language, its type/scores, expandable additional lessons, and an explicit
   prompt-packet action.
3. Make Morning Brief a described change recap with `Completed`, `Cleaned
   up`, and `Your decision`, always labelled current preview / delivery
   unknown.
4. Make Skillify a described review item: what the SOP does, source/status,
   hash, exact validation command, and clear promotion boundary.
5. Move raw packet text, error detail, full SOP content, and score caveats
   behind buttons. This preserves evidence without asking the human to read
   it before the decision.

The data-model PRD and UI/UX PRD now carry this same contract, and the
standalone prototype exercises each disclosure without performing a live MCP
or OpenX write.

## Locked sentence

*The daily REM view should be a short Wake-up decision brief, while Morning Brief, diagnostics, and Skillify each live behind deliberate actions because Dream Cycle supplies them as separate read, notification, and human-gated workflows—not one generic wall of agent telemetry.*
