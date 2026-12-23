# 08 · 30-day action list — 51 bite-sized tasks across 5 anchors

> Each task is owner = Pham, sized to ≤2h, with explicit done-criteria. Anchors A-E map to the 5 highest-leverage moves.

## Anchor A · Ship the seller-hosted-agent pivot in arb-mem (Mon Jun 16-22, ~22h)

| # | Task | Done-criteria | ETA |
|---|---|---|---|
| A-1 | Write migration `027_seller_hosted_endpoints.sql` per spec in [`05-seller-hosted-architecture.md`](./05-seller-hosted-architecture.md) §B-1 | `psql -f` runs cleanly on staging | 1.5h Mon |
| A-2 | Extend `sellerPublishService.ts` with `endpointKind` + `endpointUrl` + `subscriptionTier` per spec §B-2 | `npm run smoke:marketplace-seller-flow` green | 2h Mon |
| A-3 | Add `verifyWebMcpManifest()` helper that fetches `/.well-known/web-mcp.json` and asserts manifest_hash | unit test added | 1h Mon |
| A-4 | Add `POST /v3/marketplace/seller/receipt` route per spec §B-3 | curl test green | 2h Tue |
| A-5 | Add `GET /v3/marketplace/agent/:slug/endpoint` route per spec §B-4 | curl test green | 1h Tue |
| A-6 | Extend `discoveryService.ts` with `endpoint_kind` in DiscoveryResult per spec §B-5 | `discover()` smoke green | 1h Tue |
| A-7 | Write `services/sellerSubscriptionService.ts` (subscription billing) per spec §B-6 | unit test for `verifyActiveSubscription()` green | 2.5h Wed |
| A-8 | Write + deploy `SellerEndpointRegistry.sol` to Arbitrum Sepolia per spec §C | tx hash recorded; address in `deployments/arbitrumSepolia.json` | 2.5h Wed |
| A-9 | Add Hardhat tests for `SellerEndpointRegistry` (4 tests: register, renew, archive, getEndpoint) | `npm run contracts:test` green | 1.5h Thu |
| A-10 | Frontend wizard step-0 (hosting choice) per spec §B-7 | Click-through on staging passes | 2.5h Thu |
| A-11 | Add `FEATURE_SELLER_HOSTED=false` flag default + flag in `.env.example` | grep test for flag in CI | 0.5h Thu |
| A-12 | Write `scripts/smoke-seller-hosted-flow.ts` end-to-end smoke test | smoke green | 2h Fri |
| A-13 | Update `arb-mem/docs/PROJECT_CONTEXT.md` with PRD-22 (seller-hosted) section | committed | 1h Fri |
| A-14 | Submit PR + auto-deploy staging on merge | merge → staging deploy green | 0.5h Fri |

## Anchor B · Deploy + market web-mcp (Mon Jun 16-19, ~7h)

| # | Task | Done-criteria | ETA |
|---|---|---|---|
| B-1 | Deploy `web-mcp` to mcp.phamnim.dev VPS via `docker compose up -d` | `curl https://mcp.phamnim.dev/health` returns `{ok:true}` | 1.5h Mon |
| B-2 | Configure `.env`: PRIVY_APP_ID, JWT_SECRET, X402_TREASURY, n-payment webhook URL | secrets in 1Password; `.env` not in git | 0.5h Mon |
| B-3 | Test full E2E on prod: login → quota → 3× generate → 4th returns HTTP 402 | screenshot recorded | 1h Mon |
| B-4 | Install `bd-team/_brain/` folder + skill chain `lead-DM-replier` per 2026-06-09 plan | folder visible at git HEAD | 1h Mon |
| B-5 | Install `bd-team/_brain/sales/lighthouse-pipeline.md` with 5 named lighthouses | committed | 0.5h Mon |
| B-6 | Publish Substack #14 with title from session 05 §H | live URL in workspace README | 1.5h Mon |
| B-7 | Tweet thread + LinkedIn post + Telegram drop in sqrDAO + APAC DAO + OverGuild | screenshots saved | 1h Tue |

## Anchor C · Lighthouse-customer outreach (Mon-Fri Jun 16-20, ~5h)

| # | Task | Done-criteria | ETA |
|---|---|---|---|
| C-1 | DM #1 — [contact removed] (sqrDAO) with 90s Loom + Silver tier signup link | DM sent; logged | 0.5h Mon |
| C-2 | DM #2 — [contact removed] (APAC DAO + XRPL SEA + 8SIAN) | DM sent; logged | 0.5h Tue |
| C-3 | DM #3 — [contact removed] (XRPL SEA) | DM sent; logged | 0.5h Tue |
| C-4 | DM #4 — OverGuild HCMC operator (existing rel; ai.overguild.com) | DM sent; meeting booked | 0.5h Wed |
| C-5 | DM #5 — [contact removed] Viet Builder Hub (XRPL Vietnam) | DM sent; logged | 0.5h Wed |
| C-6 | DM #6-#10 — 5 Cardano VN Builder Series #1-#8 alums | 5 DMs sent | 1h Thu |
| C-7 | First lighthouse Loom call (~30min) — convert 1 to Silver $50/mo | charge processed | 1.5h Thu/Fri |

## Anchor D · Win XRPL Japan Community Day Jun 21 demo prize (Wed-Sat Jun 18-21, ~9h)

