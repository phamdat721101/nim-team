# 2026-07-02 · Cross-product · Agent-skill integration upgrade plan

**Trigger:** User asked to (1) analyze all source code and update the latest project context for agent-facing product, (2) use `brain-skill` on `phamdat721701/brain-skill` to deeply learn Matt Pocock's *"The Missing Manual: How to Write Great Skills"* (YouTube [`UNzCG3lw6O0`](https://www.youtube.com/watch?v=UNzCG3lw6O0)), and (3) use Gstack 15-frame + AutoResearch to find every effective way to upgrade all current products for tighter Anthropic-Agent-Skill integration.

**One-line summary:** Of 8 workspace products, only 3 ship a `SKILL.md` and only one (`agent-payment` at 250 lines) is Pocock-sized; the 63-trigger monolithic `payment-skill/SKILL.md` (800 lines / 24 504 bytes / all branches inline / zero leading words) is the exact "sediment failure mode" Matt Pocock warns against; five production products (n-payment core, OpenX marketplace, sui-memory, HyperMove, Kinetic) have zero Anthropic-Skill distribution and are missing the fastest-growing agent-side channel (~2 035 379 SKILL.md files on skillsmp.com by Q2 2026, ~40 supporting clients including Claude Code + Cursor + Kiro + Codex + Gemini + Copilot + VS Code + 33 more). The 30-day upgrade sprint (Jul 3 — Aug 1) splits `payment-skill` into 8 sub-skills (one per branch, ≤120 lines each), ships new Anthropic-Skill packages for `n-payment-core`, `openx-marketplace`, `sui-memory-recall`, `hypermove-webmcp`, `kinetic-prophecy-cards`, adds Pocock's `writing-great-skills` self-audit to every skill in-tree, and produces one meta-skill (`web3-agent-skills`) that indexes all 8 to skillsmp.com.

## Files (read in order)

| File | What's in it | Length |
|---|---|---|
| [`00-tldr.md`](./00-tldr.md) | 2-minute exec summary + one-screen decision framework | short |
| [`01-source-code-context.md`](./01-source-code-context.md) | Verified state of all 8 workspace products (LOC / SKILL.md status / MCP integration / latest deltas) | medium |
| [`02-video-deep-dive.md`](./02-video-deep-dive.md) | Matt Pocock's 4-pillar framework (Trigger + Structure + Steering + Pruning) with verbatim quotes from [`_ingest/2026-07-01-www-youtube-com-watch/chunk-001.md`](../../../_ingest/2026-07-01-www-youtube-com-watch/chunk-001.md) | long |
| [`03-agent-skills-market-2026.md`](./03-agent-skills-market-2026.md) | AutoResearch findings on the Anthropic Skills ecosystem Q3 2026 (2M+ SKILL.md files, ~40 host clients, competitive landscape) | medium |
| [`04-gap-matrix.md`](./04-gap-matrix.md) | 8 products × 10 Pocock quality axes = 80-cell audit; identifies exactly what's broken per product | medium |
| [`05-gstack-scoring.md`](./05-gstack-scoring.md) | 15-frame Gstack score per product on the "how well does this product integrate with agent skills?" axis | medium |
| [`06-upgrade-proposals-per-product.md`](./06-upgrade-proposals-per-product.md) | Locked per-product designs: exact SKILL.md files to ship, sub-skill split for `payment-skill`, new packages for the 5 currently-Skill-less products | long |
| [`07-30-day-cross-product-sprint.md`](./07-30-day-cross-product-sprint.md) | Day-by-day calendar Jul 3 — Aug 1, ~55h Pham time within 60h/week cap | medium |
| [`08-pre-mortem.md`](./08-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants stress test, weighted-risk score | short |

## Locked sentence

> *"Matt Pocock spent 20 minutes at AI Engineer World's Fair saying skill hell is real, most skills are too big, model-invoked skills are unpredictable, leading words steer agents, and no-op paragraphs are what makes a skill 24 KB when it should be 2 KB. Of our 8 workspace products, exactly one — `agent-payment` — passes his rubric. Payment-skill fails all four pillars, five products don't even ship a skill, and the fastest-growing agent-side distribution channel of Q3 2026 (skillsmp.com at 2 million SKILL.md files, 40 host clients, and one skill at 277 000 installs) is a channel we are shipping to with 0 packages. The 30-day fix splits the monolith into 8 Pocock-sized sub-skills, adds Anthropic-Skill packages for every production product, and buys us one `writing-great-skills` audit that keeps us out of skill hell from now on."*

## Trigger source

- User invocation (Thursday Jul 2 2026 in Ho Chi Minh City morning cadence)
- brain-skill ingest of YouTube `UNzCG3lw6O0` (Matt Pocock, "The Missing Manual: How to Write Great Skills", 3 793 words, 1 chunk, ingested Jul 1 2026 18:05 UTC via `BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest /Users/phamdat/openx/brain-skill/bin/brain-skill ingest …`)
- AutoResearch (8-segment web3 + agent-skill market intelligence, 3 web sweeps)
- Gstack (Garry Tan 15-frame lens applied per product on the agent-skill integration axis)

## Cross-references

- **Sister sessions:**
  - [`2026-06-15-bd-team-agent-os-upgrade`](../2026-06-15-bd-team-agent-os-upgrade/) — Studio pattern with skills + skill chains + brain (the *why*)
  - [`2026-06-27-second-brain-as-ai-memory-3k-24h`](../2026-06-27-second-brain-as-ai-memory-3k-24h/) — `openx-memory-skill` v0.1 as one worked example of the pattern
  - [`2026-06-28-openx-builder-skill-3k-24h`](../../openx/2026-06-28-openx-builder-skill-3k-24h/) — `openx-builder-skill` v0.1 as the second worked example
- **Source ingest:** [`_ingest/2026-07-01-www-youtube-com-watch/`](../../../_ingest/2026-07-01-www-youtube-com-watch/)
- **Meta-artifact referenced:** [github.com/mattpocock/skills](https://github.com/mattpocock/skills) (~75 700 GitHub stars; contains the `writing-great-skills` skill that encodes the entire framework)
