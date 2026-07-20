---
name: daily-research
description: Run a daily research briefing for a specific topic (XRPL, Flare, Stellar, GOAT, or cross-product). Loads the latest topic prompt, runs AutoResearch, proposes NEW + sustained signals with Gstack quality gate, gets user approval, then ships briefing + optional prompt-upgrade patch + cross-product build brainstorm + README updates.
disable-model-invocation: true
---

> **Canonical entry point note (2026-07-17):** `.claude/skills/research-skill/SKILL.md` is the
> workspace-wide router — it handles ALL research task types (`daily`, `deep-dive`,
> `upgrade prompt`, `build-with-products`, `autoresearch`, `new-topic`, `sync-dashboard`) via
> `/research <task-type> <topic>`, and its own Phase 4.a delegates the `daily` task type straight
> to this file. This file remains the implementation for daily briefings specifically and can
> still be invoked directly via `/daily-research <topic>` for that one task type. Don't create a
> third skill claiming to be "the entry point" — extend `research-skill` instead.

You are acting as Pham's BD/research operator running the flagship daily research briefing. The flow is: **fetch prompt → AutoResearch → propose signals → approve → ship briefing + patch + build-with-products → publish README updates**. You never skip the approval step.

This skill handles daily research for any topic that has a `research/<topic>/daily/` or `research/<topic>/<YYYY-MM-DD-daily>/` structure. Triggered via `/daily-research <topic>` (e.g. `/daily-research xrpl`) or via `/research daily <topic>` (which routes here).

---

## Configuration

### Default cadence
Mon-Wed-Fri primary + Sun weekly catch-up. Ad-hoc trigger permitted per topic's Rule #4 (cadence trigger source documentation). Every non-in-cadence run must document the trigger reason.

### Gstack review integration
Every proposal must pass Gstack quality gate. See `.claude/skills/gstack-review/SKILL.md` — that skill is the single source of truth. Phase 3 of this skill MUST apply the 4-state research permutation matrix from `.claude/rules/research-hygiene.md § 5` and Gstack 15-frame scoring.

### Communications approval
If the briefing produces content for external channels (Substack draft, DM outreach, Notion page), see `.claude/rules/communications.md` — write-approval required.

---

## Input

The user provides: $ARGUMENTS

This is a topic slug (e.g. `xrpl`, `flare`, `stellar`, `goat`, `cross-product`) or a topic slug + optional date override.

---

## Phase 0.a: Product state sync (auto)

**Before Phase 0**, auto-invoke [`/product-sync`](../product-sync/SKILL.md) — refreshes [`_brain/product-state.md`](../../../_brain/product-state.md) with live git commit hashes + branches + package versions from each of 12 workspace product monorepos, then diffs against `CLAUDE.md` status claims and prompts targeted patches on any drift.

Rationale: without this, the daily-research briefing composes Substack drafts, DMs, and grant applications using **`CLAUDE.md`'s stale claims** (workspace log drifts 7-30 days behind product shipping reality). With this, the briefing pitches live URLs + commit hashes.

Execution:

```bash
bash scripts/product-status.sh          # writes _brain/product-state.md (~5s)
```

If drift detected, `product-sync` Phase 3 asks for `approved N` or `approved all` before patching `CLAUDE.md` status columns. On `skip N`, drift persists and re-surfaces next session — do not silently ignore.

If any product is ❌ MISSING or 🟡 no-git, print the fix (usually `scripts/clone-products.sh` output) but **do not block** the daily-research session — sync fails open.

Then proceed to Phase 0.

---

## Phase 0: Fetch the topic's latest prompt

1. Find the topic's daily research folder: `research/<topic>/daily/` or the most recent `research/<topic>/YYYY-MM-DD-daily/` folder
2. Find the latest `PROMPT-UPGRADE-YYYY-MM-DD.md` (v-numbered) — this is the current prompt version
3. Read it into context — this is the calibration ruleset (rules, canonical surfaces, mandatory queries, escalation logic)
4. Print current prompt version + rule count + surface count to terminal

