# 05 — 90-Day Binding Plan

The plan is **not** a new sprint. The 4 calendared Q3 sprints already exist (`v0.26 MPT Sep 7`, `mcp-generator Sep 15`, `WebMCP v0.1 Sep 30`, `OWS v0.27 Sep 28`). What's new is the *binding work* that turns those 4 already-budgeted ships into a single visible APAC XRPL hub.

## Total Pham budget

| Category | Hours | When | What |
|---|---|---|---|
| Landing page build | 3-5h | Days 1-7 | Static site + Vietnamese version + Vercel + DNS |
| Day-1 outbound DMs | 2h | Days 1-3 | 6 named pitches (warm) |
| Demo Day prep + travel | 4-6h | Days 1-3 (Jun 21) | Jun 21 XRPL Japan Community Day Demo Day |
| Wave 9/10 grant draft | 4h | Days 7-14 | $50-75K community-led ask |
| Tour 2.0 pitch deck | 3h | Days 14-21 | APAC DAO 4-city pitch |
| Tenity Cohort VIII application | 4h | Days 21-30 | $200K accelerator ask |
| Substack #N (English + Vietnamese) | 4h | Days 1-7 | Synthesis announcement post |
| Vietnamese tutorial cadence | 1.5h × 9 weeks = 13.5h | Days 1-90 | 9 of 12 tutorials shipped Q3 |
| Hub maintenance | 0.5h × 13 weeks = 6.5h | Days 1-90 | Submission DB, featured-builder updates |
| **Total** | **44-48h over 90 days** | — | **~30 minutes per day** |

This is **less than 1% of Pham's 60h/week** — additive to the existing v0.26 + mcp-generator + WebMCP v0.1 + OWS v0.27 sprints, which themselves total ~270h of engineering. The binding work is non-engineering except for the ~3-5h landing page.

## Day-1 actions (T+0 to T+3)

### Action 1 — Ship `xrpl-hub.phamnim.dev` (Day-1 to Day-3)

Per [`04-the-binding-surface.md`](./04-the-binding-surface.md). 3-5h. Ship Vietnamese version 1-2h after that.

### Action 2 — XRPL Japan Community Day Demo Day registration (Day-1)

T+2 days (Jun 21). $10K USD prize. The 06-13 session noted "1 week from this session" — by Jun 19 evening, T+2.

**Demo content** (the synthesis pitch turned into a 5-minute live demo):
1. Open Claude Desktop; show `agent-payment` skill + `payment-skill` installed
2. Prompt: *"Find me a paid XRPL endpoint and pay 0.05 RLUSD for it"*
3. Agent uses xrpl-builder to discover, n-payment to settle on XRPL, returns receipt
4. Switch tabs: open a Vietnamese XRPL dApp at `kinetic-demo.phamnim.dev`
5. WebMCP v0.2 in-browser surface — agent in Chrome 146 makes a paid call without leaving the page
6. Close: *"All shipped today. n-payment v0.28 (HyperMove-funded), xrpl-builder, payment-skill, WebMCP v0.2, Kinetic. Vietnamese-language docs at xrpl-hub.phamnim.dev. Q3 ships v0.26 MPT, mcp-generator, OWS v0.27."*

### Action 3 — Six outbound DMs (Days 1-3)

The personnel graph (from 06-13 cross-product + 06-13 XRPL APAC sessions) collapses to six high-leverage names. **Each DM is 1 paragraph** — opens with the warm-relationship anchor (HyperMove × GOAT funded reference + WebMCP v0.2 ship today), pitches the synthesis as a *funnel*, asks for one specific thing.

