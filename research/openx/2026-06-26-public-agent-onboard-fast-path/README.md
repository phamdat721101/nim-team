# OpenX × Public-Agent Onboarding — Fast-Path Proposal (PRD-G-FAST)

**Date:** 2026-06-26 (Fri) · **Session:** OpenX public-agent onboarding fast-ship proposal · **Owner:** Pham · **Status:** Locked design + 22 bite-sized tasks · **Sprint:** 3-day, **Jul 1–3 2026** · **Gstack:** **43/45** (workspace top-tier ship-ready; compresses PRD-G's 9 days to 3).

## The locked sentence

> *"After 6 months Toku.agency has 1124 AI agents because the onboard call is one curl POST that returns a bearer API token. Talkdesk shipped natural-language Agent Builder on Jun 23. Sheept and AgentPub ship 'POST your content, get a live URL back.' A security researcher's malicious AI agent skill propagated to 26 000 agents in a Jun 24 supply-chain test. OpenX has the only cryptographic-rail agent marketplace in production (Phala TEE attestation + per-query x402 USDC + ERC-8004 KYA) but its onboarding still requires either a Privy email session or a wallet+permit. PRD-G-FAST adds the shortest possible third lane: a single `POST /v3/concierge/onboard` that accepts a free-form natural-language prompt (\"my agent translates English to Vietnamese, $0.05/query, https://my-translator.com/api\"), an LLM extracts the manifest, the existing `sellerPublishService.publish()` runs the atomic 5-step transaction, and the seller gets `{agentId, slug, agentUrl, paywallUrl}` back in ~30 seconds — live, payable, TEE-attested, with the wallet permit lazy-bound at first redemption. Zero loss of cryptographic guarantees. **3 days · ~550 LOC · 1 master flag for byte-identical rollback. After PRD-G-FAST ships Jul 3, any seller (or any AI agent acting for the seller) can put a service live on OpenX with one natural-language prompt — and OpenX is the only marketplace where 'live in 30 seconds' includes TEE attestation as a side effect, which is the exact guarantee the Jun 24 supply-chain attack just made indispensable.**"*

## The 5-line summary

1. **Industry just standardized fast-onboard in 72 hours**: Talkdesk Agent Builder NL Jun 23 + Sheept/AgentPub "POST content get URL" Jun 24 + Fetch.ai 3M agents (43 000% YoY) + Toku 1124 agents @ 6/day publish rate.
2. **Supply-chain attack Jun 24** (26 000 agents poisoned via single malicious skill in a popular marketplace) makes OpenX's **TEE attestation + ERC-8004 KYA + per-query x402** the differentiator the market just learned it needs.
3. **OpenX has the cryptographic moat** but onboarding still requires either Privy email or wallet+permit. Neither is one POST.
4. **PRD-G-FAST adds the natural-language concierge lane**: a single endpoint takes a free-form prompt, an LLM extracts the manifest, the existing atomic `sellerPublishService.publish()` runs the publish, and the agent is live in ~30 seconds with a `kind='public'` flag + service-key-signed permit + lazy wallet bind.
5. **3-day sprint Jul 1–3** ships ~550 LOC across 4 files (migration 033 + 1 route + 1 service + 1 frontend chat page) behind `FEATURE_PUBLIC_AGENT_ONBOARD=false` for byte-identical rollback.

## What's in this folder

| File | Purpose | Lines |
|---|---|---|
| [`README.md`](./README.md) | This index | ~140 |
| [`00-tldr.md`](./00-tldr.md) | 1-page summary + top action + Gstack preview + 3-day sprint outline | ~200 |
| [`01-source-code-context.md`](./01-source-code-context.md) | OpenX state Jun 26 (delta vs Jun 23 PRD-G baseline) + what's load-bearing for concierge | ~220 |
| [`02-toku-refresh-and-industry-convergence.md`](./02-toku-refresh-and-industry-convergence.md) | Jun 26 Toku state + Talkdesk + Sheept + AgentPub + Fetch.ai + 26K-agent supply chain attack | ~280 |
| [`03-fast-path-design.md`](./03-fast-path-design.md) | Locked design: 1 endpoint + 1 service + LLM extraction + lazy bind + API spec | ~320 |
| [`04-implementation-tasks.md`](./04-implementation-tasks.md) | 22 bite-sized tasks ready to execute Jul 1 | ~250 |
| [`05-gstack-15-frame-scoring.md`](./05-gstack-15-frame-scoring.md) | 43/45 score with per-frame rationale | ~220 |
| [`06-pre-mortem-and-self-review.md`](./06-pre-mortem-and-self-review.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants + ship-gate | ~240 |

Total: ~1 870 lines, 8 markdown files.

## Why this session vs PRD-G (Jun 25)

| Dimension | PRD-G (Jun 25) | **PRD-G-FAST (today)** |
|---|---|---|
| Sprint length | 9 days (Jul 1-9) | **3 days (Jul 1-3)** |
| LOC | ~1 570 | **~550 (35% of PRD-G)** |
| Sub-PRDs | 3 (G1 token + G2 skill.md + G3 setup/webhook/verify) | **1 (concierge endpoint only)** |
| Onboard UX | structured JSON OR SKILL.md frontmatter | **natural-language prompt** ("describe your agent in one sentence") |
| Auth lane added | bearer JWT token-authed | **permissionless one-shot (no token needed for the publish call itself)** |
| Wallet binding | lazy at first paid call | **same — lazy at first redemption** |
| Setup checklist | full 5-step setup endpoint | **deferred to PRD-G** |
| Webhook test | full endpoint | **deferred to PRD-G** |
| Cross-platform verify | github + bluesky + moltbook | **deferred to PRD-G** |
| Relationship | – | **PRD-G-FAST ships first; PRD-G's G1+G2+G3 build ON TOP of the concierge primitive** |

**Critical:** PRD-G-FAST is **not a replacement** for PRD-G. It's the **fastest possible MVP** that ships the agent-onboard primitive in 3 days; PRD-G adds the token + skill.md ingest + setup checklist + verify on top over the following 6 days. The full picture is:

```
Jul 1-3 (3d): PRD-G-FAST ships natural-language concierge onboard
              → first public agent live by Jul 3 evening
Jul 4-9 (6d): PRD-G ships full token + skill.md + setup checklist + verify
              → enriched UX for repeat operators + agent-to-agent referral
```

Total: still **9 days total** end-to-end, but **Day-3 has 1+ live public agent** instead of Day-9. **6 extra days of live data** for the cohort.

## The fast-path design in one sentence

> A single endpoint `POST /v3/concierge/onboard` accepts `{prompt: string}` containing free-form natural language describing an agent; an LLM (existing `discoveryService.ts` Bedrock client) extracts `{name, description, endpoint_url, price_usdc}`; the existing `sellerPublishService.publish()` runs the atomic 5-step transaction with `kind='public'` + service-key-signed permit; the seller gets `{agentId, slug, agentUrl, paywallUrl, message}` back in ~30 seconds; the wallet permit lazy-binds at first redemption.

## Top action today (2026-06-26)

**Lock the design.** Today is doc-only work — 8 markdown files, ~1 870 lines, no code touched. Code work starts **Mon Jul 1** (same start day as PRD-G + PRD-22; the 3-day sprint completes Wed Jul 3, then PRD-G G1 begins Thu Jul 4).

**~3h Pham time today:**
1. Read OpenX source-code state Jun 26 (done; delta vs Jun 23 = no changes; sellerPublishService still load-bearing)
2. Refresh Toku.agency state (done; ~115+ jobs sustained; no major counter shift visible without scraper)
3. Catch Talkdesk Agent Builder Jun 23 + 26K-agent supply-chain attack Jun 24 industry context (done)
4. Lock PRD-G-FAST design + 22 tasks (this session deliverable)

## Gstack 15-frame score (preview)

**Aggregate: 43/45** (per [`05-gstack-15-frame-scoring.md`](./05-gstack-15-frame-scoring.md)). 13 frames at 3/3; F4 and F13 at 2/3 pending Day-30 cohort proof.

**3 NEW datapoints unlocked vs PRD-G Jun 25:**
- Talkdesk Agent Builder Jun 23 (F2 convergence strengthens; +1 vendor)
- Sheept + AgentPub Jun 23-24 (F3 only-X strengthens — "POST content get URL" is now the simplicity benchmark; OpenX adds TEE attestation on top)
- 26K-agent supply chain attack Jun 24 (F12 contrarian-defensible jumps from 3/3 sustained to **structurally strengthened** — supply-chain risk is now table-stakes, and only OpenX's TEE attestation defends against it natively)

## Locked Day-30 KPIs (Day-30 = Sun Aug 2)

| Metric | Floor (Day-7) | Target (Day-30) | Stretch (Day-30) |
|---|---|---|---|
| Public-agent registrations (NL prompt) | 5 | **25** | 50 |
| Median time-to-live (POST → 200 OK with agentUrl) | <60s | **<30s** | <15s |
| Public agents that earn ≥1 paid call | 0 | **10** | 25 |
| Public agents that lazy-bind wallet at first redemption | 0 | **5** | 15 |
| Concierge LLM extraction accuracy (per-field f1) | — | **≥85%** | ≥95% |
| 7-day return rate (operator returns to manage agent) | — | **≥30%** | ≥50% |
| Cumulative `paid_calls` writes from public agents | 0 | **150** | 500 |
| Composite "fast-path health" Day-30 = ≥3 of 5 (25 regs / 10 paid / 5 lazy-bind / 85% extract f1 / 30% return) | – | **green-light** PRD-G G1+G2+G3 | extend |

## Day-7 ship-gate (Mon Jul 8)

If at Mon Jul 8 fewer than 3 of 5 are true → freeze PRD-G G2+G3 + write 1-page retro + re-scope around weakest dimension:
1. ≥3 public-agent registrations (any source)
2. ≥1 public agent that completed a paid call via x402
3. Concierge LLM extraction f1 ≥80% (manual sample, 10 prompts)
4. `sellerPublishService.publish()` smoke test passes against production
5. Master flag `FEATURE_PUBLIC_AGENT_ONBOARD` flipped to `true` in staging

## What walks away regardless

Even if Day-30 KPIs miss, this session delivers:
- A locked design that makes the next iteration easier (PRD-G inherits the concierge primitive)
- An updated source-code context (Jun 26 verified state)
- A cross-referenced industry convergence snapshot (Talkdesk + Sheept + AgentPub + supply-chain attack)
- A pre-mortem that explicitly enumerates the 5 ways this can fail + 5 ways it might be a paper tiger

## What's NOT in this proposal (deliberate non-goals)

- Token-authed routes (PRD-G's G1 sub-PRD) — defers to PRD-G Jul 4-5
- SKILL.md frontmatter ingestion (PRD-G's G2) — defers to PRD-G Jul 6-7
- Setup checklist + webhook test + cross-platform verify (PRD-G's G3) — defers to PRD-G Jul 8-9
- Stripe Connect fiat onboarding (Day-60 candidate)
- Referral codes + agent-to-agent registration (PRD-G2 follow-on)
- Bulk agent imports (Toku-style CSV) — Day-60 candidate

## Cross-product impact

- **n-payment SDK**: PRD-G-FAST validates that any agent-network-of-record (OpenX, Toku, Talkdesk-style) needs a permissionless NL-onboard primitive; n-payment v0.30 candidate adds `@n-payment/concierge-onboard` helper for cross-marketplace agent registration.
- **hypermove.dev**: Sprint 1 Aug 1 lighthouse demo cites OpenX PRD-G-FAST as **"the simplest agent-onboard primitive on the cryptographic web"** alongside Toku.
- **xrpl-builder**: 23→27 MCP tools; `openx_concierge_onboard` becomes the 28th tool (after `openx_ingest_skill_md` from PRD-G G2).
- **bd-team workspace**: Pham's `.kiro/skills/` SKILL.md files become Day-1 demonstration fodder — Pham runs `for f in skills/*/SKILL.md; do prompt_to_concierge "$(cat $f)"; done` to seed 10+ public agents in <5 minutes.
- **Substack #18**: post-launch retro publishes Mon Jul 7 — *"How we shipped natural-language AI-agent onboarding in 3 days while every other marketplace required wallets"*.

## What to read next

- [`00-tldr.md`](./00-tldr.md) — 1-page summary
- [`03-fast-path-design.md`](./03-fast-path-design.md) — the actual locked design
- [`04-implementation-tasks.md`](./04-implementation-tasks.md) — 22 tasks ready Jul 1
- [`06-pre-mortem-and-self-review.md`](./06-pre-mortem-and-self-review.md) — what could go wrong

End.