| # | Task | Done-criteria | ETA |
|---|---|---|---|
| D-1 | Build `xrpl-helper.phamnim.dev` translator-agent wrapped in `web3-webmcp` | live URL responds with /.well-known/web-mcp.json | 2h Wed |
| D-2 | Wire XRPL XLS-x402 envelope per Anchor A standard from 2026-06-11 | curl test of buyer flow green | 1.5h Wed |
| D-3 | Register on arb-mem marketplace with `endpoint_kind='hosted-by-seller'` (dogfood our own pivot) | listed at /marketplace | 0.5h Thu |
| D-4 | Build 60-second buyer flow demo: chat → discover → pay RLUSD → get answer | demo video recorded | 1.5h Thu |
| D-5 | Submit to XRPL Japan Community Day organizer | submission confirmation | 0.5h Thu |
| D-6 | Rehearse demo 3× (timing: 60s buyer + 60s pitch + 30s Q&A buffer) | rehearsal video timing OK | 1h Fri |
| D-7 | Live demo at Sat Jun 21 event (Zoom) | demo delivered | 2h Sat |

## Anchor E · File 3 grant applications (Fri-Wed Jun 20-25, ~12h)

| # | Task | Done-criteria | ETA |
|---|---|---|---|
| E-1 | XRPL Wave 9 grant alpha submission ($25-50K) — pitch references 2026-06-11 + 2026-06-12 + this session | confirmation email | 3h Fri |
| E-2 | Tenity Cohort VIII application ($200K) — pitch deck reuses 2026-06-04 OpenX YC v2 + 2026-06-13 XRPL APAC personnel graph | submission confirmation | 3h Mon |
| E-3 | Flare Foundation grant — `flare-fxrp.phamnim.dev/mcp` first-MCP claim + showcase | submission confirmation | 2h Tue |
| E-4 | Initia Foundation grant — 6 PRDs from v0.23 brief + reference iUSD-agent demo | submission confirmation | 2h Wed |
| E-5 | Sui Overflow Walrus track Jun 21 deadline submission | submission confirmation | 2h Sat |

## Anchor F · Workflow upgrade install (Mon Jun 16, ~2h additive)

| # | Task | Done-criteria | ETA |
|---|---|---|---|
| F-1 | Add Friday cash gate footer to `_templates/session-README.md` | template diff committed | 0.5h Mon |
| F-2 | Add `_brain/sales/lighthouse-pipeline.md` (5 rows initial) | committed | 0.5h Mon |
| F-3 | Add `_brain/cadence/mon-ship-day.md` tracking last 4 weeks ship-day commits | committed | 0.5h Mon |
| F-4 | Add `_brain/cash-arrival-log.md` tracking weekly cash + MRR | committed | 0.5h Mon |

## Week 2-4 backlog (preview, ~80h budget)

- **Week 2 (Jun 23-29):** Wave 9 alpha follow-up + GOAT BTC-LP demo deploy + Initia + Flare grants delivered + 5 more lighthouse DMs + Substack #15 + Sui Overflow demo follow-up
- **Week 3 (Jun 30-Jul 6):** First paid pilot kickoff + iUSD-agent.phamnim.dev/mcp + OpenLoop v0.1 sprint kickoff + Substack #16 (Vietnamese Week-2 tutorial)
- **Week 4 (Jul 7-13):** Sui-side cherry-pick to fhe-ai-context (PR-only, behind flag) + Gold-tier launch + Substack #17 + first $30K cumulative cash audit
- **Week 5-8:** scaling phase, see [`07-1000-per-day-cash-plan.md`](./07-1000-per-day-cash-plan.md) §B for week-by-week schedule

## Time budget audit

- Anchor A: 22h
- Anchor B: 7h
- Anchor C: 5h
- Anchor D: 9h
- Anchor E: 12h
- Anchor F: 2h
- **Week-1 total: 57h** (vs 60h capacity at 8.5h/day × 7 days = OK, 5% buffer)

**Week-2-4 total estimated: 70-80h/week** (Pham at 60h/week capacity → 10-20h slip; mitigated by deferring OpenLoop sprint kickoff to Week 5).

## Anti-task list (things explicitly NOT in scope this 30 days)

- ❌ Sui-side seller-hosted pivot beyond a flagged PR (full ship is Week 5+)
- ❌ Stripe Connect integration (use x402-recurring for Silver/Gold; Stripe is post-Wave-9-disbursement)
- ❌ EIP-2771 forwarder for true seller-self-custody on-chain (PRD-20, post-30 days)
- ❌ Hardware wallet support
- ❌ New chain integrations beyond XRPL + Flare + GOAT + Initia (rest stays in n-payment v0.27+ window)
- ❌ Frontend redesign (current shipped marketplace UI is sufficient for Day-30)
- ❌ Chinese/Japanese/Korean translations of Substack (Vietnamese-only)
- ❌ Multi-tenant feature for enterprise (post-100-sellers scale phase)

## Daily checklist (clip + paste into Pham's own task system each morning)

```
[ ] Check overnight DMs → reply or escalate within 30min
[ ] Lighthouse-pipeline status update (1 named DM today)
[ ] Yesterday's session deliverables shipped? → yes/no audit
[ ] Today's session topic locked + Gstack score sketched
[ ] Mon ship-day commit on track? (Friday only: lock next Mon's commit)
[ ] Cash log updated (weekly Friday only)
```