| # | Name | Role | Channel | Specific ask |
|---|---|---|---|---|
| 1 | **[contact removed]** | XRPL SEA partnership lead | Telegram `[contact removed]` | XRPL Japan Community Day demo registration confirmation + introduction to Tenity Cohort VIII applicant track |
| 2 | **[contact removed]** | APAC DAO co-founder + XRPL SEA + 8SIAN | Email `[contact removed]` + Twitter | APAC DAO XRPL Builder Tour 2.0 pitch — 4 cities (Bali / Singapore / HCMC / Da Nang) Q4 2026 anchored on `xrpl-hub.phamnim.dev` |
| 3 | **[contact removed]** | sqrDAO founder | Twitter DM `@sqrDAO` + sqrDAO meetup | sqrBUIDL submission for `xrpl-hub.phamnim.dev` + sqrDAO membership pipeline |
| 4 | **[contact removed]** | Team1VN Regional Lead | Twitter `[contact removed]` | Risein partner course track for "Build agentic payment apps with n-payment SDK" 3-week curriculum (multi-chain, XRPL-anchored) |
| 5 | **Kevin** | SuperteamVN ↔ sqrDAO bridge | Twitter / Telegram | Cross-listing on Superteam VN's content + bounty surfaces; specifically the `payment.x402`-on-XRPL bounty |
| 6 | **Yoshitaka Kitao** (or his team) | SBI CEO + Ripple board | Email via SBI Ripple Asia | Long-shot warm intro for XRP Tokyo 2027 speaker slot + SBI institutional perspective on Vietnamese-language XRPL DevRel |

Plus 2 secondary DMs (lower priority, send Day-7 if Day-3 lands well):
- **`@_tequ_`** — citing this session as the Vietnamese-analogue execution of his playbook + asking for a XLS-x402 spec review
- **t54.ai team** — citing `xrpl-x402.t54.ai` as canonical reference impl + asking about cross-link from `xrpl-hub.phamnim.dev`

### Action 4 — Substack #N announcement (Day-3 to Day-5)

Title (English): *"The XRPL hub in APAC — twelve products, one funnel, one landing page, ninety days."*
Title (Vietnamese): *"XRPL hub tại APAC — mười hai sản phẩm, một funnel, một trang chủ, chín mươi ngày."*

Length: ~2,000 words English + ~1,800 words Vietnamese. Same 5-section structure as `xrpl-hub.phamnim.dev` page. Cross-promote in sqrDAO + APAC DAO + Superteam VN + Risein + OverGuild HCMC channels.

## Days 4-30 — Hub-level fundraising drafts

### Wave 9/10 community-led grant draft ($50-75K, ~4h)

The 06-13 session weighted this at 30-40% probability cold. Post-HyperMove warm relationship + post-WebMCP v0.2 ship, re-weight to **40-55%** — Pham now has a public Builder-Grants reference and a freshly-shipped client-side WebMCP that Wave 9/10 can claim as ecosystem-funded output.

**Grant structure** (5 deliverables):
1. `xrpl-hub.phamnim.dev` + `xrpl-vn.phamnim.dev` shipped (Day-7 — already done by submission time)
2. 12 Vietnamese XRPL tutorials over 90 days (4 done by Day-30)
3. XLS-x402-on-XRPL spec submitted to XRPL-Standards repo
4. APAC DAO XRPL Builder Tour 2.0 first stop demo (HCMC, ~Day-60)
5. ≥10 Vietnamese builders featured on `xrpl-hub.phamnim.dev` by Day-90

Submission window: as soon as Wave 10 opens (per workspace context, Spring 2026 timing — confirm with XRPL Grants).

### APAC DAO Builder Tour 2.0 pitch ($25-50K, ~3h)

4-city tour: **Bali / Singapore / HCMC / Da Nang** anchored on **XLS-x402 + MPT + agentic payment**. Pham as the canonical Vietnamese builder, demoing the synthesis stack live at each stop.

Per the 06-13 session, this was budgeted at $25K-$50K via Wave 9 community-led grant (so it can compose with the prior grant — same money, different deliverable). The Tour 2.0 ask is to APAC DAO directly for the venue + GTM-as-a-service co-host; the ~$25-50K covers travel + demo prep for 4 stops.

### Tenity XRPL Accelerator Cohort VIII application ($200K, ~4h)

The 06-13 session sized this at $200K weighted 25% = $50K EV. Post-HyperMove warm relationship, re-weight to **35-40%** = ~$70-80K EV. Pham applies as the only Vietnamese-language XRPL agentic-payment SDK in the cohort with a pre-shipped 12-product portfolio.

Submission timing: Sep-Oct 2026 cohort start; application typically opens 2-3 months prior. Draft application Day 21-30, polish Day 30-45, submit when window opens.

