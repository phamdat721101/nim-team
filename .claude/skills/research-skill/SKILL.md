---
name: research-skill
description: Complete research lifecycle for bd-team — deep-dives, AutoResearch, prompt management, daily research orchestration, cross-product build analysis, and dashboard sync. The single unified entry point for any research task in bd-team.
disable-model-invocation: true
---

> **Canonical entry point.** This is the front door for every research task in bd-team.
> `.claude/skills/daily-research/SKILL.md` remains the implementation this skill's Phase 4.a
> delegates to for the `daily` task type specifically (and can still be called directly via
> `/daily-research <topic>` as a shortcut). If you need new research-task functionality, add a
> task type here rather than creating a fourth research skill.

You are acting as Pham's BD/research operator running the unified research-skill. This skill handles the **entire research lifecycle** — from initial trigger to final dashboard sync — by composing existing sub-skills (daily-research, gstack-review, product-sync) and the full research methodology codified from dozens of sessions across XRPL, Flare, Stellar, GOAT, and cross-product.

**Trigger via:** `/research <task-type> <topic>`

Examples:
- `/research daily xrpl` — daily briefing
- `/research deep-dive flare` — ecosystem deep-dive
- `/research upgrade stellar prompt` — prompt patch
- `/research build-with-products cross-product` — cross-product matrix
- `/research new-topic initia` — scaffold new topic
- `/research sync-dashboard` — rebuild bundle only

---

## Configuration

### Task types this skill handles

| Task Type | Description | Sub-skills invoked |
|---|---|---|
| `daily <topic>` | Daily research briefing | `daily-research`, `product-sync`, `gstack-review` |
| `deep-dive <topic>` | Full ecosystem deep-dive (anchor) | `gstack-review`, `product-sync` |
| `upgrade <topic> prompt` | Prompt patch/upgrade only | `gstack-review` |
| `build-with-products <topic>` | Cross-product build matrix | `product-sync`, `gstack-review` |
| `autoresearch <topic>` | Web fetch sweep only | none |
| `new-topic <name>` | Scaffold a new research topic | none |
| `sync-dashboard` | Rebuild research-data.js only | none |

### Cross-references

- `.claude/skills/daily-research/SKILL.md` — delegated to for `daily` task
- `.claude/skills/gstack-review/SKILL.md` — quality gate for all output
- `.claude/skills/product-sync/SKILL.md` — auto-invoked for product state
- `.claude/rules/research-hygiene.md` — file layout + 4-state matrix + ship gate
- `.claude/rules/effort-sizing.md` — S/M/L/XL effort classification
- `.claude/rules/communications.md` — external-write approval (Substack + DM)
- `.claude/rules/git-workflow.md` — commit conventions + workspace log
- `_brain/README.md` — persistent operator context

---

## Phase 0: Pre-flight check

### 0.a Product state sync
If the task involves build-with-products analysis, auto-invoke:
```bash
bash scripts/product-status.sh
```
Read `_brain/product-state.md` for live commit hashes + branches + versions.

### 0.b Topic presence
Verify `research/<topic>/` exists. If not, offer to scaffold with `/research new-topic <topic>`.

### 0.c Load latest prompt (if exists)
Find the latest prompt version:
- Check `research/<topic>/daily/` or most recent `YYYY-MM-DD-daily/` folder
- Find the latest `PROMPT-UPGRADE-YYYY-MM-DD.md` (v-numbered)
- Read its rules + surfaces + calibration into context
- If no prompt exists, Phase 4 will create one (for deep-dive tasks)

---

## Phase 1: AutoResearch — Web Fetch + Surface Discovery

This applies for ALL task types.

### 1.a Define surface list
- **Topic news**: `crypto.news/tag/<topic>/`, `cointelegraph.com/tags/<topic>`
- **Official sources**: `<network>.org/`, `<network>.org/blog`, `dev.<network>.org`
- **Key social profiles**: per topic prompt conventions
- **Aggregators**: CoinMarketCap, CoinGecko, Coindar
- **Grants**: `<network>grants.org`, ecosystem fund pages
- **Prior URLs**: deferred catalysts from previous session

### 1.b Web fetch protocol
Execute targeted fetch calls:
1. News feed — latest headlines
2. Specific articles — 2-3 most recent
3. Official network news page
4. Deferred-catalyst URLs from prior session
5. Metrics — price, TVL, market cap, volume

### 1.c Source evaluation (Gstack gate)
Classify each finding:
- **NEW** — genuinely new, multi-sourced, verifiable
- **SUSTAINED** — previously reported, unchanged
- **REVERSAL** — prior state changed (HIGH priority)
- **STALE/DROP** — verification window expired

Label with: source URL, publication datetime, verification status.

---

## Phase 2: Signal Categorization + F2 Scoring

### 2.a Frame as effective unlocks
Group layers:
- **Protocol** — upgrades, amendments, governance
- **Distribution** — listings, partnerships, CEX incentives
- **Institutional** — standards bodies, pilots, regulatory
- **Developer** — tooling, grants, SDK updates
- **Market** — price, volume, whale activity, ETF flows

### 2.b F2 score
- F2 = effective unlocks count + 5/5 binary
- NEW/SHARPENED = +1 (if truly additive)
- REVERSAL = recalc
- Grade: A (>=+3) / A- (+1-2) / B+ (sustained) / B (flat) / C (conflict) / D (fabrication)

### 2.c Deferred catalysts
Any finding needing more time → mark as deferred with anticipated resolution date. Types: governance votes, countdown timers, partnership follow-through, 7-day rotation windows.

---

