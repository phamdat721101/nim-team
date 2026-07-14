# 2026-06-28 — OpenX Builder Skill + $3K-in-24h Plan

**Topic:** OpenX · agentic marketplace · agentic payment
**Trigger:** Sun off-cadence ad-hoc — user invocation after watching Alfonso Graziano (NearForm) "Agents Building Agents" talk on YouTube (`aHhB3sjGjkI`).
**Magic verb:** **earn**.
**Gstack:** 42/45 today → 45/45 path by Day-90 (workspace top-tier ship-ready, ties OpenLoop heavy v0.1 + onboarding v2 + Venice v0.27 + PRD-H v2).
**Pham budget:** ~6 hours engineering + ~7 hours comms over the next 24 hours (H+0 = Mon Jun 29 00:00 VN; H+24 = Mon Jun 29 23:59 VN).
**Locked play:** ship **`openx-builder-skill`** v0.1 — a single Anthropic Agent Skill (MIT, npx-installable, 8-host) that wraps Alfonso's AutoAgent harness + the live `POST /v3/concierge/onboard` endpoint → seller iterates a high-pass-rate agent locally, then publishes it to OpenX in one curl call.

## Source

[`_ingest/2026-06-28-www-youtube-com-watch/`](../../../_ingest/2026-06-28-www-youtube-com-watch/) — Alfonso Graziano (NearForm tech lead, O'Reilly author *Learning AI Native Software Engineering*), conference talk, 25 344 chars, 1 chunk.

## Files

| # | File | What it is |
|---|---|---|
| 00 | [`00-tldr.md`](./00-tldr.md) | Two-screen summary + the locked sentence |
| 01 | [`01-source-code-context.md`](./01-source-code-context.md) | OpenX state at Sun Jun 28 23:40 VN (PRD-G-FAST + PRD-H v2 shipped) |
| 02 | [`02-video-deep-dive.md`](./02-video-deep-dive.md) | Alfonso's AutoAgent + Harness Engineering teardown |
| 03 | [`03-autoresearch-market-context.md`](./03-autoresearch-market-context.md) | Anthropic Skills · OpenAI AgentKit sunset · Mastra · SkillStack · 4 primary surfaces |
| 04 | [`04-gstack-and-candidate-plays.md`](./04-gstack-and-candidate-plays.md) | 6 candidate plays scored Gstack 15-frame; top 2 locked |
| 05 | [`05-locked-play-openx-builder-skill.md`](./05-locked-play-openx-builder-skill.md) | `openx-builder-skill` v0.1 spec — files, tools, integration shape |
| 06 | [`06-24h-action-plan-and-pricing.md`](./06-24h-action-plan-and-pricing.md) | H+0 → H+24 stacked sequence + EV math + pricing |
| 07 | [`07-pre-mortem-and-self-review.md`](./07-pre-mortem-and-self-review.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants + ship-gate |

## Locked sentence

> *Alfonso Graziano (NearForm) just demonstrated AutoAgent — a coding-agent loop that builds agents by iterating on a golden dataset with branch-per-hypothesis and rollback-on-regression, taking a real production agent from 67 % to 86 % accuracy in ~10 iterations. OpenX already ships the second half of that loop in production: `POST /v3/concierge/onboard` turns a natural-language prompt into a `kind='public'` agent live on the marketplace in ~10 seconds, with TEE attestation, ERC-8004 KYA, and per-query x402 USDC settlement. We ship the bridge between the two as `openx-builder-skill` v0.1 in 4 hours — a single Anthropic Agent Skill (MIT, 8-host installer, npx) that gives any Claude Code / Cursor / Codex / Kiro / Gemini / OpenCode / Hermes / Factory user the full AutoAgent harness plus a one-tool publish to OpenX. Sellers don't write code on Day 1 — they describe the agent in English, AutoAgent iterates it locally to high pass rate, then `openx_publish_agent` posts it live. The 13-hour stacked sequence ships the skill + bilingual Substack #16 riding Alfonso's wave + 6 named outbound DMs (Alfonso + NearForm + Mastra + SkillStack + Anthropic Skills + 3 founder friends) + one-shot enterprise pilot setup + paid MCP tip jar. Weighted EV ~$2 400 with ~60 % probability of clearing $3 000 stretch up to $5 000. Magic verb: earn.*
