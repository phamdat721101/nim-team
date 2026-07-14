# Research hygiene — the bd-team quality standard

This is the "coding-standards" equivalent for a research/BD workspace. Every research session must follow these rules; if you're extending or auto-generating content, apply them.

## 1. Folder structure (topic × date × content-type)

Three orthogonal axes:
- **Topic** = primary folder (`research/<topic>/`)
- **Date** = session subfolder (`YYYY-MM-DD-<slug>/`)
- **Content type** = numeric prefix on filename (`00-tldr.md`, `01-<content>.md`, `02-...`)

System folders use a `_` prefix so they sort to the top and never collide with topic names:
- `_ingest/` — brain-skill raw ingests (**immutable**, never edit; see § Source separation)
- `_templates/` — session/topic scaffolds
- `_brain/` — persistent operator context (cadence + sales pipeline)

Never create sessions outside `research/<topic>/<YYYY-MM-DD-slug>/`. Never nest sessions deeper than 3 levels below `research/`.

## 2. Every folder gets a README

- **Topic folder**: `research/<topic>/README.md` (topic index + working hypotheses + sessions table)
- **Session folder**: `research/<topic>/<YYYY-MM-DD-slug>/README.md` (session index + headline takeaways + files table + locked sentence)
- **Ingest folder**: `_ingest/<slug>/README.md` (source URL + fetch command + chunk map)

**Empty folders without a README are a smell.** Fix them or delete them.

## 3. Numbered content files

Content files inside a session use `NN-<kebab-case-slug>.md`:
- `00-tldr.md` — 2-minute exec summary (reserved slot)
- `01-<first-content>.md` — first content file in reading order
- `02-<second-content>.md`
- …

No filename collisions across sessions — each session folder has its own `01-*.md` namespace. Never use timestamps or full dates in file names; the parent session folder already carries the date.

## 4. Source separation (`_ingest/` is immutable)

- **`_ingest/`** — raw brain-skill output. **Never edit.** The safety layer (`.claude/settings.json`) hard-blocks writes here.
- **`research/<topic>/<session>/`** — synthesized content. Link back to `_ingest/` via relative paths.
- Re-fetching a source overwrites the `_ingest/<slug>/` folder wholesale; keep synthesis in `research/` where it survives.

Referencing pattern in a session README:
```markdown
**Source:** [`_ingest/2026-06-27-www-youtube-com-watch/`](../../../_ingest/2026-06-27-www-youtube-com-watch/)
```

## 5. The 4-state research permutation matrix (MANDATORY for daily-research + product PRDs)

Every daily-research briefing and every product PRD package MUST cover all 4 states:

| State | What it means | Example |
|---|---|---|
| **Context** | Source-code + prior-session grounding | "OpenX v0.29.1 shipped Jun 21 with 27 chains × 14 protocols" |
| **Signals** | Fresh AutoResearch findings | "xrpld v3.2.0 validator adoption crosses 55.63%" |
| **Impact** | Analysis of how signals affect the product family | "Flare Q3 sprint composition unblocked when fixCleanup3_2_0 activates mid-August" |
| **Build-with-products** | Concrete cross-product build moves | "n-payment v0.27 sprint adds FCC + PMW + FDC V2 adapter with ~30h engineering" |

A briefing that omits any of the 4 is incomplete. Reviewer should flag and require the missing state.

## 6. Cross-references over duplication

Every session that references another session/topic uses a relative link, never a copy-paste. Cross-references make the workspace portable across machines and prevent drift.

Bad:
> "Per the Jun 15 XRPL ecosystem deep-dive, XRPL AI Starter Kit launched Jun 10..."

Good:
> "Per the [Jun 15 XRPL ecosystem deep-dive](../2026-06-15-xrpl-ecosystem-deep-dive/00-tldr.md), XRPL AI Starter Kit launched Jun 10..."

## 7. Language

- English for research content, session titles, file names, commit messages
- Vietnamese OK inside Vietnamese-tutorial content files (mark clearly in filename: `NN-<slug>-vi.md`)
- Never mix English + Vietnamese in one paragraph without clear intent

## 8. Locked sentence per session

Every session README ends with a **locked sentence** — a 1-2 sentence summary of the session's central claim in publishable prose. This is the sentence you'd give Substack #N as its lead. Format:

```markdown
## Locked sentence

*"[Central claim in prose, no bullet points, 1-2 sentences]"*
```

The locked sentence gets pulled into the workspace top-level README's Recent sessions row.

## 9. Ship gate for every session

Before marking a session complete:
- [ ] Session README exists with headline takeaways + files table
- [ ] All content files are numbered `NN-<slug>.md`
- [ ] Cross-references use relative paths
- [ ] Locked sentence present
- [ ] Topic README updated with session row (or new topic README created if new topic)
- [ ] Workspace root README updated with Recent sessions row (unless explicitly a WIP session)

Missing any → the session is incomplete. Fix before writing another session.

## Why

This is not decorative discipline. bd-team ships ~2 sessions/day at peak; without hygiene, cross-references degrade, sessions duplicate work, brain drifts. Every rule above prevents a specific failure mode observed in the workspace during Jun 2026:
- Rule 1 prevents topic-vs-date confusion
- Rule 2 prevents ghost folders
- Rule 3 prevents cross-session file collisions
- Rule 4 prevents lost synthesis on brain-skill re-ingest
- Rule 5 prevents "context-only briefings with no build-with-products"
- Rule 6 prevents drift between duplicated citations
- Rule 8 prevents READMEs that don't produce a Substack lead
- Rule 9 prevents WIP-session sprawl
