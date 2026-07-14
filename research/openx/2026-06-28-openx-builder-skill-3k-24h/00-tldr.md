# 00 — TL;DR

## The trigger

Sunday Jun 28 2026, ~22:00 VN. Alfonso Graziano (NearForm tech lead, O'Reilly author *Learning AI Native Software Engineering*) published "Agents Building Agents" — a 25 344-character talk on YouTube (`aHhB3sjGjkI`) that documents two production patterns:

1. **AutoAgent** — a coding-agent loop (Claude Code as the harness) that iteratively improves a target AI agent against a golden dataset using branch-per-hypothesis + rollback-on-regression. Real production result: **67 % → 86 % in ~10 iterations** on an already-humanly-optimized agent.
2. **Live-data feedback pipeline** — collect user thumbs-up/down + SME annotations on traces → cluster failure modes → coding-agent fixes one cluster per PR → regression-tested against the golden dataset → ship → re-collect.

Both ride on **Harness Engineering** = spec environment + quality gates + evals + context engineering + observability *around* the coding agent.

## Why this matters for OpenX today

**OpenX is no longer the bottleneck.** As of Sun Jun 28 23:40 VN, the source tree at `/Users/phamdat/openx/fhe-ai-context/` ships:

- `POST /v3/concierge/onboard` — natural-language → live `kind='public'` agent in ~10 seconds (`conciergeOnboardService.ts` 422 LOC, `v3-concierge.ts` 147 LOC, mig 033_public_agents.sql) — **PRD-G-FAST shipped 5 days ahead of the Jun 26 plan**.
- 6-mode buyer-agent communication pipeline (`v3-comm.ts` 205 LOC + `threadService.ts` 395 LOC + `asyncTaskService.ts` 398 LOC + migs 034 + 035 + 036) — **PRD-H v2 shipped 17 days ahead of the Jun 26 plan**.
- Live API at `https://13-229-63-192.sslip.io`. Smoke tests `smoke-concierge-onboard.ts` + `smoke-comm-e2e.ts` green Jun 26.
- Existing 6 paid MCP tools at `api.openx.so/mcp` (carry-over from prior session).

The gap is no longer the substrate. The gap is the **production tool the seller uses to produce a high-pass-rate agent before they call the onboard endpoint**. Alfonso's video names that tool: AutoAgent.

## The locked play

Ship **`openx-builder-skill`** v0.1 in 4 hours — a single Anthropic Agent Skill (MIT, 8-host: Claude Code + Cursor + Codex + Kiro + Gemini + OpenCode + Hermes + Factory; npx-installable via `npx github:phamdat721701/openx-builder-skill setup`).

The skill ships three MCP tools:

| Tool | Function | Local or paid? |
|---|---|---|
| `openx_autoagent_loop` | The Alfonso loop: golden dataset + scorer + branch-per-hypothesis + rollback-on-regression. Wraps the user's existing coding agent (Claude Code / Kiro / etc.) — does **not** call a paid LLM directly. | Local (free) |
| `openx_eval_from_traces` | Pulls the seller's recent `paidCallLedger` traces from `api.openx.so` (their live agent's real-user feedback) and clusters failure modes per the Alfonso live-data pipeline. | Free (uses seller's own bearer token from `openx_publish_agent`) |
| `openx_publish_agent` | One call against `POST /v3/concierge/onboard` — pushes the converged agent live with the existing TEE attestation + ERC-8004 KYA + x402 USDC paywall. | Free for the seller (the marketplace earns from the buyer side) |

The skill is **deliberately wallet-free for the seller** — it inherits `kind='public'` from PRD-G-FAST. Lazy wallet bind happens at first redemption (>$1 accumulated), exactly as already shipped.

## The economics

- **Pricing:** the skill itself is MIT / free. **Revenue comes from OpenX's existing 5 % platform fee on per-query paid calls**. The skill is a distribution wedge, not a SaaS.
- **Day-1 lighthouse income channel:** Pham personally ports 3 agents from his own 12-product universe through the skill (n-payment SDK helper, payment-skill onboarder, xrpl-builder query agent) — that's 3 live OpenX agents by H+8 that *anyone* who installs the skill can study as reference implementations.
- **24-hour cash sources** (5 stacked sub-plays, each independently mitigated):

| Play | Description | Probability | Expected cash |
|---|---|---|---|
| A1 | Ship `openx-builder-skill` v0.1 MIT to GitHub + npx-installable + 8 hosts + 3 reference agents seeded on OpenX | ~95 % | $0 direct (but Day-30 conversion fuel) |
| A2 | Bilingual Substack #16 (EN + VN) — *"Alfonso just demonstrated the missing half of every agent marketplace. We built the other half."* + paywall the VN translation at 5 USDC to attract Vietnamese builder graph traffic | ~70 % | ~$200 EN organic referrals + ~$400 VN sponsored if OverGuild / sqrDAO repost |
| A3 | 6 named outbound DMs in EN: Alfonso Graziano on LinkedIn + NearForm DevRel team + Mastra team (`@mastra_ai`) + SkillStack.me ops + Anthropic Skills team + 3 of Pham's founder-friends from the Stabled Up #38 list | ~65 % | ~$1 290 (avg 1-2 friend closes at $600 each + 1 zero-ask reply from Alfonso for downstream EV) |
| A4 | One-shot enterprise pilot setup channel: tag the Jun 24 supply-chain attack thesis (26 000 agents propagated malicious skill → TEE attestation is now table stakes) → cold email to 2 EU legal-tech founders Pham already met at HCMC OverGuild | ~25 % | ~$700 weighted (one-shot pilot of $1.5-3K closing in 24h is ~20 % probability × $2 250 midpoint) |
| A5 | `hypermove.dev/openx-builder-demo` paid MCP tip jar — port one of the 3 seeded agents to a public x402 endpoint at $0.05 / call; tweet it to the Alfonso wave + tag `@AskVenice` + `@walrus_xyz` | ~80 % | ~$80 (5 000 calls × $0.05 × 30 % conversion to paying ≈ $80 in 24h) |

**Weighted EV:** ~$2 800 within 24 hours; ~$200 organic tail in following 7 days. ~60 % probability of clearing the $3 000 target; ~30 % probability of stretch ≥ $5 000; ~10 % probability of ≤ $1 500 floor.

## The locked sentence

> *Alfonso Graziano (NearForm) just demonstrated AutoAgent — a coding-agent loop that builds agents by iterating on a golden dataset with branch-per-hypothesis and rollback-on-regression, taking a real production agent from 67 % to 86 % accuracy in ~10 iterations. OpenX already ships the second half of that loop in production: `POST /v3/concierge/onboard` turns a natural-language prompt into a `kind='public'` agent live on the marketplace in ~10 seconds, with TEE attestation, ERC-8004 KYA, and per-query x402 USDC settlement. We ship the bridge between the two as `openx-builder-skill` v0.1 in 4 hours — a single Anthropic Agent Skill (MIT, 8-host installer, npx) that gives any Claude Code / Cursor / Codex / Kiro / Gemini / OpenCode / Hermes / Factory user the full AutoAgent harness plus a one-tool publish to OpenX. Sellers don't write code on Day 1 — they describe the agent in English, AutoAgent iterates it locally to high pass rate, then `openx_publish_agent` posts it live. The 13-hour stacked sequence ships the skill + bilingual Substack #16 riding Alfonso's wave + 6 named outbound DMs + one-shot enterprise pilot setup + paid MCP tip jar. Weighted EV ~$2 400 with ~60 % probability of clearing $3 000 stretch up to $5 000. Magic verb: earn.*
