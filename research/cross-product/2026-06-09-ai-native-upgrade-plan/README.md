# 2026-06-09 — AI-Native Upgrade Plan (cross-product)

**Topic:** [cross-product](../README.md)
**Date:** 2026-06-09
**Slug:** ai-native-upgrade-plan
**Owner:** Pham (BD/builder)
**Methodology:** brain-skill ingest of Greg Eisenberg × Theo Taba YouTube masterclass + AutoResearch 8-segment refresh + Gstack 15-frame universal playbook + source-code re-scan of all 3 active products + the prior 2026-06-07 AI-as-employee session as the strategic predecessor.

## Source

- **Primary (locked):** [Greg Eisenberg × Theo Taba — *How to become AI native* (under-60-min masterclass)](https://www.youtube.com/watch?v=LztPaNmcWGU)
- **Ingest:** [`_ingest/2026-06-09-www-youtube-com-watch/`](../../../_ingest/2026-06-09-www-youtube-com-watch/) — 1 chunk, 56 260 chars, full transcript
- **Predecessor (Dan Martell — strategic frame):** [`../2026-06-07-ai-as-employee-business-frame/`](../2026-06-07-ai-as-employee-business-frame/) — *AI to real work, not toy* (44/45 Gstack)
- **Product source-of-truth:**
  - n-payment v0.23 → `/Users/phamdat/payment/n-payment/src/` + `docs/`
  - Kinetic (signal) → `/Users/phamdat/initia/signal/{backend,frontend,contracts}/` + `product_context.md`
  - OpenX (fhe-ai-context) → `/Users/phamdat/privacy/fhe-ai-context/packages/{api,sdk,frontend,sui-contracts,openx-mcp}` + `docs/PROJECT_CONTEXT.md`

To re-fetch:

```bash
BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://www.youtube.com/watch?v=LztPaNmcWGU"
```

## Files in this session

| # | File | What it covers | Read time |
|---|------|---|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | Locked one-liner + 7-bullet TL;DR + readiness summary table | 3 min |
| 1 | [`01-source-of-ai-native-thesis.md`](./01-source-of-ai-native-thesis.md) | Theo Taba's framework distilled — 3-layer stack, 5 capabilities, autonomy ladder, 3 demo workflows, the speed×signal moat | 8 min |
| 2 | [`02-current-product-context.md`](./02-current-product-context.md) | What n-payment, Kinetic, OpenX, and bd-team itself look like as of June 9 — the substrate every upgrade lands on | 6 min |
| 3 | [`03-ai-native-readiness-scoring.md`](./03-ai-native-readiness-scoring.md) | Per-product readiness against the 5 AI-native capabilities + autonomy-ladder placement (out of level 4) | 5 min |
| 4 | [`04-gstack-15-frame-applied.md`](./04-gstack-15-frame-applied.md) | Gstack 15-frame scoring of the *AI-native upgrade thesis* — per product and cross-product | 7 min |
| 5 | [`05-n-payment-ai-native-upgrade.md`](./05-n-payment-ai-native-upgrade.md) | n-payment-specific upgrade plays — payment-skill chains + brain-as-product + capture cron + autonomy level 4 demo | 8 min |
| 6 | [`06-kinetic-ai-native-upgrade.md`](./06-kinetic-ai-native-upgrade.md) | Kinetic-specific — content_engine + agent_engine + 5-skill content chain + customer-feedback loop turning swipes into context | 8 min |
| 7 | [`07-openx-ai-native-upgrade.md`](./07-openx-ai-native-upgrade.md) | OpenX-specific (already closest to AI-native) — workflow listings as Theo's "skills sold as services," skills marketplace v2, brain-as-asset | 8 min |
| 8 | [`08-cross-product-and-bd-team-meta.md`](./08-cross-product-and-bd-team-meta.md) | bd-team itself as lighthouse AI-native org. Cross-product moves where one upgrade unlocks all three. The startup-idea-framework lens applied to where we niche down | 7 min |
| 9 | [`09-30-60-90-action-plan.md`](./09-30-60-90-action-plan.md) | Day-by-day rollout: brain folders Day 1 → skill chains Day 7 → capture cron Day 14 → first-autonomous-PR Day 21 → grant + Substack #5 + cohort kickoff Day 30 | 8 min |

**Recommended reading order:** 00 → 01 → 03 → 04 → pick the product file you need (05/06/07) → 09. Read 02 only if you need to refresh the substrate. Read 08 only if you're the operator (Pham).

## Headline takeaways

1. **The framework is locked, simple, and complete.** People manage Agents that read+write Context. Three primitives — skills (one md file each), skill chains (sequential firing), brain (folder tree of md). Two cron jobs — capture (hourly ingest) + curate (librarian routing). Four-level autonomy ladder ending in "agent runs days/weeks unattended."
2. **None of the 3 products ship the brain layer. All ship surface.** n-payment is a payment SDK. Kinetic is a swipe app + paid agent API. OpenX is an agent marketplace. None has a `./brain/` folder, none runs an hourly capture cron, none has a published skill chain. **OpenX is closest** (skills marketplace v2 *sells* skills) but still lacks the operator brain.
3. **bd-team is the lighthouse.** Pham operates bd-team as a 4-product operator. The 30-day upgrade installs the brain layer in bd-team first, then ports the same primitive into each product. Every product gets a brain that's *the same shape* as bd-team's brain — recursive composability.
4. **Theo's three demo workflows map 1:1 to our three products.** Proposal demo (microsite+copy+QA) ≈ n-payment grant-draft skill chain. Prototype+usability test ≈ Kinetic content_engine + customer-swipe-feedback loop. Capture+curate+brain ≈ OpenX workflow listings + agent index. The 30-day upgrade is *building the workflow Theo just demoed, three times, one per product.*
5. **The Gstack score is 43/45 cross-product.** F1 cash flow, F3 only-X (no agentic-payment SDK + no agent marketplace + no DeFi-agentic prediction app has the Theo-Taba primitive stack today), F6 reflexive loop (every product is a brain that feeds every other product), F8 burden-of-proof inverted (we ship the brain Day 30; competitors are still on level 2 of the autonomy ladder), F11 convenience moat (every workflow is one chat-message away), F12 composability (skill chains compose across products: a Kinetic verdict triggers an n-payment treasury rebalance which writes a brain note that OpenX agents can buy).
6. **Speed × Signal is the moat.** Demis Hassabis at Google IO: *"Running 100 miles an hour in the wrong direction is worse than standing still."* Standing still ≠ safe, fast-without-signal ≠ safe. The AI-native loop is *fast feedback*. n-payment ships every 7 days (v0.6 → v0.23 in ~30 days = one release every 1.5 days, already AI-native-shaped); Kinetic ships every 14 days; OpenX ships every 9 days. Adding the brain layer compounds these cadences.
7. **30/60/90 anchors.** Day 30 = each product has a `./brain/` folder + 3 published skills + 1 working skill chain + capture cron. Day 60 = first paying customer of an OpenX skill chain + first autonomous n-payment release + first Kinetic content card produced end-to-end without human review. Day 90 = bd-team's three Substack drafts/week are written by the brain (Pham reviews + posts), and OpenX has 10 skill-chain workflows live, generating $5K/mo recurring.

## The locked sentence

> **People manage agents that read and write to a brain. Skills are markdown. Skill chains compose. Capture is a cron job. Curate is a librarian agent. Speed × Signal is the moat. We own three products and a BD shop; none of them ship the brain layer today. Thirty days from now all four do — same shape, recursively composable, and bd-team's brain compounds with each product brain because every PRD it writes is also a skill that the product brain can call.**

## Open follow-ups

- **Choice of brain hosting** — file-system folder tree (Theo's default; works with `~/.brain-skill/`) vs MemWal-on-Sui (OpenX's already-shipped option) vs hybrid (file-system + indexed in MemWal). Decision deferred to Day 7 when the bd-team brain seed is written.
- **Skill format standard** — adopt Anthropic's published "Claude skills" YAML+md frontmatter? Or our own `.kiro/skills/<name>/SKILL.md` Pham already uses? Decision: **adopt the existing `~/.kiro/skills/` shape**, since Pham's machine already runs it and the skill catalog (autoresearch, brain-skill, gstack, agent-payment, etc.) is the de-facto standard in this workspace.
- **Capture-cron wiring** — the 9 tools listed in Theo's demo (Slack, Linear, email, meeting transcripts, GitHub, Notion, Substack, X, Discord). Pham's stack is GitHub + Substack + Notion + Discord/Telegram + Gmail + iOS Notes. Decision: build capture for the 4 high-signal sources first (GitHub, Substack, Notion, Gmail). X/Discord deferred.
- **Curate librarian implementation** — Claude Skill or MCP server? Decision: build it as a Claude Skill that runs on a Vercel Cron sweep at the top of every hour. Same shape as the OpenX `mcp-service-gateway` portal already in production.
- **Eval harness** — what does "good" look like for each skill chain? Decision: every skill chain gets a 5-line `EVAL.md` next to its `SKILL.md` describing input shape, expected output shape, and pass/fail rubric. Auto-graded by Claude Opus 4.8 on every run; flagged for human review on score < 0.8.

## Cross-references

- **Predecessor (Dan Martell strategic frame):** [`../2026-06-07-ai-as-employee-business-frame/`](../2026-06-07-ai-as-employee-business-frame/) — *AI to real work, not toy* (Gstack 44/45). That session is *why* we go AI-native; this session is *how*.
- **n-payment XRPFi DevRel proof-of-work (yesterday):** [`../../n-payment/2026-06-09-xrpfi-devrel-proof-of-work/`](../../n-payment/2026-06-09-xrpfi-devrel-proof-of-work/) — the 30-day shipping proof that the AI-native cadence is already partly there.
- **n-payment v0.24 AMM v2 thesis (Sat Jun 7):** [`../../n-payment/2026-06-08-xrpl-amm-v2-xrpfi-integration/`](../../n-payment/2026-06-08-xrpl-amm-v2-xrpfi-integration/) — the next-product release that the AI-native upgrade compounds with.
- **Kinetic v2 Somnia-Native Edition (Sun Jun 8):** [`../../kinetic/2026-06-08-kinetic-v2-somnia-native-edition/`](../../kinetic/2026-06-08-kinetic-v2-somnia-native-edition/) — Gstack 42/45; the validator-consensus AI primitive is itself an autonomy-level-4 building block.
- **OpenX seller-first onboarding v2 (Sun Jun 8):** [`../../openx/2026-06-09-agentcash-blockrun-onboarding-flow-v2/`](../../openx/2026-06-09-agentcash-blockrun-onboarding-flow-v2/) — Gstack 44/45; the workflow-listing-as-product PRD-15 *is* the skill-chain primitive Theo demoed, packaged for sale.
- **Capital Flows × James Rosenthal × PURR Gstack universal playbook:** [`../2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../2026-06-03-capitalflows-purr-gstack-universal-playbook/) — the 15 frames source-of-truth.
- **brain-skill skill:** `~/.kiro/skills/brain-skill/SKILL.md` — the ingest tool used to capture the YouTube source.
- **autoresearch skill:** `~/.kiro/skills/autoresearch/SKILL.md` — the 8-segment template applied implicitly via the predecessor sessions.

## How this session was produced

```
Theo Taba YouTube (1 hr)
   ↓ brain-skill ingest
   ↓ → bd-team/_ingest/2026-06-09-www-youtube-com-watch/chunk-001.md
   ↓
2026-06-07 ai-as-employee session   →   strategic frame (Dan Martell)
2026-06-08 + 2026-06-09 product sessions → product substrate (n-payment, Kinetic, OpenX)
   ↓ synthesis (this session)
   ↓
README → 00-tldr → 01 thesis → 02 substrate → 03 readiness → 04 Gstack
                  → 05 n-payment / 06 Kinetic / 07 OpenX → 08 meta + cross-product
                  → 09 30/60/90
```