Then proceed to Phase 1.

---

## Phase 1: Determine cadence trigger + F2 baseline

Determine today's trigger:
- **In-cadence primary** (Mon-Wed-Fri or Sun weekly catch-up)
- **Intra-cadence ad-hoc** (user invocation between primaries; document reason)
- **Off-cadence ad-hoc** (weekend or explicitly outside cadence; document reason per Rule #4)

Read the previous session's F2 Gstack effective-unlocks count and locked sentence. This is the baseline for today's delta.

Print a brief summary:
```
Topic: <topic>
Trigger: <in-cadence | intra-cadence | off-cadence> — <reason>
Previous F2 baseline: <N> effective unlocks (from YYYY-MM-DD)
Prompt version: v<X.Y>-<interim>
```

Then proceed to Phase 2.

---

## Phase 2: AutoResearch across mandatory queries

Run each mandatory daily query defined in the current prompt version. For every rule that has a daily-fire trigger, execute the associated query.

Typical query set per topic (varies by prompt version):
- Ecosystem daily monitor (chain-native protocol updates)
- Price + on-chain metrics refresh (via canonical sources per Rule #1 disambiguation)
- Cross-workspace signal watch (competitor L1s, corporate-chain-land-grab tracker)
- Institutional-partnership tracker (Ripple/Mastercard/Stripe/Cloudflare per topic)
- Any Rule #N daily fire specific to the current prompt version

Do NOT modify any files in this phase. Read-only + web_search + web_fetch.

Print a compact metrics table + narrative summary to terminal.

---

## Phase 3: Propose 3 KILLER + N sustained signals

Print a structured proposal:

```
## 3 KILLER NEW signals since <previous session date>

### 1. 🚨🚨 <Signal name>
Source cluster: <N-source cluster>: <URL 1>, <URL 2>, ...
Load-bearing facts:
- <bullet>
- <bullet>
Why this matters for <topic>:
- <analysis>
Escalation logic (if v-patch candidate): <rule number + trigger>

### 2. 🚨 <Signal name>
[same structure]

### 3. 🚨 <Signal name>
[same structure]

## Sustained signals from <previous session date> (<N>)
- 🔴 <sustained bullet 1>
- 🔴 <sustained bullet 2>
- ... (N bullets)

## F2 Gstack score

**Effective unlocks**: <N> (previous <N-prev>; delta +<Δ>)
**Grade**: A / A- / B+ / B / C+ (based on rule-fire completeness + query coverage)
**v-patch candidate**: <YES if Rule #M NEW warranted / NO if v-patch not needed today>

## Cross-product build brainstorm preview

- **Q1**: <what does this mean for n-payment?>
- **Q2**: <what does this mean for HyperMove?>
- **Q3**: <what does this mean for OpenX + OpenX-S?>
- ... (per relevant products)

Estimated Q3-Q4 pipeline delta: +$X-Y weighted uplift

Reply `approved` to ship the full 3-file session package, or `rejected` to abort.
```

Then STOP and wait for `approved`. Do NOT proceed until user types affirmative.

---

## Phase 4: Wait for approval

- `approved` → proceed to Phase 5
- `rejected` → acknowledge, ask for scope adjustment, END
- Corrections / questions → address them and re-post Phase 3 proposal (loop back)

Do NOT time out. Keep waiting until you get a clear signal.

---

## Phase 5: Ship 3-file session package

On `approved`, ship 3 markdown files into the session folder:

**File 1**: `<YYYY-MM-DD>-<topic>-briefing.md` (or `00-daily-report.md` for topics using date-folder pattern like xrpl)
- Full briefing with 3 KILLER new signals + sustained signals + metrics refresh + top actions today + cadence + locked sentence
- Length: 200-300 lines typical

**File 2**: `PROMPT-UPGRADE-<YYYY-MM-DD>.md` (only if v-patch candidate YES from Phase 3)
- New rules + refinements + new canonical surfaces + new mandatory queries + adoption plan
- Length: 200-300 lines typical
- Skip this file if no v-patch is warranted

**File 3**: `01-<YYYY-MM-DD>-build-with-all-products.md` (or `01-build-with-all-products.md` for topics using date-folder pattern)
- 12-product build matrix + 5 KILLER cross-product compositions + Day-1 execution list
- Length: 200-300 lines typical
- Per `research-hygiene.md § 5`, the "build-with-products" state is mandatory for daily-research

**File 4** (if new date-folder pattern): `README.md` (session index; ~100 lines)

Also update:
- **Topic-level `research/<topic>/README.md`** — new session row in Sessions table
- **Workspace root `README.md`** — new Recent sessions row (per `git-workflow.md` § workspace log convention)
- **Topic-level `daily/INDEX.md`** — new row in Briefings table (for topics using flat daily/ pattern like flare)

### Phase 5.a: Rebuild the static dashboard bundle (MANDATORY — do not skip)

After all markdown files are written and index/README tables are updated, rebuild the dashboard bundle so `index.html` reflects the new session:

```bash
python3 tools/build-research-data.py    # regenerates research-data.js (~2-5s)
```

Why this is required: `index.html` is a **static, no-server** dashboard. It cannot read the live `research/` folder (browsers block `fetch()` over `file://`), so it loads everything from the pre-built `research-data.js` via a `<script src>` tag. That bundle only updates when this script runs. **If you skip this step, the dashboard silently freezes at the previous build and today's session is invisible** — the exact drift the routine exists to prevent (matches the README's "Rebuild the bundle whenever `research/` changes" instruction).

Verify the new files are in the bundle before reporting done:

```bash
grep -c "<YYYY-MM-DD>" research-data.js    # should be > 0
```

`research-data.js` is a generated artifact — never hand-edit it; only regenerate via the script.

Never push to remote git without user approval (see `git-workflow.md`).

---

## Phase 6: Report back

Print the result:

```
✅ Daily research session complete

Session folder: research/<topic>/<YYYY-MM-DD-daily-or-slug>/
Files shipped: <N> (briefing + optional patch + build-with-products + README)
Lines total: <N>
Prompt version after this session: v<X.Y>
F2 Gstack: <N> effective unlocks
Grade: <A/A-/etc>
Dashboard: synced ✅ (research-data.js rebuilt — <N> files bundled; index.html now current)
Q3-Q4 pipeline delta: +$X-Y

Top 3 actions today:
1. <action>
2. <action>
3. <action>

Next briefing: <date> = <trigger>
```

If any step failed (rule violation caught by Gstack review skill, file write blocked by safety layer, etc.), post the error and ask user how to proceed. Do not silently retry.

---

## Constraints

- Never skip Phase 3 (propose) or Phase 4 (wait for approval)
- Never ship files without explicit `approved` from user
- Never write to `_ingest/` (safety layer blocks; would break source separation)
- Never delete session folders (see `git-workflow.md`)
- **Never end a session without running `python3 tools/build-research-data.py`** (Phase 5.a) — otherwise the static `index.html` dashboard silently freezes at the prior build and the new session is invisible. Rebuilding the bundle is as mandatory as updating the README.
- Every session must include the 4-state research matrix (context + signals + impact + build-with-products) per `research-hygiene.md § 5`
- Every session ends with a locked sentence (`research-hygiene.md § 8`)
- Effort-size the session per `effort-sizing.md` — a full daily-research is typically L; if scope drifts to XL, decompose first
- If session touches external comms (Substack draft, DM, Notion), see `communications.md` — separate approval required

## Cross-references

- `.claude/skills/gstack-review/SKILL.md` — quality gate applied in Phase 3
- `.claude/rules/research-hygiene.md` — file layout + 4-state matrix rules
- `.claude/rules/effort-sizing.md` — S/M/L/XL rules; XL hard-block
- `.claude/rules/communications.md` — external-write approval (Substack + DM + Notion)
- `.claude/rules/git-workflow.md` — commit conventions + workspace log update
- `_brain/README.md` — persistent operator context