## Phase 3: nim-skill Research Discipline

5-layer discipline adapted for research:

### Layer 1 — Guard / See
Did the sweep surface genuinely new signals? Is each independently verifiable from >=2 sources? **Never fabricate a result.**

### Layer 2 — Do / Policy
Does each finding follow calibration rules? Are cross-workspace signals clearly labeled as non-native? Is framing correct (adoption-incentive vs new demand, migration vs growth)?

### Layer 3 — Verify-before-ship
Every claim must have: source URL + datetime + metric cross-checked against canonical tracker (holder.io, CoinMarketCap, flaremetrics). For deferred catalysts: confirm mechanism still holds.

### Layer 4 — Remember
Update deferred-catalyst watchlist with aging count. Track how many anticipation dates each has missed. Log to `_nim-memory/nim-skill-effectiveness.md` (gitignored).

### Layer 5 — Recover
If prior read contradicted (e.g. fixCleanup 40%→80%), report as honest reversal. Source-label both old and new values. Apply 
no manufactured concern" discipline to aging catalysts.

---

## Phase 4: Output Generation (per task type)

### 4.a Daily Research Briefing — `/research daily <topic>`
Delegate to `.claude/skills/daily-research/SKILL.md` which handles: pre-flight, AutoResearch, propose signals → user approve, ship files, dashboard sync.

### 4.b Deep-Dive Session — `/research deep-dive <topic>`
The anchor session pattern. Output (7 files minimum):

```
research/<topic>/YYYY-MM-DD-<topic>-deep-dive/
├── README.md                    — session index + thesis + locked sentence
├── 00-tldr.md                   — 2-minute exec summary
├── 01-source-code-context.md    — product code for this topic
├── 02-ecosystem-map.md          — landscape + key players
├── 03-market-intelligence.md    — AutoResearch findings + signals
├── 04-gstack-15-frame.md        — 15-frame scoring + candidate plays
├── 05-integration-thesis.md     — cross-product integration plan
└── 06-daily-research-prompt.md  — reusable daily prompt (v1)
```

**Key deliverables:** Topic README, reusable v1 prompt, Gstack 15-frame with locked play, pipeline estimate.

### 4.c Prompt Upgrade — `/research upgrade <topic> prompt`
**Trigger conditions:** NEW signal without rule → add rule. REVERSAL → MAJOR REFRESH. Framing correction → REFINE. Stale → CLOSE.

**Output:** `research/<topic>/<session>/PROMPT-UPGRADE-YYYY-MM-DD.md`

**Versioning:** First=v1, micro=v1.1, major=v2. Rule addition=bumps minor. Surface-only=micro.

**Delta format:**
```
| Action | Rule | Rationale |
| MAJOR REFRESH | Rule #N | <new state, why> |
| REFRESH | Rule #N | <update, why> |
| REFINE | Rule #N | <correction, why> |
| CLOSE | Rule #N | <resolution, why> |
| ADD surface | <URL> | <rule anchor> |
```

### 4.d Build-With-Products — `/research build-with-products <topic>`
**Output:** `research/<topic>/<session>/01-build-with-all-products.md`

**Template:** Thesis paragraph → "The lane" (signal meaning) → Products-in-play table → N KILLER compositions with weighted EV → What NOT to build → Single concrete action.

### 4.e New Topic Scaffold — `/research new-topic <name>`
Creates `research/<topic>/README.md` with: thesis, metadata, "Why now", Sessions table, cross-references. Follows existing conventions.

---

## Phase 5: nim-skill Trace Logging

Append to `_nim-memory/nim-skill-effectiveness.md` (gitignored):

```markdown
## <YYYY-MM-DD> — <Topic> — <Task> (Grade: <grade>)
- **Guard/see**: <verdict>
- **Verify-before-ship**: <what was bounded>
- **Recover**: <any reversal>
- **F2**: <previous> → <current>
- **Key win**: <what the discipline caught>
```

---

## Phase 6: Dashboard Sync (MANDATORY)

After ALL file writes:

```bash
python3 tools/build-research-data.py
```

Verify: `grep -c "<YYYY-MM-DD>" research-data.js`

**Why mandatory:** `index.html` loads from pre-built `research-data.js` via `<script src>`. Without rebuild, dashboard silently freezes at prior build.

---

## Phase 7: README + Index Updates

1. Session README — already written
2. Topic README — add Sessions table row
3. Daily INDEX — add briefing row
4. Workspace README — add Recent sessions row

**Row format:**
```
| <date> | [`<folder>/`](./<folder>/) | <1-line summary with F2> |
```

---

## Phase 8: Report Back

```
✅ Research session complete

Task: <task-type> <topic>
Session: research/<topic>/<slug>/
Files: <N> | Prompt: v<X.Y>
F2: <N> unlocks | Grade: <grade>
Dashboard: synced ✅
Pipeline: +$X-Y weighted

Top 3: 1.<action> 2.<action> 3.<action>
Next: <next scheduled>
```

---

## Constraints

- **Never skip Phase 6** (dashboard sync) — new sessions invisible without it
- **Never skip Phase 3** (nim-skill discipline) — prevents fabrication + framing errors
- **Never fabricate** deferred-catalyst results — report "still absent" with aging count
- Every session includes the 4-state matrix (Context + Signals + Impact + Build) per `research-hygiene.md § 5`
- Every session ends with a **locked sentence** per `research-hygiene.md § 8`
- Cross-workspace signals labeled with native topic (e.g. "XRPL-native, not Flare unlock")
- Source-label metrics with tracker name + methodology
- Rebuild dashboard **immediately** after file writes — never end without syncing

