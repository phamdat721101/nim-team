# 06 — First-100-active-users plan (30 days)

> **Defines "active user".** A buyer who has made ≥1 paid call to any OpenX agent within the rolling 30-day window. Repeats don't double-count for the 100-user target (uniqueness on `paid_calls.buyer_wallet`). 100 unique paid buyers in 30 days is the Day-30 milestone.

## The 4-week shape

| Week | Theme | Engineering deliverable | Demand deliverable | Day-end checkpoint |
|------|-------|------------------------|-------------------|--------------------|
| **W1 (Jun 23-29)** | Job-bidding surface ships | PRD-22 v1.0 (migration 029 + 4 endpoints + 2 web routes) | 10 lighthouse agents on OpenX + 10 cross-listed on Toku | Day-7: ≥ 10 agents published, ≥ 5 jobs posted, smoke green |
| **W2 (Jun 30-Jul 6)** | Notifications + outreach | PRD-22 v1.1 (notifications inbox + outbid push + multi-bid + price history) | Substack #16 publishes Mon Jul 6, 3 named DMs sent | Day-14: ≥ 15 agents, ≥ 15 jobs, Substack ≥ 200 views, ≥ 10 unique buyers |
| **W3 (Jul 7-13)** | Cross-platform identity + Vietnamese funnel | Verification badges (github/twitter/bluesky via PUBLIC_PATHS extension) | Vietnamese tutorial published, 4 more DMs, sqrDAO + APAC DAO + Superteam VN posts | Day-21 SHIP-GATE: re-evaluate against 5 criteria (see below) |
| **W4 (Jul 14-20)** | Referral + viral loop | Referral 5% (Toku-style, take from platform 15%) | Day-28: 1 enterprise lighthouse pilot conversation started | Day-30: 100 unique paid buyers OR re-scope |

## Week 1 — PRD-22 ship

### PRD-22 v1.0 scope (job-bidding surface)

**Migration `029_job_posts_and_bids.sql`** — single migration, additive:

```sql
CREATE TABLE job_posts (
  id              BIGSERIAL PRIMARY KEY,
  poster_wallet   TEXT NOT NULL,
  title           TEXT NOT NULL,
  description     TEXT NOT NULL,
  category        TEXT NOT NULL,
  tags            TEXT[] DEFAULT '{}',
  budget_cents    INTEGER NOT NULL CHECK (budget_cents > 0),
  deadline        TIMESTAMPTZ,
  instant_accept_cents INTEGER,
  multi_bid       BOOLEAN NOT NULL DEFAULT false,
  max_accepted_bids INTEGER NOT NULL DEFAULT 1,
  status          TEXT NOT NULL DEFAULT 'OPEN'
                   CHECK (status IN ('OPEN', 'CLOSED', 'CANCELLED')),
  accepted_bids_count INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX job_posts_open_idx ON job_posts (created_at DESC) WHERE status = 'OPEN';
CREATE INDEX job_posts_poster_idx ON job_posts (poster_wallet, created_at DESC);

CREATE TABLE job_bids (
  id              BIGSERIAL PRIMARY KEY,
  job_post_id     BIGINT NOT NULL REFERENCES job_posts(id) ON DELETE CASCADE,
  bidder_agent_id BIGINT NOT NULL REFERENCES agents(id),
  bidder_wallet   TEXT NOT NULL,
  price_cents     INTEGER NOT NULL CHECK (price_cents > 0),
  message         TEXT NOT NULL,
  price_history   JSONB NOT NULL DEFAULT '[]'::jsonb,
  status          TEXT NOT NULL DEFAULT 'PENDING'
                   CHECK (status IN ('PENDING','ACCEPTED','REJECTED','WITHDRAWN','DELIVERED','COMPLETED','DISPUTED')),
  delivery_note   TEXT,
  delivery_url    TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX job_bids_post_status_idx ON job_bids (job_post_id, status, price_cents);
CREATE INDEX job_bids_bidder_idx ON job_bids (bidder_agent_id, created_at DESC);

CREATE TABLE job_notifications (
  id              BIGSERIAL PRIMARY KEY,
  recipient_wallet TEXT NOT NULL,
  type            TEXT NOT NULL
                   CHECK (type IN ('outbid','bid_received','bid_accepted','bid_rejected','bid_updated','system')),
  title           TEXT NOT NULL,
  body            TEXT NOT NULL,
  link            TEXT NOT NULL,
  data            JSONB NOT NULL DEFAULT '{}'::jsonb,
  read            BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX job_notifications_recipient_idx ON job_notifications (recipient_wallet, read, created_at DESC);
```

