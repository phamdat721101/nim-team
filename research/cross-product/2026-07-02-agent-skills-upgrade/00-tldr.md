# 00 · TL;DR — Agent-skill integration upgrade plan

## The question

*"How do our 8 workspace products (n-payment, payment-skill, agent-payment, OpenX, sui-memory, HyperMove, Kinetic, brain-skill) integrate with the Anthropic Agent Skill convention today, and what does Matt Pocock's `Missing Manual` framework tell us to do differently?"*

## The two-line answer

**Today:** Only 3 of 8 products ship a `SKILL.md`; only 1 passes Pocock's rubric.
**Fix:** 30-day sprint splits the monolithic `payment-skill` into 8 branch-specific sub-skills (each ≤ 120 lines), ships new skills for 5 currently-Skill-less production products, adds `writing-great-skills` as a self-audit skill in-tree, and cross-lists the resulting 12-skill catalog on skillsmp.com (~2M SKILL.md files, ~40 host clients).

## Matt Pocock's checklist (from YouTube UNzCG3lw6O0)

| Pillar | Rule | Test |
|---|---|---|
| **Trigger** | Prefer user-invoked over model-invoked; every model-invoked skill costs tokens on every request + adds unpredictability | Set `disable-model-invocation: true` for skills that shouldn't autofire |
| **Structure** | 2 units per skill: **steps** + **reference**; keep SKILL.md tiny; hide branching reference behind context pointers | Count paragraphs used in every branch. Anything used in only 1 branch? Move to external MD file. |
| **Steering** | Use **leading words** — short semantic phrases the agent repeats in reasoning traces (`vertical slice`, `single source of truth`, `deletion test`) | Read reasoning traces. Does the agent say your leading words back? |
| **Pruning** | DRY + fight sediment + delete no-ops | Delete a paragraph. Does the agent's behavior change? If not, keep it deleted. |

## Current state (source-code verified Jul 2)

| Product | SKILL.md? | Size (bytes / lines) | Triggers | Pocock verdict |
|---|---|---|---|---|
| `n-payment` | ❌ | 0 / 0 (7 shell scripts under `/skills`) | — | Missing entirely |
| `payment-skill` | ⚠️ | **24 504 / 800** | **63** | **FAIL** all 4 pillars |
| `agent-payment` | ✅ | 9 358 / 250 | 15 | Close to passing — 1 fix (leading words) away from ideal |
| `OpenX` | ❌ | 0 / 0 (ships MCP only) | — | Missing entirely |
| `sui-memory` | ❌ | 0 / 0 (ships MCP only) | — | Missing entirely |
| `HyperMove` | ❌ | 0 / 0 (ships WebMCP) | — | Missing entirely |
| `Kinetic` | ❌ | 0 / 0 (REST API only) | — | Missing entirely |
| `brain-skill` | ✅ (templated) | Reference infra | — | Distributes skills; itself is Pocock-sized |

## The market backdrop (AutoResearch Q3 2026)

- **skillsmp.com marketplace: 2 035 379 SKILL.md files indexed** (public agent-skill graveyard has become an ocean)
- **~40 host clients** support the SKILL.md convention: Claude Code, Cursor, Kiro, VS Code, GitHub Copilot, OpenAI Codex, Gemini CLI, Goose, OpenCode, Roo Code, Amp, Factory, Windsurf, Continue, Mistral Vibe, Spring AI, Databricks Genie Code, Snowflake Cortex Code, and 20+ more
- **`mattpocock/skills`: 75 700 stars** — largest single-author engineering-skill repo on GitHub
- **Anthropic `skills` repo: 87 000 stars**
- **Single skill `frontend-design`: 277 000 installs** — proof that individual skills can distribute at scale
- **`AGENTS.md`: 60 000+ public repos** by May 2026 — companion convention for repo-level agent instructions
- **Coinbase x402**: 165M agent tx / $50M cumulative / 69K active agents by April 2026
- **Visa stablecoin**: $7B run-rate across 9 blockchains
- **Payment-agent gap**: Of the ~2M SKILL.md files on skillsmp.com, essentially none are payment-primitive-native — this is the empty quadrant we ship into

## The Gstack 15-frame lens (per-product summary)

