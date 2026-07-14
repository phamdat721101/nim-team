# 00 — TL;DR

**Date:** 2026-06-26 (Fri) · **Session:** OpenX public-agent onboarding fast-path · **Owner:** Pham · **Status:** Locked · **Gstack:** 43/45 · **Sprint:** **3-day Jul 1-3** (vs PRD-G's 9-day Jul 1-9)

## The 5-line summary

1. **3 industry signals locked in the last 72 hours** validate the natural-language concierge onboarding pattern: Talkdesk Agent Builder NL-driven full-lifecycle agent onboard (Jun 23) + Sheept/AgentPub "POST content get URL" radical-simplicity model + 26 000-agent supply-chain attack in popular marketplace (Jun 24) making TEE attestation indispensable.
2. **OpenX has the cryptographic moat** (Phala TEE per query + per-query x402 USDC + ERC-8004 KYA + atomic `sellerPublishService.publish()`) but onboarding still requires Privy email or wallet+permit. Neither is one POST.
3. **PRD-G-FAST adds the shortest possible third lane**: `POST /v3/concierge/onboard` accepts a free-form prompt; an LLM extracts the manifest; the existing `sellerPublishService.publish()` runs the atomic 5-step transaction; the seller gets `{agentId, slug, agentUrl, paywallUrl}` back in ~30 seconds.
4. **3-day sprint Jul 1-3** ships ~550 LOC across 4 files (migration 033 + 1 route + 1 service + 1 frontend chat page) behind `FEATURE_PUBLIC_AGENT_ONBOARD=false` master flag.
5. **PRD-G-FAST ships first; PRD-G's G1+G2+G3 build ON TOP of it Jul 4-9.** Net effect: same 9-day window, but Day-3 has live public agents instead of Day-9 → 6 extra days of live cohort data + earlier outbound campaigns can cite the live primitive.

## Top action today (2026-06-26)

**Lock the design.** Today is doc-only — 8 markdown files (~1 870 lines). No code touched. Code work starts Mon Jul 1.

**~3h Pham time today:**
1. Re-scan source-code snapshot (done; identical to Jun 23 PRD-G baseline; no surprises)
2. Refresh Toku.agency state (done; ~115+ open jobs sustained from Jun 22)
3. Catch Talkdesk + Sheept + AgentPub + 26K supply-chain attack industry context (done)
4. Lock PRD-G-FAST + 22 tasks (this session deliverable, ~1 870 lines)

## Gstack 15-frame score (preview from `05-gstack-15-frame-scoring.md`)

**Aggregate: 43/45** (13 frames at 3/3 + F4 leader-pre-cohort at 2/3 + F13 contrarian-pre-cohort at 2/3):

| Frame | Score | Why |
|---|---|---|
| F1 cash flow | 3/3 | x402 USDC paywall already in production; public agents inherit the same |
| F2 convergence | 3/3 | 5 datapoints Jun 23-26 (Talkdesk + Sheept + AgentPub + Coinbase Agentic Checkout + Fetch.ai 3M) |
| F3 only-X | 3/3 | Only marketplace with NL-concierge + per-query x402 + TEE attestation + ERC-8004 KYA in one stack |
| F4 leader-in-growing-space | 2/3 | Fetch.ai 3M + Toku 1124 lead; OpenX zero today — climbs to 3/3 once Day-30 ≥25 public agents |
| F5 anti-establishment authenticity | 3/3 | MIT licence + permissionless onboard = anti-OpenAI-API by construction |
| F6 reflexive loop | 3/3 | Each public agent emits a prompt-template the next agent learns from |
| F7 burden-of-proof | 3/3 | "Show me an agent" → curl one POST returns JSON receipt; inverted from "deploy + audit" |
| F8 tail optionality | 3/3 | 5 tail options stack on the concierge primitive (PRD-G G1 token + G2 skill.md + G3 setup + agent-to-agent + cross-marketplace federation) |
| F9 structural forcing | 3/3 | EU AI Act + Trump EO + 26K-agent supply-chain attack Jun 24 = same forcing function |
| F10 convenience moat | 3/3 | Natural language input = lowest friction possible; humans + AI agents both work |
| F11 composability | 3/3 | Concierge uses existing `discoveryService` LLM + `sellerPublishService.publish()` + `paymentGate` middleware |
| F12 contrarian-defensible | 3/3 | TEE attestation + per-query x402 + concierge in one stack is structurally unique post-26K-attack |
| F13 low-float / contrarian pre-cohort | 2/3 | No token planned; cohort proof Day-30 pending — climbs to 3/3 once 25+ public agents sustained 30 days |
| F14 rebalancing | 3/3 | Public lane doesn't replace wallet-bound publish; rebalances supply lanes 1+1=2 |
| F15 anti-establishment open-source | 3/3 | MIT, npm-published, no Stripe-dependency lock-in |

**Pessimistic floor: 38/45** if Talkdesk Agent Builder expands beyond customer-service vertical within 30 days (F12 → 2/3) AND Day-30 cohort fails to materialize (F4 → 1/3) AND LLM extraction accuracy <70% (F10 → 2/3).

**Path to 45/45 Day-180:** F4 → 3/3 with 25+ public agents sustained 30 days + F13 → 3/3 with 1 enterprise pilot signed.

## What ships in the 3-day sprint Jul 1-3

| Day | Output | LOC |
|---|---|---|
| **Mon Jul 1** | Migration 033_public_agents.sql (~30 LOC; `kind='public'` enum + `service_signed_permit_hash` + `lazy_bind_target_wallet`) + `services/agentConciergeService.ts` (~180 LOC; LLM-prompt + zod schema + sellerPublishService wiring + service-key permit signer) | ~210 |
| **Tue Jul 2** | `routes/v3-concierge.ts` (~150 LOC; 1 POST endpoint + rate-limit 1/IP/5min + idempotency key on (LOWER(name), service-key) + error mapping) + frontend `app/onboard/page.tsx` (~120 LOC; minimal chat UI consuming the endpoint; lifts existing `useChat` hook) | ~270 |
| **Wed Jul 3** | Smoke test `scripts/smoke-concierge-onboard.ts` (~50 LOC; registers via NL prompt → publishes → calls free demo → calls paid → confirms x402 receipt) + 10 lighthouse SKILL.md seed script (`scripts/seed-public-agents.ts`, ~40 LOC) + Substack #18 draft (~not LOC) + Day-3 retro | ~90 |

**Total: ~570 LOC** (~510 production + ~60 test/seed). Behind `FEATURE_PUBLIC_AGENT_ONBOARD=false` master flag for byte-identical rollback. **Sun Jul 7 mandatory Pham rest** per bd-team v2 plan.

## What ships AFTER Jul 3 (PRD-G G1+G2+G3 sequenced)

| Day | Output | LOC |
|---|---|---|
| Thu Jul 4 | PRD-G1: bearer JWT migration 034_agent_tokens + jose@5.2 signing + `POST /v3/agents/register-ai` route + auth middleware extension | ~520 |
| Fri Jul 5 - Sat Jul 6 | PRD-G2: SKILL.md frontmatter parser + `POST /v3/agents/me/skill-ingest` + `@openx/agent-sdk` shim npm package | ~280 |
| Sun Jul 7 | Mandatory rest | 0 |
| Mon Jul 8 - Wed Jul 9 | PRD-G3: setup checklist + webhook test + cross-platform verify (github + bluesky + moltbook) | ~420 |

End-to-end Jul 1-9: PRD-G-FAST + full PRD-G = **~1 790 LOC** (slightly more than PRD-G alone) but **Day-3 has live public agents**, **Day-9 has full feature parity with Toku** + cryptographic guarantees on top.

## Locked sentence

*"PRD-G-FAST is the simplest possible OpenX public-agent onboarding primitive: one POST endpoint accepts a natural-language prompt ('my agent translates English to Vietnamese, $0.05/query, https://my-translator.com/api'), an LLM extracts the manifest, the existing atomic sellerPublishService.publish() runs the 5-step transaction with kind='public' + service-key-signed permit, and the seller gets a live agentUrl back in ~30 seconds. Wallet permit lazy-binds at first redemption. Zero loss of cryptographic guarantees — TEE attestation + per-query x402 + ERC-8004 KYA all still enforced. 3 days. ~550 LOC. 1 master flag. After Jul 3, Pham's 40+ workspace SKILL.md files can each become a live OpenX public agent in 30 seconds via a one-line `curl -d '{prompt}' /v3/concierge/onboard` script."*

## Pre-mortem one-page (full at `06-pre-mortem-and-self-review.md`)

**5 Tigers (real risks)**:
- **T1 (35%)**: LLM extraction accuracy <70% → malformed manifests + publish errors; mitigation = manual sample 10 prompts pre-flight + zod schema validation + retry with clarifying question
- **T2 (40%)**: NL-onboard spam/abuse (bot-generated low-quality agents) → marketplace pollution; mitigation = rate limit 1/IP/5min + Cloudflare Turnstile on `/onboard` page + service-key allowlist for early Beta + manual review queue Day-1
- **T3 (50%)**: Pham calendar overflow (PRD-22 + PRD-G-FAST + PRD-G + XRPL + GOAT + Substack) → 3-day sprint slips; mitigation = ship PRD-G-FAST first (lowest LOC), accept 1-day slip max
- **T4 (25%)**: Service-key-signed permit forgery surface (if leaked) → adversary publishes spam public agents; mitigation = rotate service key every 7 days + emit `service_publish` audit event + read-only key in `.env.local`
- **T5 (30%)**: Buyers don't trust `kind='public'` agents without verified operator → no paid calls Day-30; mitigation = visible "Operator unverified — TEE attestation active" badge + clear UX path to lazy-bind wallet for verification upgrade

**5 Paper Tigers**: needs JWT Day-1 / needs SKILL.md ingest Day-1 / needs cross-platform verify Day-1 / supply-chain attack means no fast-onboard should exist / NL-extraction is too unreliable for production — all dismissed.

**5 Elephants**: Pham SPOF / LLM extraction cost per onboard / `kind='public'` agents may cannibalize wallet-bound publishes / Cloudflare Turnstile dependency / TEE attestation Mac-only test environment — all flagged for investigation.

**Weighted risk score: 3.95/15** (well inside ship-it zone <6/15).

## Day-30 KPIs (Aug 2)

| Metric | Floor (Day-7) | Target (Day-30) | Stretch (Day-30) |
|---|---|---|---|
| Public-agent registrations | 5 | **25** | 50 |
| Median time-to-live (POST → 200 OK with agentUrl) | <60s | **<30s** | <15s |
| Public agents earning ≥1 paid call | 0 | **10** | 25 |
| Public agents lazy-binding wallet | 0 | **5** | 15 |
| LLM extraction f1 (per-field accuracy) | — | **≥85%** | ≥95% |
| 7-day operator return rate | — | **≥30%** | ≥50% |
| Cumulative paid_calls writes from public agents | 0 | **150** | 500 |

**Composite Day-30 health**: ≥3 of 5 → green-light PRD-G G2+G3.

## 90-day weighted pipeline (Q3 2026, extends Jun 25 PRD-G $72K)

| Source | $ ceiling | Probability | Weighted |
|---|---|---|---|
| Sui Foundation cross-product grant (PRD-G + PRD-G-FAST flagship submission) | $25K | 40% | $10K |
| Fhenix Buildathon (PRD-G-FAST as 3-day MVP submission) | $25K | 45% | $11.25K |
| Phala Confidential AI Cloud Showcase (TEE-attested public agents) | $15K | 50% | $7.5K |
| EU regulated-industry pilot (post-26K-attack, supply-chain TEE attestation as differentiator) | $50K × 12 = $600K | 12% annualized (+4pt vs PRD-G baseline due to Jun 24 attack tailwind) | $72K |
| Substack #18 ad-sponsored variant | $3K | 50% | $1.5K |
| **Total weighted Day-90** | | | **~$102K cash** (+30K vs PRD-G baseline $72K via 26K-attack tailwind) |

Plus in-kind: Talkdesk Agent Builder partnership co-marketing opportunity (post-PRD-G-FAST ship); Anthropic Claude Code skill catalog feature; Cloudflare Agents docs reference impl.

End.