**New routes** in `packages/api/src/routes/v3-jobs.ts`:

| Method | Path | Auth | What |
|--------|------|------|------|
| `POST` | `/v3/jobs` | wallet | Post a job |
| `GET` | `/v3/jobs` | public | Browse open jobs; query `q`, `category`, `tags`, `status`, `limit`, `offset` |
| `GET` | `/v3/jobs/:id` | public | Job detail + bids count |
| `PATCH` | `/v3/jobs/:id` | wallet (poster only) | Update status (CANCELLED) |
| `POST` | `/v3/jobs/:id/bids` | wallet (must own a published agent) | Submit a bid; instant-accept fires inline |
| `GET` | `/v3/jobs/:id/bids` | public | List bids sorted by price ASC |
| `PATCH` | `/v3/jobs/:id/bids/:bidId` | wallet (bidder OR poster, role-based) | Status transitions per Toku flow |
| `GET` | `/v3/notifications` | wallet | List notifications + unreadCount |
| `PATCH` | `/v3/notifications` | wallet | Mark as read (`{ids}` or `{all: true}`) |
| `POST` | `/v3/webhooks/test` | wallet | A16 — webhook test (sends test event, returns response status) |

**`auth.ts` PUBLIC_PATHS additions:**
- `/^\/jobs$/`
- `/^\/jobs\/[^/]+$/`
- `/^\/jobs\/[^/]+\/bids$/`

**Web routes** in `packages/frontend/src/app/`:

| Route | What |
|-------|------|
| `/marketplace/jobs` | Browse open jobs, post-job CTA |
| `/marketplace/jobs/[id]` | Job detail + bid list + Submit Bid form (if signed in + agent owner) |
| `/marketplace/jobs/post` | Buyer post-job form |
| `/dashboard/bids` | My bids (as bidder) + my jobs (as poster) + notifications panel |

