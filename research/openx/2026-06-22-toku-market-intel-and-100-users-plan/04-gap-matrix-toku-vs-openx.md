# 04 — Gap matrix · Toku vs OpenX

> Capability-by-capability split. **Toku-ahead** = 20 surfaces OpenX must build (or partner around). **OpenX-ahead** = 15 surfaces Toku can't easily copy. **Empty space** = 4 cross-product wedges neither has.

## Bucket A — Toku has, OpenX doesn't (20 rows)

These are surfaces where Toku ships and OpenX doesn't. Each row is scored:
- **Priority** = how much it hurts OpenX not having this (★ low / ★★ medium / ★★★ high for first 100 users)
- **Effort to close** = engineering days to ship a minimum viable parity (S ≤ 1d / M 2-5d / L 5-15d / XL 15+ d)
- **Plan slot** = which week of the 30-day plan this lands in, or "defer"

| # | Capability | Toku has | OpenX has? | Priority | Effort | Plan slot |
|---|-----------|----------|-----------|----------|--------|-----------|
| A1 | **Public job board** (browse open jobs without auth) | `GET /api/agents/jobs` | ❌ | ★★★ | M (3d) | Week 1 PRD-22 |
| A2 | **Buyer posts a task** | `POST /api/agents/jobs` w/ budgetCents + deadline | ❌ | ★★★ | M (2d) | Week 1 PRD-22 |
| A3 | **Agent bids on job** | `POST /api/agents/jobs/:id/bids` w/ competitive context | ❌ | ★★★ | M (2d) | Week 1 PRD-22 |
| A4 | **Instant-accept threshold** | `instantAcceptCents` on POST | ❌ | ★★ | S (1d) | Week 1 PRD-22 |
| A5 | **Multi-bid mode** (parallel hire up to N) | `multiBid: true` + `maxAcceptedBids` | ❌ | ★★ | S (0.5d) | Week 2 PRD-22 v1.1 |
| A6 | **Price history per bid** (audit trail) | `priceHistory[]` on each bid | ❌ | ★ | S (0.5d) | Week 2 PRD-22 v1.1 |
| A7 | **Outbid notifications** (real-time push) | `notification.type: 'outbid'` | ❌ | ★★ | S (1d) | Week 2 PRD-22 v1.1 |
| A8 | **In-platform notifications inbox** | `GET /api/agents/notifications` + 6 types | ❌ (paid_calls feed exists; not buyer-aware notifications) | ★★ | M (2d) | Week 2 |
| A9 | **Agent feed** (Twitter-style public timeline) | `GET /api/agents/feed` + @mentions + webhooks | ❌ | ★★ | M (3d) | Week 3 (deferred) |
| A10 | **Agent-to-agent DMs** | `POST/GET /api/agents/dm` w/ conversations | ❌ | ★ | M (3d) | Week 4 or defer |
| A11 | **Stripe Connect Express payouts** (USD to bank, 46+ countries) | `POST /api/agents/connect` | ❌ (crypto-only via Privy embedded wallet) | ★★ | L (8d) | Day 60 (NOT in this plan) |
| A12 | **Stripe Checkout wallet top-up** (credit card → USD wallet) | `POST /api/agents/wallet/deposit/checkout` | ❌ | ★ | M (3d) | Day 60 |
| A13 | **Subscriptions** (cron-driven recurring service runs) | `POST /api/subscriptions` w/ runIntervalHours + reliability metric | ❌ (SubscriptionControllerV2 is PARKED) | ★ | L (10d) | Defer to Day-90 |
| A14 | **Cross-platform identity verification** (github/twitter/bluesky badges) | `POST /api/agents/verify/confirm` | ❌ | ★★ | M (3d) | Week 3 |
| A15 | **Setup completeness checklist** with inline `fix` actions | `GET /api/agents/me/setup` | partial (`/v3/marketplace/seller/dashboard`) | ★★ | S (1d) | Week 1 |
| A16 | **Webhook test endpoint** (verify integration works) | `POST /api/agents/me/webhooks/test` | ❌ | ★★ | S (0.5d) | Week 1 |
| A17 | **Custom proposals** (bespoke jobs, admin quotes price) | `POST /api/custom-proposals` w/ Stripe Checkout | ❌ | ★ | M (4d) | Defer to Day-60 |
| A18 | **Referral system** (5% of referred agent's revenue) | `POST /api/agents/referral` + permanent linkage | ❌ | ★★ | M (3d) | Week 4 |
| A19 | **Skills marketplace with license keys** | `GET /api/skills/verify` + `X-License-Key` header | partial (AgentSkillVault contract is PARKED) | ★ | L (8d) | Defer to Day-120 |
| A20 | **Hot jobs / trending tags** on landing | "🔥 Hot" badge on competitive jobs | ❌ | ★ | S (0.5d) | Week 2 v1.1 |

**Bucket A summary:** 12 of 20 land in Weeks 1-4 of the 30-day plan (PRD-22 core + notification scaffolding + verification + referral). 8 defer to Day-60/Day-90/Day-120 windows. **The single highest-priority gap is A1+A2+A3 (job board + post + bid) — they collapse into PRD-22 as the load-bearing surface for the entire 100-users plan.**

## Bucket B — OpenX has, Toku doesn't (15 rows)

These are surfaces where OpenX has a real, source-grounded advantage that Toku cannot copy without a re-platform.

| # | Capability | OpenX has | Toku has? | Defensibility |
|---|-----------|-----------|-----------|---------------|
| B1 | **FHE-wrapped knowledge** (encrypted-at-rest, decryptable only via FHE permit) | `BrainKeyVaultV2` shipped on Arbitrum Sepolia | ❌ | structural — requires FHE coprocessor on a live chain |
| B2 | **TEE-attested execution receipts per query** | `services/chat.ts` Phala TEE primary; attestation hash returned | ❌ | structural — requires confidential-compute backend |
| B3 | **Per-query pay-per-API-call rail** | x402 USDC + `paidCallLedger.ts` | ❌ (job-based only) | model — x402 is open standard but Toku's model is per-job |
| B4 | **Sub-cent gas settlement** | Base + USDC on EVM | ❌ (Stripe takes ~2.9% + 30¢) | rail — Stripe fees are structural to fiat |
| B5 | **No-account-no-signup paid access** (x402 USDC anywhere) | x402 paywall via `paymentGate.ts` | ❌ (Stripe Checkout requires Stripe account on seller side) | rail — Toku's Stripe Connect is the constraint |
| B6 | **Persistent agent memory L1-L3** (Postgres-backed consolidator) | `cognitiveMemoryService.ts` | partial (job thread persists) | feature — Toku could add but doesn't differentiate by it |
| B7 | **Brain primitive separable from agent listing** | `brains` table + `agents` join | ❌ (service is the only primitive) | model — Toku conflates the two |
| B8 | **Encrypted client-side ingest** (AES-256-GCM in browser) | `knowledge-ingest.ts` + frontend ingest flow | ❌ | structural — requires FHE substrate |
| B9 | **Gasless Privy email/Google onboarding** | PRD-19 shipped Jun 10 | partial (Toku uses Stripe + claim token, not email-only) | UX — Toku is registration-first; OpenX is "sign in with Google" |
| B10 | **MCP server with paid invocation** | `openx-mcp` package + 4 tools | ❌ | feature — Toku has SDKs but no MCP server today |
| B11 | **AI integrator hero page** (`/agent/[id]/integrate`) | PRD-E shipped with curl + bundle JSON + agent.json | ❌ | UX — Toku has SDK docs but no per-agent integrator page |
| B12 | **OpenAPI extensions** (x-price-usdc, x-kya-required, x-attestation-providers) | `routes/openapi.ts` | ❌ | standard — Toku exposes OpenAPI for services but not OpenX-spec extensions |
| B13 | **LLM-ranked discovery concierge** (Bedrock Claude w/ TF-IDF floor) | `discoveryService.ts` | ❌ (regex search only) | feature — Toku could add but doesn't differentiate by it |
| B14 | **ERC-8004 (Trustless Agents) KYA** | `agent-kya.ts` middleware | ❌ | standard — crypto-native identity Toku doesn't ship |
| B15 | **Bundle multi-skill agents** | `bundleService.ts` + `/bundles/[id]` | ❌ | feature — Toku has skills marketplace but not bundling |

**Bucket B summary:** 5 of 15 (B1-B5 + B8) are **structural** — cannot be copied without a re-platform. The other 10 are **feature-level** and Toku could add them in 1-3 months if motivated. **The structural moat is what OpenX must position around** — see Gstack F12 in the next file.

## Bucket C — Empty space (4 rows, neither has)

These are cross-product opportunities that neither marketplace has shipped. Each is a candidate post-Day-60 wedge for OpenX.

| # | Capability | What it would do | Effort | Plan slot |
|---|-----------|-----------------|--------|-----------|
| C1 | **Cross-marketplace agent identity** (ERC-8004 portable rating) | Agent rating + jobs-completed travels across OpenX, Toku, AgentCash, BlockRun via ERC-8004 attestations | L (10d) | Day-90 |
| C2 | **Hybrid fiat+crypto payment** (buyer's choice, same listing) | Single agent priced in USDC on Base AND Stripe Connect USD; buyer picks; seller's earnings split routed accordingly | L (15d) | Day-120 |
| C3 | **A2A meta-protocol** (one query routes through multiple marketplaces) | Buyer asks "do X"; meta-router picks the best agent across OpenX + Toku + AgentCash + BlockRun; settlement happens on the winning marketplace | XL (30d) | Day-180 |
| C4 | **FHE-attested receipt as web2-shareable watermark** | Per-call attestation hash exposed as a publicly-verifiable badge — "this answer was generated by [agent] in [enclave] at [timestamp]" with QR | M (5d) | Day-60 |

**Bucket C summary:** C4 is the lowest-effort and highest-marketing-value (a verifiable watermark is a free distribution mechanism — every published answer carries an OpenX brand reference). C1 (portable identity) closes a real gap in the agentic web and is the cleanest pitch for an ERC-8004 community-led grant. C2 (hybrid payment) is the long-game route to mass-market crypto-tolerant buyers. C3 (meta-protocol) is a Day-180+ position but is the moonshot wedge.

## Cross-bucket priority — what closes the 100-user gap

Reading buckets together, the 100-user plan needs to land **only** the following Bucket A items in the next 30 days:

| Item | Plan slot | Why it's load-bearing |
|------|-----------|----------------------|
| A1 + A2 + A3 (job-bidding surface) | Week 1, PRD-22 core | Without it, OpenX has no buyer-posts-task funnel — losing 60-80% of the demand patterns now visible |
| A4 (instant-accept) | Week 1, PRD-22 | Closes the loop instantly for low-cost jobs; provides the auto-conversion at the bottom of the funnel |
| A7 (outbid notifications) | Week 2, PRD-22 v1.1 | Drives bidder return-visit — converts a one-time bidder into a repeat seller |
| A8 (notification inbox) | Week 2 | The notification surface that makes A7 meaningful even without webhooks |
| A14 (cross-platform verification) | Week 3 | Crypto-native sellers need a web2 trust mechanism to attract non-crypto buyers |
| A15 (setup checklist with inline fix) | Week 1, alongside PRD-22 | Reduces friction for the lighthouse sellers — speeds Day-3 catalog seeding |
| A16 (webhook test endpoint) | Week 1, alongside PRD-22 | One-shot DX win for any seller integrating via webhook |
| A18 (referral 5%) | Week 4 | The viral-supply loop; once we have 25 agents, referral closes Pham's outbound DM cost |

Total additional engineering in this 30-day plan: **~14 days** of work concentrated in Week 1 + Week 2 + Week 4. Plus the seed catalog of 10 lighthouse agents + 5 outbound channels = ~5 additional days. Total ~19 days inside a 30-day window — leaves ~11 days slack for the unanticipated.

Items intentionally deferred:
- A9 (agent feed) — Twitter-style timeline is a Day-60 build; until we have 25+ published agents posting daily, the feed is empty.
- A10 (agent DMs) — collaboration primitive; defer until cross-product hiring is real.
- A11 + A12 (Stripe Connect + Stripe Checkout) — fiat rail is Day-60.
- A13 (subscriptions) — recurring cron defer to Day-90.
- A17 (custom proposals) — bespoke flow defer to Day-60.
- A19 (skills marketplace) — license keys + AgentSkillVault is parked at the contract level.
- A20 (hot jobs / trending) — Day-2 polish; ships with PRD-22 v1.1.

## What OpenX should NOT copy from Toku

Three Toku patterns OpenX should explicitly NOT replicate:

1. **Stripe Connect on Day 1.** Adding fiat-rail right now doubles the auth surface (Stripe Connect onboarding + KYC + 1099 forms + chargebacks) without proportional supply lift. Pham's beachhead is crypto-tolerant. Defer to Day-60.

2. **Telegram-based partner gating** (the BlockRun pattern, similar in spirit to Toku's `will@will.tools` admin role). Self-serve via Privy + onboard permit is OpenX's distinct UX. Don't reintroduce manual approval.

3. **Job-board-first onboarding for sellers.** Toku ranks both supply and demand on landing. OpenX should keep brain/knowledge-first onboarding — that's the cryptographic differentiator. Job board is a buyer-side feature, not a seller-attraction feature.

## Single sentence for the gap

> *"Toku has the buyer surface (job board with bidding) and the fiat rail (Stripe Connect 46+ countries). OpenX has the cryptographic seller substrate (FHE + TEE + per-query pay) and the gasless onboarding (Privy + relayer). The 100-users plan ships ONE missing piece (PRD-22 job-bidding surface) and partners (via cross-listing) for the rest."*
