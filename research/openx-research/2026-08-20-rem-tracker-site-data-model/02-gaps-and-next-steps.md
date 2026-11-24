# Upstream gaps this data model inherits

These are not new defects found this session — G1 is a direct read of the
current tool surface (no `list_episodes`-shaped tool exists), and G2/G3 are
already documented in
[`research/hypermove/2026-08-18-dream-cycle-product-retro/`](../../hypermove/2026-08-18-dream-cycle-product-retro/01-feature-assessment-and-process-retro.md).
Restating them here because the site's data model directly inherits each
one — a future build session should not rediscover these from scratch.

**G1 — No itemized per-episode read tool.** `submit_episode_log` is
ingest-only. The only reads are `get_dream_stats` (aggregate counters) and
`get_dream_episode_diagnostics` (unconsumed count + agent_id string-match
check). A "what they did" timeline with individual actions is not buildable
today without either (a) accepting the aggregate `summary_narrative` as v1's
ceiling, or (b) a new HyperMove-side read tool. This should be raised with
whoever owns `hypermove-app`'s MCP surface before committing to an itemized
UI mockup.

**G2 — Confidence/importance scores are partly hardcoded.** Per the
2026-08-18 retro: "Every memory this session came back at flat
`confidence: 0.5, importance: 0.5` — hardcoded, not computed." Any
"what should they learn, ranked by importance" view built today would be
sorting on a placeholder, not a real signal. Retro recommendation #5
("spend real engineering time on extraction reliability and confidence
scoring") is a hard dependency for a trustworthy LearningQueue view, not a
nice-to-have.

**G3 — No cross-agent discovery.** `list_my_dream_agent_ids` is
caller-scoped ("owned by the authenticated caller... never exposes another
identity's namespaces" — by design, for privacy). A marketplace-wide
supplier-candidate view needs either (a) agents opting in to a public
registry the site can enumerate, or (b) the site only tracking agent_ids a
human explicitly registers with it. Do not propose bypassing the
ownership scoping — it's a deliberate privacy boundary, not an oversight.

## What the remaining topic roadmap pieces should cover

- **Piece #3 (skillify pipeline PRD)** — given G4 finding that generation/
  validation/promotion already exists server-side, re-scope this piece to:
  "how does a `promoted` GeneratedSkill become a `SupplierCandidate` and
  then an actual OpenX listing" — i.e., mostly the bridge in file 01 §5, plus
  the human-approval workflow, not new skillify logic.
- **Piece #4 (reliability dependency note)** — should formally block the
  LearningQueue UI (file 01 §3) behind G2 being fixed, or explicitly design
  the UI to show raw scores with a "may be a placeholder" flag rather than
  hiding the uncertainty.
- **Piece #5 (sprint plan + ship)** — should decide G3's opt-in-registry
  design before any multi-agent aggregate view ships, and route the
  OpenX-bridge write (file 01 §5) through the same approval gate as any
  other external-system write per `communications.md`.