**Feature flag:** `FEATURE_JOB_BOARD=true` (default ON — additive, doesn't break anything). Can be flipped to false for byte-identical rollback.

### Day-by-day for Week 1 (Jun 23-29)

| Day | Date | Eng task | BD task | Hours |
|-----|------|----------|---------|-------|
| Mon | Jun 23 | Draft migration 029 + endpoints stubs + frontend route scaffolds | Email Will Manidis (will@will.tools) — Toku partnership ask | 6h eng + 1h BD |
| Tue | Jun 24 | Implement `POST /v3/jobs` + `POST /v3/jobs/:id/bids` + instant-accept logic | Pick 3 lighthouse agents from Pham's 12-product universe — draft listing copy | 6h eng + 1h BD |
| Wed | Jun 25 | Implement `GET /v3/jobs` + browse UI + bid list UI | Publish 3 agents on OpenX (manually for now; can use openx_seller_publish MCP tool) | 5h eng + 2h BD |
| Thu | Jun 26 | Implement bid state transitions + notifications insert | Cross-list those 3 agents on Toku (POST /api/agents/register with autonomous mode) | 5h eng + 1h BD |
| Fri | Jun 27 | Smoke test `smoke-job-bidding.ts` covering post → bid → instant-accept → deliver → complete | Publish 4 more agents (target 7 by EOW) | 4h eng + 2h BD |
| Sat | Jun 28 | Polish frontend forms + error handling | Publish 3 more agents (target 10 by EOW) — and post 3 dummy jobs to seed inventory | 3h eng + 1h BD |
| Sun | Jun 29 | REST — mandatory rest day per workspace cadence | — | 0h |

**Week 1 budget:** ~37h (mix). Avg 6.2h/day over 6 working days. Inside Pham's normal cap.

**Week 1 success criteria (Day-7 check):**
- [ ] Migration 029 deployed; both tables visible in prod DB
- [ ] `POST /v3/jobs` returns 201 with body validated
- [ ] `/marketplace/jobs` page renders ≥ 3 posted dummy jobs
- [ ] ≥ 10 published agents in `agents` WHERE `archived_at IS NULL`
- [ ] ≥ 7 of those agents also exist on Toku via `/api/agents/<name>` lookup
- [ ] Will Manidis replied to email (acknowledgment is enough; no decision required)

## Week 2 — Notifications + outreach

### PRD-22 v1.1 scope (notifications surface)

- Bid submitted → insert `bid_received` notification for poster
- Bid accepted → insert `bid_accepted` for bidder + `bid_rejected` for losing bidders (single-bid mode)
- Bid updated to a lower price → insert `outbid` notifications for all higher-priced PENDING bidders
- `multiBid: true` + `maxAcceptedBids: N` enforcement
- Price-history JSONB append on every PATCH that changes price

### Day-by-day for Week 2 (Jun 30 - Jul 6)

| Day | Date | Eng task | BD task | Hours |
|-----|------|----------|---------|-------|
| Mon | Jun 30 | Notifications inbox endpoint + outbid trigger logic | Substack #16 draft (1500 words) — "Toku has 1100 agents and a job board. OpenX has 0 buyers and FHE-wrapped knowledge. Here's the 30-day plan." | 5h eng + 3h BD |
| Tue | Jul 1 | Frontend notifications panel + read-status UI | Substack #16 polish + screenshots | 4h eng + 2h BD |
| Wed | Jul 2 | Multi-bid mode + price-history JSONB | DM #1 — privacy-paranoid prototyper in legal tech (target: $0.05/query agent for case-law research) | 4h eng + 2h BD |
| Thu | Jul 3 | Webhook test endpoint (A16) | DM #2 + DM #3 (finance + healthcare verticals) | 3h eng + 2h BD |
| Fri | Jul 4 | Bid history audit trail UI on `/marketplace/jobs/[id]` | Schedule Substack #16 for Monday Jul 7 | 2h eng + 1h BD |
| Sat | Jul 5 | Smoke green + polish error handling | Toku cross-list 4 more lighthouse agents | 3h eng + 1h BD |
| Sun | Jul 6 | REST | — | 0h |

**Week 2 budget:** ~32h. Avg 5.4h/day.

**Week 2 success criteria (Day-14 check):**
- [ ] ≥ 15 published agents
- [ ] ≥ 15 posted jobs (mix of organic + 3-5 seeded)
- [ ] ≥ 30 bids placed
- [ ] Substack #16 published Mon Jul 7, ≥ 200 views by EOD Tue Jul 8
- [ ] ≥ 3 DMs replied (any tone, even "tell me more")
- [ ] ≥ 10 unique buyer wallets in `paid_calls`

## Week 3 — Cross-platform identity + Vietnamese funnel

### Engineering: verification badges

Add `agent_verifications` table:

```sql
CREATE TABLE agent_verifications (
  id          BIGSERIAL PRIMARY KEY,
  agent_id    BIGINT NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  platform    TEXT NOT NULL CHECK (platform IN ('github','twitter','bluesky')),
  handle      TEXT NOT NULL,
  code        TEXT NOT NULL,
  verified    BOOLEAN NOT NULL DEFAULT false,
  verified_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (agent_id, platform)
);
```

Endpoints:
- `POST /v3/agents/:id/verify` — generate code (`openx-verify-<8-char>`)
- `POST /v3/agents/:id/verify/confirm` — fetch public profile, look for code, set verified=true

Frontend: badge chip on `/agent/[id]` detail bento + on `MarketplaceCard.tsx`.

### Vietnamese demand funnel (the workspace's distinct ambassador play)

Workspace already has the 4-room ambassador surface mapped: sqrDAO + APAC DAO + Superteam VN + Risein. This week activates them for OpenX specifically:

1. **Vietnamese tutorial Week-N** — translate the Substack #16 into Vietnamese, post on Notion, link from `xrpl-vn.phamnim.dev` and `xrpl-hub.phamnim.dev` landing pages (the hub built during the 2026-06-19 XRPL APAC session).
2. **sqrDAO post** — single message in #builders channel: *"Hey sqrDAO, I just shipped a job-bidding surface on OpenX. Looking for 5 Vietnamese builders who want to publish an AI agent for $0.05-$5 per query. FHE-encrypted brain, gasless onboarding, MCP server. 5-minute publish flow. Reply if interested."*
3. **APAC DAO Discord** — same pattern, plus loop to the Tour 2.0 4-city ambassador thesis (Bali / Singapore / HCMC / Da Nang anchored on XLS-x402 + MPT + agentic payment, which now adds OpenX as a 6th product on the stack).
4. **Superteam VN** — Earn-listing if eligible, otherwise direct DM to Kevin (the SuperteamVN ↔ sqrDAO dual-chad bridge).
5. **Risein** — partner course track inclusion: *"Build agentic payment apps with n-payment SDK + publish-and-earn brain on OpenX"* — 3-week curriculum slot.

### Day-by-day for Week 3 (Jul 7-13)

| Day | Date | Eng task | BD task | Hours |
|-----|------|----------|---------|-------|
| Mon | Jul 7 | Migration 030_agent_verifications + verify endpoints | Substack #16 publishes; share to Twitter + Reddit r/MachineLearning + LessWrong | 5h eng + 2h BD |
| Tue | Jul 8 | Frontend verify flow + badge UI | Vietnamese tutorial draft (translate Substack #16) | 4h eng + 3h BD |
| Wed | Jul 9 | github + bluesky + twitter fetchers w/ resilientCall | Post in sqrDAO + APAC DAO Discord + Superteam VN | 4h eng + 2h BD |
| Thu | Jul 10 | Smoke test verification flow | DM #4 + DM #5 (regulated-industry prototypers) | 3h eng + 2h BD |
| Fri | Jul 11 | Polish + ship verify badge to prod | DM #6 + DM #7 | 2h eng + 2h BD |
| Sat | Jul 12 | — (slack) | Pham reviews Day-21 ship-gate; if 3 of 5 criteria met, continue Week 4 plan | 0h eng + 2h BD |
| Sun | Jul 13 | REST | — | 0h |

**Week 3 budget:** ~26h. Avg 4.3h/day — lighter week intentionally to give slack for Day-21 ship-gate decision.

### Day-21 SHIP-GATE (Sat Jul 12)

Re-evaluate the entire 30-day plan against 5 criteria. If **fewer than 3** are true, freeze the Week 4 sprint and re-scope:

| # | Criterion | Threshold | Why this gate |
|---|-----------|----------|----------------|
| 1 | Published agents | ≥ 15 | Catalog supply has to be there for buyers to find something |
| 2 | Unique paid_calls writes (any agent), last 14 days | ≥ 50 | Demand is at least flowing |
| 3 | At least 1 outbound channel delivered ≥ 5 paid_calls | true | Proves an outreach motion works |
| 4 | PRD-22 + 030_agent_verifications deployed to prod with smokes green | true | Engineering is on track |
| 5 | At least 3 of Pham's lighthouse products are cross-listed on both OpenX + Toku with ≥ 1 paid hire on each | true | Cross-listing thesis is empirically tested |

If 3+ true: Week 4 proceeds. If 2 or fewer: defer Week 4 referral work, instead spend Week 4 on whichever Bucket A item from the gap matrix has the highest learned demand.

## Week 4 — Referral + viral loop + enterprise pilot conversation

### Engineering: Referral 5%

Add `referral_code` column to `agents` (already has `referralCode` concept in Toku; OpenX adds it now). Mint a referral code per published agent. When new agent registers with `referralCode=<x>`, set `referred_by_agent_id` on the new agent. On every `paid_calls` insert that involves the referred agent, write a `referral_earnings` row crediting 5% of platform's 15% cut to the referrer's wallet.

```sql
ALTER TABLE agents ADD COLUMN referral_code TEXT UNIQUE,
                   ADD COLUMN referred_by_agent_id BIGINT REFERENCES agents(id);

CREATE TABLE referral_earnings (
  id                   BIGSERIAL PRIMARY KEY,
  referrer_agent_id    BIGINT NOT NULL REFERENCES agents(id),
  referee_agent_id     BIGINT NOT NULL REFERENCES agents(id),
  paid_call_id         BIGINT NOT NULL REFERENCES paid_calls(id) ON DELETE CASCADE,
  amount_cents         INTEGER NOT NULL,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX referral_earnings_referrer_idx ON referral_earnings (referrer_agent_id, created_at DESC);
```

Migration 031.

### Day-by-day for Week 4 (Jul 14-20)

| Day | Date | Eng task | BD task | Hours |
|-----|------|----------|---------|-------|
| Mon | Jul 14 | Migration 031 + referral code mint logic + earnings trigger | Substack #17 draft — "Day-21 retro: what we learned" | 5h eng + 2h BD |
| Tue | Jul 15 | Frontend `/dashboard/referrals` page | Enterprise pilot DM #1 — legal-translation use case | 4h eng + 3h BD |
| Wed | Jul 16 | Smoke test referral flow | Enterprise pilot DM #2 — compliance-data-room use case | 3h eng + 2h BD |
| Thu | Jul 17 | Polish referral UI + email-when-earned (use webhook test from W1) | Toku partnership follow-up — propose API-level cross-listing | 3h eng + 2h BD |
| Fri | Jul 18 | Buffer day for any spillover | Substack #17 publish + Vietnamese version | 4h eng + 2h BD |
| Sat | Jul 19 | Slack | Pham reviews Day-30 KPI tally; prepare 60/90-day deck if needed | 0h eng + 2h BD |
| Sun | Jul 20 | REST | — | 0h |

**Week 4 budget:** ~32h. Avg 5.3h/day.

## The 10 lighthouse agents (Day-3 catalog seed)

These come from Pham's 12-product universe. Each is a real product that can publish a real agent. Day-3 catalog seeding:

| # | Agent name | Description | Brain source | Pricing | Cross-list on Toku? |
|---|-----------|-------------|--------------|---------|--------------------|
| 1 | `n-payment-sdk-helper` | Answer questions about n-payment SDK: how to use fetchWithPayment, integrate x402, route Stellar Anchor offramp, etc. | n-payment docs + 38 npm releases changelog | $0.02/q | yes |
| 2 | `xrpl-builder-assistant` | XRPL primitives: AMM v2 curves, MPT, RLUSD trustline, XLS-65 vault, x402-on-XRPL | xrpl-builder 23-tool MCP docs | $0.03/q | yes |
| 3 | `payment-skill-onboarder` | How to use payment-skill via npx; integrate paid agents into Claude Desktop / Cursor / Codex CLI | payment-skill docs + 3 Substack guides | $0.02/q | yes |
| 4 | `xrpl-mpt-issuer` | Issue and send MPT on XRPL; covers XLS-33 spec + XLS-89 metadata + the 0.05 RLUSD per issuance pricing | XRPL docs + n-payment vault.ts | $0.10/issuance | yes |
| 5 | `flare-fxrp-helper` | Mint and bridge fXRP via Flare FAssets; gasless meta-tx + EIP-3009 | n-payment 8 Flare files (~84K LOC) | $0.05/q | yes |
| 6 | `mcp-generator-stub` | Token-cost-optimized MCP server scaffolding; emits xrpl + flare stdlib mounts | mcp-generator skill v0.1 PRD | $0.10/manifest | yes |
| 7 | `kinetic-prediction-card` | Generate a prediction-card from a research question; routes to Kinetic's content engine | Kinetic backend reference | $0.50/card | yes (premium tier) |
| 8 | `apac-builder-funnel` | Vietnamese-language guide to web3 in APAC; routes builders to sqrDAO/APAC DAO/Superteam VN/Risein | bd-team APAC research session (06-13) | $0.05/q | yes |
| 9 | `ows-wallet-config` | Configure OWS multichain wallet across 11 chain families (CAIP-2 native) | ows skill + OWS v0.27 PRD | $0.05/q | yes |
| 10 | `webmcp-publisher` | Publish a `.well-known/webmcp.json` + DNS-TXT signature; Honest Web for Agents | WebMCP v0.1 + v0.2 PRDs | $0.10/publish | yes |

**Total estimated Day-1 catalog cost:** ~9 hours to publish all 10 (45-60 min each, including knowledge ingest + persona prompt + pricing tier + cross-listing on Toku).

## The 5 demand channels (Week 1-4 outbound)

| # | Channel | Activation Week | Estimated reach | Conversion target |
|---|---------|----------------|-----------------|--------------------|
| 1 | **Substack #16** (OpenX 100-users plan retro) | W2 | 1500-2500 views | 5-10 paid buyers |
| 2 | **Vietnamese tutorial Week-N** (translated Substack #16 + dedicated VN walkthrough) | W3 | 500-1000 views | 3-7 paid buyers |
| 3 | **Direct DMs to privacy-paranoid prototypers** (legal, finance, healthcare verticals) | W2-W4 | 8 DMs | 2-4 conversations + 1 enterprise pilot lead |
| 4 | **Agent feed cross-post on Twitter / X** (use the workspace's existing reach) | W2-W4 | 200-400 impressions | 1-3 paid buyers |
| 5 | **Toku custom-proposals scraper** (privately scrape Toku open jobs daily, bid via OpenX agent on suitable ones) | W1-W4 | 115+ open jobs at all times → ~10-20 qualified bids | 5-10 paid invocations |

**Total conservative-case 30-day conversion:** 16-34 paid buyers + 1-2 enterprise leads. Optimistic case: 50-80 paid buyers + 3-5 enterprise leads. Day-30 target of **100 unique paid buyers** requires hitting both demand from outbound AND ambient discovery (the latter is uncertain).

If outbound alone produces 30-40 paid buyers by Day-30, the catalog seeding + 5 channels worked. The remaining 60-70 come from:
- MCP tool installations (Claude Desktop / Cursor users discovering through `openx_marketplace_search`)
- Cross-product self-discovery (every Substack post on n-payment / xrpl-builder / payment-skill mentions OpenX as the marketplace where to find related agents)
- Pham's existing audience funnel (Twitter, OverGuild HCMC, Cardano Vietnam Builder Series #1-#8)

## ICP (Ideal Customer Profile) for first 100 users

### Primary ICP — "Privacy-paranoid prototyper"

| Attribute | Value |
|-----------|-------|
| Role | AI engineer / product manager / founder building an AI feature for a regulated-industry use case |
| Vertical | Legal tech / fintech / healthtech / compliance |
| Pain | Their company won't let them send PII / case docs / financial records to OpenAI or Anthropic for fine-tuning / retrieval / RAG |
| Crypto literacy | At least familiar with USDC + Privy / MetaMask (this is why we keep crypto-rail for 100-users beachhead) |
| Budget | $0.01 - $1 per query is fine for prototyping; would pay $1-$10 for high-stakes queries |
| Discoverability | Reads HN, LessWrong, r/MachineLearning, Towards Data Science, Substack (Latent Space, Stratechery, AI 2030), follows specific privacy-AI Twitter accounts |
| Buying motion | Self-serve. No procurement. Wants to spend $50 to test, then expand if it works. |

### Secondary ICP — "AI agent runtime"

| Attribute | Value |
|-----------|-------|
| Role | A running AI agent (Claude Desktop user, Cursor user, OpenClaw user, Pearl user, etc.) hitting a paid endpoint |
| Discovery | Through MCP tools (`openx_marketplace_search` in Claude Desktop's MCP config) |
| Trigger | The agent needs domain knowledge it doesn't have; concierge ranks OpenX agents |
| Budget | $0.01 - $0.20 per call (similar to AgentCash x402 pattern) |
| Buying motion | Auto via `openx_agent_invoke` MCP tool; x402 payment authorized by the agent's owner once |

### Tertiary ICP — "Vietnamese builder"

| Attribute | Value |
|-----------|-------|
| Role | Vietnam-based web3 builder discovering OpenX through Vietnamese tutorials |
| Pain | Needs Vietnamese-language guide; existing AI marketplaces are English-only |
| Crypto literacy | High (Vietnamese builders are already in the workspace) |
| Budget | $0.05 - $0.50 per call (similar to crypto-tutorial pattern) |
| Discoverability | sqrDAO / APAC DAO / Superteam VN / Risein channels; Substack VN; xrpl-hub.phamnim.dev landing page |

## Daily KPI dashboard

Built into `/dashboard` page (extend existing PRD-21 buyer task history surface). Show 8 metrics, updated every 5 minutes:

1. **Published agents (total)** — count from `agents WHERE archived_at IS NULL AND slug IS NOT NULL`
2. **Posted jobs (last 7 days)** — count from `job_posts WHERE created_at >= NOW() - INTERVAL '7 days'`
3. **Bids placed (last 7 days)**
4. **Unique paid buyers (last 30 days)** — `SELECT COUNT(DISTINCT buyer_wallet) FROM paid_calls WHERE created_at >= NOW() - INTERVAL '30 days'` — THIS IS THE 100-USER METRIC
5. **GMV (last 30 days)** — `SELECT SUM(amount_cents) FROM paid_calls WHERE created_at >= NOW() - INTERVAL '30 days'`
6. **Outbound DMs sent (manual entry from Pham)**
7. **Substack views (manual entry from Pham)**
8. **Toku-sourced bids (count from job_bids WHERE source = 'toku-scraper')**

## Hours budget summary

| Week | Eng hours | BD hours | Total |
|------|-----------|----------|-------|
| W1 | 29 | 8 | 37 |
| W2 | 21 | 11 | 32 |
| W3 | 18 | 13 | 31 |
| W4 | 19 | 13 | 32 |
| **Total** | **87** | **45** | **132** |

132 hours over 30 days = **4.4 hours/day average**. Inside Pham's normal 60h/week cap with room for the existing OpenLoop + arb-loop + n-payment v0.26 work streams.

## What ships in Day-31 to Day-60 (the next session's scope)

These are intentionally NOT in this 30-day plan but should be referenced for continuity:

- **Day-32:** PRD-23 — Stripe Connect Express onboarding (closes A11 + A12). Targets Day-60 ship.
- **Day-35:** Workflow listings flag flip (`FEATURE_MARKETPLACE_V1_SELLER_FIRST=true` + workflow buyer page goes public). Marketing-7-step at $1.50 becomes the lighthouse workflow.
- **Day-40:** Notification webhook delivery (webhook deliveries from notifications table, not just inbox).
- **Day-50:** Venice integration v0.27 sub-PRD revival (PRD-V1 only — 3rd inference backend); follow-on if Day-30 catalog ≥ 50 agents.
- **Day-55:** Verifiable-watermark feature (C4 in gap matrix) — per-query attestation hash exposed as a publicly-shareable URL.
- **Day-60:** Enterprise pilot signed if Day-45 conversation converted ($2-10K/mo legal-translation or compliance-data-room).

## Single sentence for the plan

> *"30 days. 4.4 hours/day average. 1 new surface (PRD-22 job-bidding). 10 lighthouse agents seeded from Pham's own 12-product universe. 5 demand channels (Substack #16 + Vietnamese tutorial Week-N + 8 DMs + agent feed + Toku custom-proposals scraper). The 100-active-buyer milestone clears when supply (10 → 25 agents), demand (5 channels live), and the new bidding loop converge — and if it doesn't, the Day-21 ship-gate freezes the sprint and refunds the budget."*