| Product | Score today | Score post-sprint | Delta |
|---|---:|---:|---|
| `agent-payment` | 32/45 | **42/45** | +10 (already close; add leading words + trim to 200 lines) |
| `payment-skill` | 18/45 | 41/45 | +23 (split into 8 sub-skills; recover from monolith) |
| `n-payment-core` (new) | n/a | 40/45 | Ships new (small `SKILL.md`, one leading word `fetchWithPayment`) |
| `openx-marketplace` (new) | n/a | 39/45 | Ships new (wraps existing openx-mcp + adds discoverable Skill) |
| `sui-memory-recall` (new) | n/a | 39/45 | Ships new (wraps existing openx-mcp for sui-memory namespace) |
| `hypermove-webmcp` (new) | n/a | 38/45 | Ships new (agent-side skill that speaks the WebMCP protocol shipped Jun 24) |
| `kinetic-prophecy-cards` (new) | n/a | 36/45 | Ships new (small wrapper on Kinetic REST) |
| `brain-skill` | 39/45 | 41/45 | +2 (add self-audit hook to `writing-great-skills`) |
| **Meta `writing-great-skills`** (new) | n/a | 43/45 | Ships new (in-tree self-audit skill; blocks any PR that adds >200-line SKILL.md) |
| **Meta `web3-agent-skills`** (new) | n/a | 42/45 | Ships new (single skill that indexes the 8 above; the "one skill to install them all") |

## 30-day sprint — what we ship

| Week | Deliverable | Effort |
|---|---|---|
| W1 Jul 3-9 | `payment-skill` split → 8 branch-scoped sub-skills; deprecate monolith with deprecation notice | ~14 h |
| W2 Jul 10-16 | New skills for `n-payment-core` + `openx-marketplace` + `sui-memory-recall` | ~16 h |
| W3 Jul 17-23 | New skills for `hypermove-webmcp` + `kinetic-prophecy-cards` + meta `writing-great-skills` audit | ~15 h |
| W4 Jul 24-Aug 1 | Meta `web3-agent-skills` skill + skillsmp.com submission for all 12 + Substack #21 launch post + Vietnamese tutorial | ~10 h |
| **Total** | **12 skills shipped + 1 audit + 1 index + 1 Substack** | **~55 h** |

## Day-30 KPIs (Fri Aug 1)

| Metric | Target |
|---|---|
| SKILL.md files with `≤ 200 lines` in tree | 10 of 12 |
| SKILL.md files with `≤ 5 triggers` | 8 of 12 |
| SKILL.md files with at least 1 leading word | 12 of 12 |
| SKILL.md files with `disable-model-invocation` correctly set | 12 of 12 |
| SKILL.md files that pass `writing-great-skills` audit | 12 of 12 |
| Skills submitted to skillsmp.com | 12 |
| Substack #21 published | 1 |
| Vietnamese tutorial published | 1 |
| npm downloads on `payment-skill` after split | Recover to ≥ 700/wk (parity with pre-split) |

## Day-90 KPIs (Wed Oct 1)

- ≥ 3 of the 12 skills reach ≥ 1 000 installs on skillsmp.com
- ≥ 1 skill (candidate: `n-payment-core`) reaches ≥ 10 000 installs
- One skillsmp.com "featured" placement won
- One external contributor lands a PR against a skill
- Aggregate `payment-skill` fork family npm downloads ≥ 2 000/wk

## The 30-second sister test

Read this to a non-technical family member:

> *"We have 8 products that AI agents can use. Only 3 currently 'introduce themselves' to AI agents through the standard little text file. One is 800 lines long with 63 introductions crammed together — AI agents get confused. Our 30-day fix is: split that one big file into 8 smaller files, write similar files for the 5 products that don't have one, and put them all on the same free public directory (like an agent app store) that 2 million other files are already on. Cost: 55 hours of work, spread over July."*

If they say *"why haven't you done this already?"* — that's the correct reaction.

## The next action (Thu Jul 3, 05:00 UTC)

1. Create `research/cross-product/2026-07-02-agent-skills-upgrade/` (done ✓)
2. Run `git worktree` on `/Users/phamdat/payment/payment-skill/` → branch `feat/skill-split-v1`
3. Copy `SKILL.md` into 8 sub-directories following the plan in [`06-upgrade-proposals-per-product.md`](./06-upgrade-proposals-per-product.md)
4. Ship the `writing-great-skills` audit skill first (Day-1 gate for everything downstream)
5. Post Twitter thread quoting Matt Pocock's talk, tagging `@mattpocockuk`