### XRPL Japan Community Day Demo Day Jun 21 ($10K, T+2 days)

Pham travels (or remote-demos depending on registration) to Tokyo. Demo content per Action 2 above. **$10K achievable** with the synthesis-pitch demo — the live multi-product flow is materially harder for any other team to replicate in 5 minutes.

## Days 30-60 — Validation phase

### Substack cadence

- Substack #N+1 (Day-35): *"Field notes from Tour 2.0 stop 1 — what HCMC builders shipped"*
- Substack #N+2 (Day-49): *"How n-payment v0.26 MPT lands on XRPL — a Vietnamese builder's guide"* (timed with Sep 7 v0.26 ship if Day-49 = Aug 9 → recalibrate; if Day-49 = Sep 7+ then ship-day post)
- Substack #N+3 (Day-63): *"WebMCP v0.2 in production — three Vietnamese XRPL dApps that became agent-callable in 5 minutes"*

### Featured builders

By Day-60, the hub should have **≥3 featured Vietnamese builders** who shipped a paid XRPL dApp using the stack. Each featured builder:
- Has a domain registered with `xrpl-hub.phamnim.dev/api/register`
- Has signed a `webmcp.json` (Mode A) or registered Mode B hosted-proxy
- Has at least 1 paid x402-USDC or RLUSD call settled via n-payment

If by Day-45 there are 0 featured builders, the hub needs an *organic seeding move* — e.g., Pham himself ports 2-3 personal projects (e.g. signal.overguild.com / a Vietnamese learning-app stub / OverGuild HCMC member projects) to use the stack, register them on the hub, and let those serve as Day-1 lighthouses while the organic builder pipeline catches up.

### Tour 2.0 first stop (HCMC, Day-60)

If APAC DAO partnership lands by Day-30, the first stop is HCMC Day-60 (Aug 18ish). Demo content per Action 2. Target: 50+ Vietnamese builder attendees, 5+ "interested in shipping on the stack" follow-ups, 1+ commitment to be featured on the hub.

### v0.26 MPT ship synthesis post (Day-80, Sep 7)

The Sep 7 ship of n-payment v0.26 MPT is the *external proof point* the hub has been promising. Substack ship-day post + announce in 4 priority rooms + XRPL Apex follow-up DMs (Apex is Oct 27-29 NYC per 06-15 session).

## Days 60-90 — Compounding phase

### Tour 2.0 stops 2-4 (Singapore, Bali, Da Nang)

Each stop adds 1-2 featured Vietnamese builders. By Day-90, the hub has **≥6-10 featured Vietnamese builders**, each with shipped paid XRPL dApps.

### Wave 9/10 grant outcome

By Day-90 the Wave 9/10 grant decision should be back. If awarded, fund the next 12-week cohort (Cohort 1 starting Sep 1 per 06-14 hub-operations-plan). If declined, regroup — Pham personal funds the Cohort 1 launch at lower scale ($5K-$10K out-of-pocket vs $50-75K with grant) and re-applies with Cohort 1 ship evidence at Wave 11.

### XRPLF / Xahau org membership applications

Day-90 Pham submits applications to both orgs citing:
- 12 Vietnamese tutorials shipped (Tequ-cadence equivalent in Vietnamese)
- XLS-x402-on-XRPL standard authored + community comments
- One rippled clio C++ patch in flight
- ≥6 featured Vietnamese builders on `xrpl-hub.phamnim.dev`
- HyperMove × GOAT Builder Grants funded reference
- Tenity Cohort VIII application submitted (and possibly admitted)

Org-add probably lands Day-120-150 per Tequ's path. Day-90 submission is the right milestone.

## Calendar overlay (existing sprints + binding work)

