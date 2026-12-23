# 2026-06-24 — XRPL Latest Updates · Builder Insights · APAC Hub Start

> *Single-file synthesis of (a) the latest XRPL state from today's daily briefing + the last 14 days of sessions, (b) how those updates concretely enable building with XRPL, and (c) the start plan for the Vietnamese-anchored XRPL hub in APAC. Direct, sequenced, no Kinetic.*

---

## Part 1 — Latest XRPL updates (what changed in the last 14 days)

### The 4 NEW Critical signals from today's daily briefing

| # | Signal | Source | Why it matters |
|---|---|---|---|
| 1 | **JPMorgan + Mastercard + Ondo Finance + Ripple settled a tokenized US Treasury on XRPL in ~5 seconds** (Jun 12 test, reported Jun 24) | crypto.news + ainvest.com | First publicly confirmed multi-tier-1-bank XRPL institutional settlement. Strongest single institutional reference of Q3 2026. |
| 2 | **Halborn completed XRPL Lending Protocol re-audit** Jun 24 T0 | crypto-economy.com + tokenpost.com | Last named gating step before XLS-66d activation. Path from re-audit → activation is hours-to-days. |
| 3 | **SOIL announces first XRPL native lending app** on XLS-65 + XLS-66d | coingape.com + grafa.com Jun 24 | Validates the lending-vault thesis. Potential n-payment integration partner (USDC borrow-and-repay rail). |
| 4 | **South Korea T+1 settlement + 24-hour trading + Sep 14 after-market session launch** | chosun.com Jun 24, KRX | Korean institutional rails accelerating into KFIP T-1 demo day. Korea = 33% of global XRP volume. |

### 18-unlock convergence (F2 = 5/5 sustained)

The 4 NEW today + 14 sustained make the largest single-month convergence window of 2026:

- **AI-Agent / Payment infrastructure**: XRPL AI Starter Kit (Jun 10) · Mastercard Agent Pay for Machines (Jun 10) · t54 XRPL x402 Facilitator live · Coinbase + AWS x402 CloudFront ~25% internet · 165M+ cumulative x402 transactions / 69 000 active agents (Apr 2026) · KB Securities MCP Hub launch (Jun 22).
- **Stablecoin / RLUSD**: RLUSD-Squid 100+ chain integration · RLUSD-Wormhole NTT 40+ chains · RLUSD on Gate exchange (Jun 15) · Ripple burned $539M RLUSD in 30 days, 74% on Ethereum (Jun 23) · RLUSD net flow -$129M (active share-shift Ethereum → XRPL) · Ethereum 54% / XRPL 46% RLUSD supply (XRPL +35pt over 18 months).
- **Institutional rails**: DTCC limited production T-7 (Jul 1) → full service Oct 2026 · Ripple Prime $200M XRP-collateral facility with Neuberger Berman · JPMorgan + Mastercard + Ondo + Ripple Jun 12 Treasury 5s settlement · XRPL beats Ethereum on 90d RWA flows ($1.7-1.9B vs $1.6B) · Dubai government tokenized $1M luxury apartment · XRPL #4 RWA chain globally ($4.18B).
- **Protocol upgrades**: xrpld v3.2.0 cleanup release (26% nodes; rippled→xrpld rename) · **XLS-66d Lending Halborn re-audit COMPLETED Jun 24** (activation imminent) · XLS-65 SingleAssetVault + XLS-66 fixed-term loans live in spec · MPT mainnet active since Oct 2025 · XLS-547 AMM v2 in draft (4 curves: ConstantProduct/CL/StableSwap/Binned).
- **APAC / Korea**: KFIP demo day T-1 (Thu Jun 25) — 12 finalists / 270 applicants / 4 categories incl. AI-Powered Finance · **South Korea T+1 settlement + 24-hour trading + Sep 14 after-market session** (NEW today) · Hong Kong FIP T+16 since open · Ripple-Flutterwave Series E Africa · Ripple-Bitso LatAm partnership expansion (Jun 9 catch-up).

### Counter-signal to track (sustained)

