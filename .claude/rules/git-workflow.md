# Git workflow — bd-team workspace

## Branching

- **main** is the primary branch — represents shipped workspace state at any point
- Feature branches (rare in bd-team): `feature/<short-description>` — used for workspace-level upgrades like v0.1
- **Never push to main directly** without user approval. Every non-trivial change goes through a branch + PR-style review.
- The workspace root `README.md` (682KB workspace log) is the most sensitive file — treat every edit as a review-required change.

## Commit convention

Format: `YYYY-MM-DD [topic]: [session-slug]` — matches the workspace file-layout convention (date-prefix + topic-name).

Examples:
- `2026-07-08 xrpl: daily briefing + v4.7 patch`
- `2026-07-08 flare: daily briefing + v3.10-interim patch`
- `2026-07-08 cross-product: bd-team workspace v0.1 upgrade`
- `2026-06-29 openx: PRD-K K1-K4 shipped credit-pool + Coinflow`

Focus commit messages on the "why", not the "what". Commit per completed session, not in large batches. Never commit `.env` files, `.mcp.json` (contains tokens), or files inside `_ingest/` if they were manually edited (they should be immutable).

Never use `--no-verify`, `--skip-checks`, or `-c commit.gpgsign=false` to bypass hooks.

## What NOT to commit

- `.mcp.json` — contains Notion/Substack/API tokens (gitignored)
- `.env` / `.env.*` — any env file (safety layer blocks writes)
- Files inside `_ingest/` if manually edited — treat as immutable
- Large binaries (video, image, PDF > 5MB) — link externally instead

## Pre-push review discipline

- Every commit must be reviewed by Pham (self-review since bd-team is solo)
- Read the diff before pushing (`git diff --stat` + `git diff main`)
- If the diff touches root `README.md` **or** more than 5 files across `research/`, pause and confirm scope

## Sibling product repos

Product monorepos (n-payment, hypermove-app, fhe-ai-context, agent-payment, payment-skill, etc.) live as siblings of bd-team, NOT as submodules or nested folders inside bd-team. Use `scripts/clone-products.sh` to clone them locally.

Rationale: submodules break the "each product owns its own git history + CI" boundary. Siblings preserve the 1-repo-per-product independence that OpenX + n-payment + HyperMove all require for their independent release cadences.

## The workspace log convention

Root `README.md` maintains a **massive workspace log** (682KB and growing):
- **Topics table** — 20 rows for 20 topics (see current README)
- **Recent sessions table** — every session gets a row; append newest at top
- Never truncate old rows (session history is the operator's memory)
- Never edit the log without adding today's session row (updating during the same commit)

If a session doesn't have a Recent sessions row in root `README.md` within 24h of the session folder being created, the session is incomplete per `research-hygiene.md` § 9.

## Never delete session folders

Never delete a session folder or its contents. Every session is durable evidence of research + reasoning. If a session was mis-scoped or superseded:
- Add a note at the top of the session README: `> **⚠ Superseded by [YYYY-MM-DD-<new-slug>](../YYYY-MM-DD-<new-slug>/) — [reason]. Keeping this session for history.**`
- Never `rm -rf` the folder (safety layer hard-blocks this anyway)