```
Jun 20  ┐ Day-1 - landing page hour 1-3
Jun 21  │ XRPL Japan Community Day Demo Day ($10K achievable)
Jun 22  │ Day-3 - 6 outbound DMs sent
Jun 23  │ Substack #N drafted
Jun 25  │ Day-7 - landing page live, 3 of 6 DMs replied, Substack published
        │
Jul 01  ┐ OpenLoop main sprint starts (existing, Jul 1-30)
Jul 06  │ Day-21 - Tenity application drafted
Jul 13  │ Day-28 - Wave 9/10 grant draft submitted
Jul 17  │ Day-32 - Substack #N+1 (Tour 2.0 stop 1 prep)
        │
Aug 01  ┐ arb-loop main sprint starts (existing, Aug 1-30)
Aug 18  │ Day-60 - Tour 2.0 stop 1 (HCMC)
Aug 25  │ Wave 9 alpha submitted (existing, per 06-12 MPT session)
        │
Sep 01  ┐ n-payment v0.26 MPT sprint Sep 1-7 (existing)
Sep 07  │ v0.26 MPT ships → Substack ship-day post → 4 priority room announce
Sep 08  ┐ mcp-generator sprint Sep 8-15 (existing)
Sep 15  │ mcp-generator v0.1 ships + xrpl-mpt.phamnim.dev/mcp lighthouse live
Sep 16  ┐ WebMCP v0.1 sprint Sep 16-30 (existing) → composes with WebMCP v0.2 already shipped
Sep 22  ┐ OWS v0.27 sprint Sep 22-28 (existing)
Sep 28  │ OWS v0.27 ships → 11/11 chain × 11/11 lifecycle → XRPL on equal footing with EVM
Sep 30  │ WebMCP v0.1 ships
        │
Oct 01  ┐ cross-product v0.2 sprint (existing, Oct 1-30)
Oct 17  │ Day-90 - XRPLF / Xahau org application submitted; Wave 9/10 outcome back
Oct 27  │ XRPL Apex 2026 NYC (Oct 27-29 combined Swell + Apex; missed speaker apps Apr 14 but side-event slot still possible)
```

The plan **does not insert any new engineering sprint**. It shadows existing work, with only the landing page + content + DMs + applications + Tour stops as new effort.

## Day-30 / 60 / 90 KPIs

| KPI | Day-30 | Day-60 | Day-90 |
|---|---|---|---|
| `xrpl-hub.phamnim.dev` live | yes | yes | yes |
| Vietnamese tutorials shipped (cumulative incl. prior 3) | 6 | 9 | 12 |
| Featured Vietnamese builders on hub | 1 | 3 | 6-10 |
| Outbound DMs replied (of 6 + 2 secondary) | 4 | 6 | 7-8 |
| Wave 9/10 grant status | drafted | submitted | decided |
| Tenity Cohort VIII app status | drafted | submitted | decided |
| APAC DAO Tour 2.0 first stop | scheduled | shipped (HCMC) | 2 stops shipped |
| XRPL Japan Demo Day | shipped | – | – |
| Substack #N + #N+1 + #N+2 + #N+3 | 1 | 3 | 4 |
| XRPLF/Xahau org application | – | – | submitted |
| n-payment v0.26 MPT shipped | – | – | yes |
| mcp-generator v0.1 shipped | – | – | yes |
| OWS v0.27 shipped | – | – | yes |
| Featured-builder paid call volume (cumulative) | $50 | $500 | $5K |

## Pipeline impact (the close-rate uplift, not new lines)

Prior 7 sessions stack to **~$267K cash floor / ~$830K with-pilots Q3 2026**. This synthesis adds ~5-15% close-rate uplift on every line via:

| Mechanism | Lines affected | Estimated uplift |
|---|---|---|
| Warm HyperMove × GOAT reference (Match-6 weighted re-priced) | All | +5% |
| WebMCP v0.2 client-side surface (genuine technical differentiator) | Tenity + Wave + Tour | +3-7% |
| `xrpl-hub.phamnim.dev` visible binding surface | All | +2-5% |
| 12 Vietnamese tutorials concrete deliverable | Wave 9/10 + Tenity | +5-10% |
| Synthesis pitch (funnel vs SDK) | Tenity + Wave | +5% |

Conservative estimate: **+8% blended close-rate uplift** = **+$21K cash floor / +$66K with-pilots** = new total **~$288K floor / ~$896K with-pilots**.

Optimistic estimate: +15% blended = **+$40K floor / +$125K with-pilots** = new total **~$307K floor / ~$955K with-pilots**.

Both estimates are conditioning on the binding surface shipping and the 6 DMs sending. If neither happens, no uplift.