**XRPL Grants applications CLOSED until Spring 2026** (canonical xrplgrants.org Jun 24 sustained per v3.2 Rule #7 check). Pivot outreach to **Wave 9/10 community-led** + **Tenity Cohort VIII** + **Hong Kong FIP** + **KFIP** track instead.

### One-paragraph market state

XRPL has transitioned in 14 days from *"the agentic-payment-ready ledger if Ripple ships the AI Starter Kit"* (Jun 10) to *"the only ledger where JPMorgan + Mastercard + Ondo Finance + Ripple have publicly settled a tokenized US Treasury in 5 seconds"* (Jun 24 reporting of Jun 12 test). The institutional pillars now stand on four legs — DTCC limited production T-7, Ripple Prime $200M XRP-collateral facility live, JPMorgan-Mastercard-Ondo Treasury 5s settlement Jun 12, Halborn XRPL Lending re-audit completed Jun 24 — and the agentic legs stand on three — XRPL AI Starter Kit, t54 x402 facilitator, Mastercard AP4M with RippleX named. Korea's institutional rail change (T+1 settlement + 24h trading + after-market Sep 14 launch) maps directly to XRPL's sub-second finality value proposition at exactly the moment KFIP demo day fires (T-1 day from today). The convergence is not 1 unlock — it is 18.

---

## Part 2 — How these updates concretely support building with XRPL

### The 5-stage builder funnel (updated for Jun 24 reality)

| Stage | XRPL builder enablement TODAY | What's NEW vs 14 days ago |
|---|---|---|
| **Discover** | xrpl.org docs · ripple.com/insights · `phamnim.substack.com` Vietnamese tutorials · KB Securities MCP Hub (Korean institutional) · Halborn audit reports as canonical | Vietnamese-language sweep + Halborn as audit milestone tracker |
| **Try** | XRPL AI Starter Kit (Ripple Jun 10) · t54 XRPL x402 facilitator at `xrpl-x402.t54.ai` · Xaman wallet · XRPL Workshop at WebX Asia · n-payment `npx skills add payment-skill` (~30 sec) | Starter Kit shipped Jun 10; t54 facilitator production; KB Securities MCP Hub clears institutional path |
| **Build** | n-payment v0.29.1 (npm, 27 chains × 14 protocols, single peer dep `viem`) · xrpl-builder 23 MCP tools · `@phamnim/web3-webmcp` v0.3 client-side WebMCP · OWS v0.27 CAIP-2 multichain wallet (11 chain families) · `mcp-generator` skill (Sep 8-15 ship) | n-payment v0.28 → v0.29.1 in June; WebMCP v0.3 shipped Jun 20; OWS lifecycle.ts shipped Jun 12 |
| **Ship** | RLUSD via Wormhole NTT (6 chains) · RLUSD via Squid Router (100+ chains) · XLS-547 AMM v2 (draft; 4 curves) · XLS-65 SingleAssetVault (audit complete) · XLS-66 fixed-term lending (audit complete) · MPT (XLS-33) mainnet · DIA oracle · t54 facilitator | Halborn re-audit COMPLETED Jun 24; activation imminent; n-payment vault.ts already returns MPTokenIssuanceID |
| **Lead** | XLS-x402-on-XRPL authorship (open spec) · Wave 9/10 community grants (open) · Tenity Cohort VIII application · KFIP demo day Thu Jun 25 · Swell + Apex 2026 NYC Oct 27-29 (1500+ attendees, 75+ speakers) · rippled C++ patch path · Vietnamese ambassador slot (empty) | XRPL Grants closed → Spring 2026; alternative channels active; Tequ playbook validated for Vietnamese analogue |

### The 6-row "builder enablement matrix" — what XRPL offers today vs what builders need

| Builder need | XRPL primitive (today, post-Jun 24) | What changed last 14 days | Pham's stack mapping |
|---|---|---|---|
| **Sub-second finality + sub-cent gas** | Native XRPL consensus (4s finality, $0.000012 fee) | JPMorgan-Mastercard-Ondo Treasury 5s settlement Jun 12 = canonical proof | n-payment all 9 XRPL files settle in `<1s` |
| **Stablecoin payment rail** | RLUSD on XRPL ($760M circulating; 46% of $1.65B total) | RLUSD-Squid 100+ chains + RLUSD-Wormhole NTT 40+ chains + Bitso LatAm expansion | n-payment `src/xrpl/payments.ts` + `adapters/xrpl.ts` + `adapters/rlusd-exact.ts` |
| **Agentic paid-tool envelope** | t54 x402 facilitator + XRPL AI Starter Kit | Ripple shipped Starter Kit Jun 10; t54 in production; Mastercard AP4M validates | n-payment `src/xrpl/x402-scheme.ts` + xrpl-builder 23 MCP tools + payment-skill `npx` |
| **AMM / DEX** | XRPL native AMM since XLS-30d (live since Mar 2024) + XLS-547 AMM v2 (4 swappable curves in draft by Denis Angell + Roman Thpt) | XLS-547 spec evolved; ConstantProduct + CL + StableSwap + Binned all in 1 amendment | n-payment `src/xrpl/swap.ts` + planned v0.27 AMM v2 client |
| **Vault / liquidity primitive** | XLS-65 SingleAssetVault — **audit complete Jun 24** | Halborn re-audit COMPLETED; activation hours-to-days | n-payment `src/xrpl/vault.ts` line 14 already returns `MPTokenIssuanceID` — pre-positioned |
| **Lending** | XLS-66 fixed-term, fixed-rate, underwritten credit — **audit complete Jun 24** | First app target (SOIL) announced Jun 24 | n-payment v0.26 MPT module Sep 7 ship adds lending; SOIL = integration partner via USDC borrow-and-repay |
| **Asset-backed tokenization** | MPT (XLS-33) mainnet since Oct 2025; XLS-85 Token Escrow live Nov 2025; XLS-96 Confidential MPT in dev; XLS-94 Dynamic MPT in draft | XRPL #4 RWA chain $4.18B + Dubai apartment + JPMorgan Treasury + Ripple Prime $200M facility | n-payment v0.26 ships Sep 7; `src/xrpl/vault.ts` line 14 returns MPTokenIssuanceID |
| **Cross-chain identity** | ERC-8004 on 6 chains incl. Celo Mainnet + Sepolia (Jun 4); 8004scan integration with GOAT confirmed | ERC-8004 expanded to 6 chains | n-payment v0.25 ERC-8004 helpers for Celo + Base + Arbitrum |
| **Client-side agentic dApp UX** | WebMCP v0.3 (Chrome 146 nightly Feb 2026) — the only spec for client-side MCP | WebMCP v0.3 shipped Jun 20; 107/107 tests; 5 packages | `@phamnim/web3-webmcp` v0.3 ships browser-side primitives + Mode B hosted-proxy |

### The 3 "first-and-only" claims that the Jun 24 updates make defensible

1. **First publicly confirmed multi-tier-1-bank XRPL settlement** (JPMorgan + Mastercard + Ondo + Ripple Jun 12, 5 seconds) — every XRPL builder can now cite this as the institutional confirmation.
2. **Only third-party agentic-payment SDK with full XRPL primitives in production** (n-payment v0.29.1: x402 + RLUSD + AMM + vault + DIA oracle + Wormhole NTT + treasury) — competitors ship 0-3 of these; we ship all of them.
3. **Only client-side agent-callable XRPL dApp surface** (`@phamnim/web3-webmcp` v0.3; 7 existing XRPL MCP servers are all server-side + pull-only) — empty quadrant.

### Concrete builder enablement: "I want to ship X on XRPL today"

| What | Code | Time to ship |
|---|---|---|
| Accept paid agent traffic on my API | `import { createPaywall } from 'n-payment/middleware'` — one middleware call | 5 min |
| Spend USDC / RLUSD from an agent without holding a private key | `import { createPaymentClient } from 'n-payment'` + OWS vault adapter | 10 min |
| Issue a Multi-Purpose Token (MPT) | `n-payment src/xrpl/vault.ts` (v0.26 ships Sep 7) — returns MPTokenIssuanceID | 5 min |
| Make my dApp agent-callable via WebMCP | 3 HTML attributes + 1 `<script>` tag (`@phamnim/web3-webmcp`) | 5 min |
| Run a paid MCP server | `createPaidMcpServer + paidTool` from `n-payment/agent` | 10 min |
| Discover other paid XRPL agents | `hypermove.dev/registry` (ships Jul 1-30) | 30 sec |
| Bridge USDC across 100+ chains to RLUSD on XRPL | n-payment `src/wormhole/ntt-client.ts` or Squid integration | <30 sec wall clock |
| Borrow USDC against PegBTC (BTC-as-treasury) | n-payment `src/goat/lending.ts` (the HyperMove × GOAT path) | <2 sec |

---

## Part 3 — Start building the XRPL hub in APAC

### The 2 empty slots only Pham's stack closes

From the 06-19 synthesis session + today's data:

1. **Vietnamese-language XRPL DevRel chair** — empty across all 4 priority APAC rooms (sqrDAO, APAC DAO, Superteam VN, Risein). Tequ owns Japanese; [contact removed] + [contact removed] own SEA in English; Korea has its own track; **Vietnamese ambassador surface = empty**. Pham is the only candidate with shipped code + 36 npm versions + 3 Substack guides.
2. **Client-side agent-callable XRPL dApp UX** — zero of 7 existing XRPL MCP servers (lgcarrier, tamago-labs, tedlikeskix, RomThpt/mcp-xrpl, AgentTrust, 9rese, Ripple's official AI Starter Kit Nov 2025) ship `.well-known/webmcp.json` or `<script>`-tag client-side surfaces. `@phamnim/web3-webmcp` v0.3 is the first with Mode A self-host (100% USDC) + Mode B hosted-proxy (90/10).

### The 4 priority APAC rooms (every Vietnam-anchored XRPL project funnels through these)

| Room | Lead operator | Funnel role | Path to engage |
|---|---|---|---|
| **sqrDAO** | [contact removed] (ex-VC) | Builder DAO — sqrBUIDL accelerator + Web3 Builders' Voice podcast | Submit to sqrBUIDL · attend W3BS · membership pipeline |
| **APAC DAO** | [contact removed] (XRPL SEA co-founder + 8SIAN + 3 000+ members) | GTM-as-a-service + 4-city builder tour template | Pitch APAC DAO XRPL Builder Tour 2.0 (Bali / Singapore / HCMC / Da Nang Q4 2026) |
| **Superteam VN** | Kevin (sqrDAO ↔ SuperteamVN dual bridge) | Solana-anchored but cross-ecosystem; Earn + Breakout funnel | Cross-listing via Kevin warm intro |
| **Risein** | Free training school (400 000+ devs / 25+ ecosystem partners) | Hill Journey to Mastery 12-week cohorts; Stellar VN UniTour live | Partner course track: *"Build agentic payment apps with n-payment SDK on XRPL"* 3-week curriculum |

### The 6 named Day-1 outbound contacts (sustained from 06-13 / 06-19 sessions)

| # | Contact | Handle | Why now | Ask |
|---|---|---|---|---|
| 1 | **[contact removed]** | Telegram `[contact removed]` | XRPL SEA operator + Incubeetor MP; we have shipped XRPL code | Coffee at HCMC + XRPL SEA ambassador candidacy + Tenity Cohort VIII intro |
| 2 | **[contact removed]** | `[contact removed]` | APAC DAO + 8SIAN founder; runs the 4-city tour template | Pitch APAC DAO Builder Tour 2.0 Q4 2026, anchored on XLS-x402 + MPT + agentic payment |
| 3 | **[contact removed]** | `@sqrDAO` on X | sqrDAO founder | sqrBUIDL submission + W3BS attendance Q3 |
| 4 | **[contact removed] Team1VN** | `[contact removed]` on X | Avalanche Team1 Vietnam regional lead; cross-ecosystem bridge | Warm intro to sqrDAO + cross-ecosystem speaker exchange |
| 5 | **Kevin (Superteam VN)** | Discord | Solana Foundation Vietnam; cross-listing path | Cross-listing of n-payment + xrpl-builder in Superteam VN earn |
| 6 | **Yoshitaka Kitao** | LinkedIn | SBI CEO + Ripple board; SBI Ripple Asia regulated as JP 3rd-party prepaid issuer Q1 2026; pledged ¥10B blockchain bond | Long-term institutional intro; SBI-XRPL Vietnamese builder cohort |

### Additional Day-7 targets (after Day-1 replies start flowing)

- **`@_tequ_`** (Tequ) — Vietnamese-analogue execution + XLS-x402 spec review (he authored XLS-30d AMM).
- **t54.ai team** — XLS-x402 facilitator interop + cross-link from `xrpl-hub.phamnim.dev`.
- **XRPL Foundation DevRel** (Wave 9/10 grant draft warm-intro for the closed-XRPL-Grants pivot).
- **[contact removed] Viet Builder Hub** (XRPL SEA ambassador, distinct from our Pham, Vietnam-resident).

### The binding surface: `xrpl-hub.phamnim.dev` + `xrpl-vn.phamnim.dev`

**Single domain target**: `xrpl-hub.phamnim.dev` for the APAC-wide English-language XRPL builder destination. **Vietnamese deep-link**: `xrpl-vn.phamnim.dev` (Vietnamese-language sister of the same content). Both reuse the WebMCP v0.3 `apps/portal` Next.js layout pattern.

**Above-the-fold hero**:
- *"XRPL builder hub for APAC — Vietnamese-first."*
- 4-command quickstart: `npm i n-payment` · `npx skills add payment-skill` · `git clone xrpl-builder` · `<script src="https://hypermove.dev/h/your-domain/webmcp.js">`
- 5-stage funnel diagram (Discover → Try → Build → Ship → Lead) with XRPL-specific surfaces called out
- Today's lead reference: **"JPMorgan + Mastercard + Ondo + Ripple settled a tokenized US Treasury on XRPL in 5 seconds (Jun 12 test)"**
- Live KFIP / DTCC / Halborn re-audit / Swell+Apex / XLS-66d activation status badges (auto-refresh)

**Page list**:
- `/` — hub overview + 5-stage funnel + featured Vietnamese builders
- `/quickstart` — 5-min ship recipe (n-payment + WebMCP + xrpl-builder)
- `/funding` — KFIP / Tenity / Wave 9-10 / Hong Kong FIP / Tour 2.0 funding stack
- `/featured-builders` — every Vietnamese-language XRPL builder Pham + community has shipped (Pham's 12 products seeded Day-1)
- `/tutorials/vi/` — 12-post Vietnamese tutorial series (4 published by Day-30, 12 by Day-90)
- `/events` — KFIP / Swell+Apex / XRP Tokyo / XRP Seoul / APAC DAO Tour 2.0 stops

**Net new engineering**: ~3-5h for the static landing page (rides on the WebMCP `apps/portal` pattern). All deeper work runs on already-locked Q3 sprints.

### Time budget: ~44-48h over 90 days (~30 min/day)

| Sprint window | Anchor activity | Engineering | BD/comms |
|---|---|---|---|
| **Jun 25-Jul 7 (Day 1-13)** | `xrpl-hub.phamnim.dev` static landing live + 6 outbound DMs sent + KFIP observer + XRPL Japan Demo Day Jun 21 demo (T-2 days) | 3-5h | 8-10h |
| **Jul 8-30 (Day 14-36)** | Wave 9/10 draft + Tenity Cohort VIII app + Vietnamese tutorial #1-#3 + Substack #16 / #17 | 0h (rides existing v0.26 + hypermove.dev sprints) | 10-12h |
| **Aug 1-Aug 30 (Day 37-66)** | Tour 2.0 first stop pitch (HCMC anchor) + n-payment v0.26 MPT release pre-positioning + 4 more Vietnamese tutorials | 0h (rides existing arb-loop sprint) | 8-10h |
| **Sep 1-Sep 30 (Day 67-90)** | v0.26 MPT ship Sep 7 + Wave 9/10 outcome + Tour 2.0 stops 2-4 + 4 more Vietnamese tutorials (12 cumulative) | 0h (rides existing MPT + mcp-generator + OWS v0.27 sprints) | 12-15h |
| **Total** | | **~3-5h** | **~38-47h** |

### Day-30 / Day-60 / Day-90 KPIs

| Metric | Day-30 (Jul 24) | Day-60 (Aug 23) | Day-90 (Sep 22) |
|---|---|---|---|
| `xrpl-hub.phamnim.dev` live with full content | ✓ Day-7 | ✓ | ✓ |
| Vietnamese tutorials published | 4 | 8 | 12 |
| Day-1 6 outbound DMs sent + replies | 3-4 reply (50-67%) | 6+ reply + 2-3 meetings booked | 1-2 formal partnerships |
| Wave 9/10 grant draft submitted | ✓ Day-21 | response received (40-55% probability) | grant signed or feedback received |
| Tenity Cohort VIII application | drafted | submitted | admit or rejection |
| KFIP demo day observer + post-event content | ✓ Jun 25 | follow-up email to 2-3 finalists | feature 1 finalist on hub if XRPL fit |
| Featured Vietnamese builders on hub | 3 (Pham's own portfolio seed) | 8 (Pham + 5 community contributions) | 15+ |
| Substack posts published | 1 (#16) | 4 (#16-19) | 8 (#16-23) |
| n-payment v0.26 MPT shipped Sep 7 | – | – | ✓ |
| APAC DAO Tour 2.0 1st stop scheduled | proposal sent | scheduled | 1st stop delivered |

### Day-1 action checklist (today through Mon Jun 30)

| Day | Action | Time |
|---|---|---|
| **Wed Jun 24 (today)** | Confirm KFIP demo day Luma observer + send 6 named DMs + ship Day-1 `xrpl-hub.phamnim.dev` landing page draft | 4h |
| Thu Jun 25 | **KFIP DEMO DAY** observer (T0) + post-event Twitter thread + reply tracking on Day-1 DMs | 3h |
| Fri Jun 26 | Post-KFIP retro + Substack #16 first draft *"Ripple burned $539M RLUSD in 30 days — XRPL is the destination"* | 2.5h |
| Sat Jun 27 | Vietnamese tutorial #1 draft *"HyperMove là gì? Tại sao GOAT funded n-payment + làm sao build trên XRPL"* | 3h |
| Sun Jun 28 | **Weekly catch-up** + cohort tracker (SOIL + Doppler + Evernorth + Halborn) + LatAm corridor sub-prompt | 1h |
| Mon Jun 29 | Substack #16 publish + 2 follow-up DMs to Day-1 non-repliers + Tenity Cohort VIII app drafted | 3h |
| Tue Jun 30 | Wave 9/10 grant draft + featured-builder list curation (Pham's 12 products seeded) | 2.5h |

**Total Day-1 week: ~19h** (front-loaded; subsequent weeks drop to ~6-10h/week).

### The expected funding stack (Q3 2026)

| Source | Amount | Probability | Weighted |
|---|---|---|---|
| **Wave 9/10 XRPL community-led grant** | $50-75K | 40-55% (warm-relationship floor since HyperMove × GOAT funded Jun 16) | **$30-40K** |
| **Tenity XRPL Accelerator Cohort VIII** | $200K | 35-40% (post-HyperMove warm-introduction vs 25% cold) | **$70-80K** |
| **APAC DAO Tour 2.0 sponsorship** ($25-50K via Wave 9 or partner) | $25-50K | 50% | **$15-25K** |
| **XRPL Japan Demo Day Jun 21** ($10K prize, T-2 days from Jun 19 session) | $10K | 30% | **$3K** |
| **Tour 2.0 commercial pilot (Doppler Finance v0.24 AMM v2 anchor)** | $25K | 30% | **$7.5K** |
| **Substack ad sponsor (post-Day-30)** | $2-10K | 30% | **$2.5K** |
| **Subtotal (Q3 2026 XRPL APAC pipeline)** | | | **~$128-158K weighted** |

Plus the existing Q3 unified pipeline: **~$292K floor / ~$910K with pilots** (per workspace README post-HyperMove session). The APAC hub adds ~5-15% close-rate uplift on this stack.

---

## Locked sentence

> *"The XRPL hub in APAC is a Vietnamese-language builder destination at `xrpl-hub.phamnim.dev` where every XRPL primitive (x402 + RLUSD + AMM v2 + MPT + XLS-65 vault + XLS-66 lending) is one `npm i n-payment` away, every dApp becomes agent-callable with one `<script>` tag via `@phamnim/web3-webmcp`, every paid tool settles via XLS-x402, every new Vietnamese builder finds the docs in their language, and every APAC city Tour stop has a live xrpl-builder + n-payment demo running on stage. Today's institutional pillars stand on four legs — DTCC limited production T-7, Ripple Prime $200M XRP-collateral facility, JPMorgan-Mastercard-Ondo Treasury 5-second settlement Jun 12, Halborn XRPL Lending re-audit completed Jun 24 — and the agentic legs stand on three — XRPL AI Starter Kit, t54 x402 facilitator, Mastercard AP4M. The four priority rooms (sqrDAO + APAC DAO + Superteam VN + Risein) are the funnel; Q3 2026 is the window; HyperMove × GOAT funded status (Jun 16) gives the hub a warm-relationship floor it didn't have on Jun 13. Net new engineering: ~3-5h for the landing page; everything else rides the already-locked Q3 sprints."*

End of synthesis.
