# 07 — Day 1 / 7 / 30 / 90 Action Calendar (named DMs + named PRs + Substack pipeline)

> **Use this file like an operations playbook.** Open it next to your terminal. Strikethrough each completed action. The plan succeeds by execution discipline, not by complexity.

## Day 1 — Thursday Jun 18, 2026 (today)

**Total Pham time: ~2.5 hours.** Window: tonight (after 22:30 ICT) + tomorrow morning.

### 1.1 — Send DM to Kevin Liu (~15 min) [HIGHEST PRIORITY]

Channel: X DM to @kevinliu (paste from [`../../goat/daily/2026-06-18-goat-briefing.md`](../../goat/daily/2026-06-18-goat-briefing.md) Q6).

```
Hi Kevin — Pham Nim. Thank you (and Ben / @0x1164) for the HyperMove / n-payment 
recognition under the GOAT AI Builder Grants Program. The Jun 16 article lists me 
as the underlying builder; Kinetic at signal.overguild.com is already the live 
demo as you noted.

Three asks for the expansion path:

1. arb-mem translator agent (EN→VI legal NDA translation) ported to BitVM2 V3 — 
the first production AI-agent demo on V3. ~22h sprint, lighthouse-grade. Frames 
naturally as "ThoughtProof for translation accuracy."

2. Vietnamese Developer Advocate slot under the Jun 10 program. The Vietnamese-language 
BTCFi DevRel chair is empty across the entire APAC builder graph — sqrDAO, APAC DAO, 
Superteam VN, Risein. I run that pipeline already (12-week tutorial cadence shipping 
since June). 4 GOAT-specific tutorials Q3 2026.

3. ERC-8004 cross-chain identity bridge between GOAT ↔ Celo ↔ Base ↔ Arbitrum — 
extends the n-payment v0.28 ERC-8004 helpers I already ship for Celo. ~10h sprint, 
public good for the entire ERC-8004 ecosystem.

Total expansion ask: $25-75K. Happy to scope per piece individually too. 

Working software → real demo on V3 → Vietnamese tutorials. The compounding plan.

15-min call this week works for me.

— Pham Nim (signal.overguild.com / npmjs.com/package/n-payment / phamnim.dev)
```

### 1.2 — Public ratification reply-thread (~15 min)

Channel: X reply on @GOATNetwork's Jun 16 announcement tweet (and on the @bxHyperMove thank-you tweet).

```
Honored to be the SDK behind HyperMove / 2nd GOAT AI Builder Grants project 🐐

n-payment v0.28.0 just shipped: 27 chains × 14 protocols, MIT, npm:
npmjs.com/package/n-payment

XRPL T54-canonical x402 in this release. RLUSD-first.

Vietnamese tutorial #1 lands Mon Jun 22.

Let's build, GOAT 🟧
```

### 1.3 — Identify @bxHyperMove handle status (~30 min)

Three approaches in priority order:
1. **Reply directly on @bxHyperMove's Jun 16 thank-you tweet:** *"Hi! Curious — is this the project handle or your team handle? Wiring up n-payment co-marketing for the v0.28 launch and want to make sure we tag correctly."*
2. **DM @bxHyperMove** if reply goes unanswered
3. **Ask Kevin Liu in Day-1.1 DM** as a secondary line: *"Quick clarifying Q on the @bxHyperMove handle — is that the GOAT-side project handle or a co-grantee?"*

**Resolution by:** Day 2 latest. Outcome modifies Day-7 plan (under Scenario C, Day-7 adds a co-grantee co-marketing call).

### 1.4 — Update n-payment README with HyperMove badge (~30 min)

Edit `/Users/phamdat/payment/n-payment/README.md` to add at the top, just under the hero section:

```markdown
> 🐐 **Featured in the GOAT AI Builder Grants Program (June 16, 2026)** — *"n-payment comes from Pham Nim, a Web3 developer-relations engineer and BTCFi builder."* — [GOAT Network announcement](https://www.goat.network/news/meet-hypermove-bitcoin-backed-payments-for-ai-agents). Live demo: [Kinetic on signal.overguild.com](https://signal.overguild.com/?mode=tokens).
```

Then publish a v0.28.1 docs-only release (~15 min) to ship the badge to npm.

### 1.5 — Substack post: "n-payment v0.28 + HyperMove ratification" (~45 min, drafted)

Use the v0.28 CHANGELOG entry + the HyperMove article quote as source. Title: *"n-payment v0.28 ships + HyperMove: the GOAT-funded chain-agnostic agent-payment SDK"*. Publish on phamnim.substack.com **today, not tomorrow**. The warmth window is widest now.

### 1.6 — Tweet thread (~15 min)

5-tweet thread on @phamnim:
1. v0.28 + HyperMove headline
2. The 3 facts that drive this (link to TL;DR section of the post)
3. The 27 × 14 capability matrix screenshot
4. CTA: "Try `npm install n-payment` + `client.fetchWithPayment(url)` in 5 minutes. README at github.com/phamdat721701/n-payment"
5. Sign-off: "Vietnamese tutorial #1 lands Mon. Building in public. 🟧"

### 1.7 — End-of-day review (~15 min)

Open [`08-kpi-dashboard.md`](./08-kpi-dashboard.md). Set Day-1 baseline:
- Substack subscribers count
- npm weekly downloads count
- Twitter follower count
- @bxHyperMove handle status (resolved/unknown)

Save baseline. Tomorrow morning's check is "did anything move overnight?"

---

## Day 7 — Friday Jun 26 (Week 1 ship-day)

**Goal:** v0.28 launch wave consolidated; first ecosystem grant filed; first catalog submission filed.

### 7.1 — GOAT Developer Advocate Program application (~90 min)

Channel: GOAT Network application form (per Jun 10 announcement).

**Application content** — single-page covering:
- Bio: "Pham Nim, n-payment SDK author (HyperMove, 2nd GOAT AI Builder Grants project, Jun 16 2026)"
- Languages: Vietnamese (native) + English (fluent)
- Distribution: phamnim.substack.com (1500+ subs by application time) + OverGuild HCMC + Cardano Vietnam Builder Series + sqrDAO + APAC DAO
- 90-day plan: 4 Vietnamese tutorials + 1 OverGuild presentation + 1 sqrDAO/APAC DAO talk + 1 GOAT-specific demo
- Ask: Vietnamese DevRel slot + monthly retainer if applicable

### 7.2 — Anthropic Skills Catalog submission (~120 min)

Path: Anthropic Skills submission portal. Package: `@phamnim/agent-payment` skill.

Pre-work (Day 1-3, embedded into Day-1 hours):
- Build the npm catalog package wrapping the 7 shell skills + TS API
- Generate skill metadata JSON
- Write skill description + 3 example invocations
- Capture 60s demo video (paid call on GOAT or XRPL)

Submission content:
- Skill name: `agent-payment`
- Description: "Pay for paid APIs (HTTP 402) on 27 chains via 14 protocols. Multi-chain wallet, policy engine, audit log, paid-MCP server, AP2 verifiable intent."
- Demo videos × 3 (one per chain family)
- Source: github.com/phamdat721701/n-payment (MIT)
- Trust signal: GOAT Builder Grants ratification

### 7.3 — Cursor MCP catalog submission (~90 min)

Path: Cursor MCP submission docs. Same package as 7.2.

### 7.4 — Vietnamese Tutorial Post #1 publish (~3 hours, Mon Jun 22 actually)

Wait — Tutorial #1 lands Mon Jun 22 per A3 calendar. Day 7 = Fri Jun 26 falls on **Week 2** in the Substack rhythm. Tutorial #1 already published Mon Jun 22 = Day 5. Day 7 ships Tutorial #2 prep.

### 7.5 — XRPL Wave 9 grant pre-application research (~1 hour)

Path: xrplgrants.org Wave 9. Grant size: up to $200K. Pham's anchor: T54-canonical x402 + RLUSD-first + 9 production XRPL files.

Action: read Wave 9 application form, draft initial responses (full submission Day-14).

### 7.6 — Day-7 review (~30 min)

Update KPI dashboard:
- Day-7 Substack subscribers (target: 1500)
- Day-7 npm downloads weekly trend
- @bxHyperMove handle status (target: resolved)
- Kevin Liu DM response status (target: replied)

If Kevin Liu hasn't replied by Day-7, send polite follow-up: *"Hi Kevin — circling back on the expansion ask. Any 15-min slot this week or next? Happy to do async too via DM."*

---

## Day 14 — Friday Jul 3 (Week 2 ship-day)

**Goal:** Pipeline live across 3 ecosystems; first Substack tutorial published.

### Actions due Day 8-14:
- [ ] Vietnamese Tutorial #1 published Mon Jun 22 (Week 1 in Substack rhythm — actually Day 4-5)
- [ ] Vietnamese Tutorial #2 drafted Wed-Thu Jun 24-25, published Mon Jun 29 (Week 2)
- [ ] **XRPL Wave 9 application filed** (~6h)
- [ ] **Flare FAssets Incentive Program application filed** ($30K target, July 2026 deadline) (~4h)
- [ ] Cursor MCP catalog submission filed (~90 min)
- [ ] Anthropic Skills Catalog submission status checked
- [ ] Kiro CLI native skill registry submission filed (~2h)
- [ ] arb-mem translator port — first 25% of work (architecture + skeleton, ~6h)
- [ ] 1 demo video published (60s skill-install) → cross-post to YouTube + X

**Cumulative grant pipeline weighted EV at Day-14: ~$60K**
- GOAT expansion: $25-75K @ 65% = $16-49K weighted
- XRPL Wave 9: $50K @ 50% = $25K weighted
- Flare FAssets: $30K @ 35% = $10.5K weighted

---

## Day 21 — Friday Jul 10 (Week 3 ship-day)

**Goal:** 5 grants in pipeline; arb-mem translator port 50%; 3 catalog submissions filed.

### Actions due Day 15-21:
- [ ] Vietnamese Tutorial #3 (paid MCP server in 30 min) published Mon Jul 6
- [ ] Vietnamese Tutorial #4 drafted; publishes Mon Jul 13
- [ ] **Stellar SCF #44/#45 application filed** ($30K target) (~4h)
- [ ] **Celo Frontier Pool / Citizenship grant application filed** ($25-100K) (~4h)
- [ ] arb-mem translator port — 50% of work (~10h)
- [ ] 2nd demo video published
- [ ] OpenAI Operator marketplace early-access application
- [ ] AgentKit catalog cross-listing PR filed
- [ ] Substack subscriber count check (target: 2000)

**Cumulative grant pipeline weighted EV at Day-21: ~$95K**

---

## Day 30 — Friday Jul 17 (Day-30 review milestone)

**Goal:** 5 of 5 must-hit Day-30 KPIs cleared.

### Day-30 must-hit KPIs (the cut/keep gate per README rule)

| # | KPI | Day-30 target | Hit? |
|---|---|---|---|
| 1 | Grant applications filed | ≥3 | [ ] |
| 2 | Catalog placements live or in review | ≥3 | [ ] |
| 3 | Substack subscribers | ≥1500 | [ ] |
| 4 | Vietnamese tutorials published | ≥4 | [ ] |
| 5 | Weekly npm downloads | ≥1000 | [ ] |

**Decision rule:** if <3 of 5 hit, cut the lowest-scoring anchor and re-allocate hours.

### Day-30 ship deliverables:
- [ ] arb-mem translator on BitVM2 V3 — 100% functional (~22h cumulative)
- [ ] `paid-mcp.phamnim.dev` directory site v1 launched (~8h)
- [ ] Initia Foundation grant application filed ($30-50K) (~4h)
- [ ] First lighthouse case study published (HyperMove integration) (~2h)
- [ ] 2 catalog placements LIVE (out of 8 targets)
- [ ] Day-30 retro Substack post drafted (Week 5 publish slot)

**Cumulative grant pipeline weighted EV at Day-30: ~$120K.**

---

## Day 60 — Friday Aug 14 (mid-quarter checkpoint)

**Goal:** half the locked deliverables shipped; pipeline expansion to $180-200K weighted.

### Actions Day 31-60:
- [ ] Vietnamese Tutorials #5, #6, #7, #8 published (Weeks 5, 6, 7, 8)
- [ ] Frax DAO grant application filed ($50K) (~4h)
- [ ] **OverGuild HCMC speaking slot** delivered (~8h prep + travel)
- [ ] **sqrDAO presentation** delivered (~4h prep)
- [ ] arb-mem translator demo Substack post (Week 8) published
- [ ] 5 catalog placements LIVE
- [ ] `paid-mcp.phamnim.dev` listing 25+ services
- [ ] 3rd lighthouse case study published
- [ ] Reciprocal cross-listings: AgentCash + BlockRun + Hyperspace + Cross402

**Cumulative grant pipeline weighted EV at Day-60: ~$180-200K. Expected funded cash by Day-60: $40-60K (1-2 grants closed).**

### Day-60 review

Same 5-KPI cut/keep gate, retargeted:

| # | KPI | Day-60 target | Hit? |
|---|---|---|---|
| 1 | Grant applications filed | ≥6 | [ ] |
| 2 | Grants funded (cash) | ≥1 | [ ] |
| 3 | Substack subscribers | ≥3000 | [ ] |
| 4 | Weekly npm downloads | ≥1500 | [ ] |
| 5 | Catalog placements LIVE | ≥5 | [ ] |

---

## Day 90 — Friday Sep 11 (final review)

**Goal:** 12 weeks compounded; pipeline closes at $215-300K weighted; 2000+ weekly npm downloads; canonical Vietnamese-language BTCFi+agent corpus owns the search slot.

### Actions Day 61-90:
- [ ] Vietnamese Tutorials #9, #10, #11, #12 published (Weeks 9, 10, 11, 12)
- [ ] NEAR Foundation grant application filed (~3h)
- [ ] arb-mem translator featured in GOAT ecosystem showcase
- [ ] 3-4 grants funded (target outcomes: GOAT expansion + XRPL Wave 9 + Stellar SCF + 1 of [Celo / Initia / Flare / Frax])
- [ ] `paid-mcp.phamnim.dev` listing 50+ services
- [ ] 5+ lighthouse case studies published
- [ ] 6+ catalog placements LIVE
- [ ] Day-90 retro Substack post published (Week 12)
- [ ] **Day-90 Q4 plan drafted** — what changes in Q4 vs this Q3 plan

**Final grant pipeline EV at Day-90: $215-300K weighted. Expected funded cash by Day-90: $80-120K (3-4 grants closed at avg $25-35K each).**

### Day-90 must-hit KPIs

| # | KPI | Day-90 target | Hit? |
|---|---|---|---|
| 1 | Grant applications filed | ≥7 | [ ] |
| 2 | Grants funded (cash) | ≥3 | [ ] |
| 3 | Substack subscribers | ≥5000 | [ ] |
| 4 | Weekly npm downloads | ≥2000 | [ ] |
| 5 | Catalog placements LIVE | ≥6 | [ ] |
| 6 | Vietnamese tutorials published | ≥12 | [ ] |
| 7 | Lighthouse case studies | ≥5 | [ ] |
| 8 | `paid-mcp.phamnim.dev` services listed | ≥50 | [ ] |

**8/8 must-hit at Day-90.** If 6/8, plan succeeded but underdelivered. <6/8 = re-plan Q4 from scratch.

---

## Named DM list (for Anchor A1 ecosystem grants)

| Ecosystem | Named contact | Channel | Day to send |
|---|---|---|---|
| GOAT | **Kevin Liu** (@kevinliu) | X DM | Day 1 ✓ |
| GOAT | **Ben** (@0x1164) | X DM after Kevin replies | Day 7-10 |
| GOAT | **GOAT DevRel** | Application form | Day 7 |
| XRPL | **Tequ** (@_tequ_) | X DM (warm via 6/11 XRPL session) | Day 14 |
| XRPL | **XRPL Foundation Wave 9** | Application form | Day 14 |
| XRPL | **t54.ai team** (already cited in v0.28 CHANGELOG) | Email + GitHub | Day 14 |
| Stellar | **SCF reviewer (rotating)** | scf-44/45 form | Day 21 |
| Stellar | **Risein partner course track** | Risein dev contact | Day 60 |
| Celo | **Frontier Pool / Self.xyz / Mento Labs** | Tier-3 form | Day 28 |
| Flare | **Hugo Philion** (@HugoPhilion) | X DM | Day 21 |
| Flare | **Max Luck** (@maxluck95) Head of Growth | X DM | Day 21 |
| Initia | **Initia Foundation** | initia.xyz/grants | Day 35 |
| Frax | **Sam Kazemian** (@samkazemian) | X DM | Day 60 |
| NEAR | **NEAR Foundation grants** | near.foundation/grants | Day 75 |

## Named PR list (for Anchor A2 + ecosystem standards contributions)

| Repo | PR | Day to file |
|---|---|---|
| github.com/phamdat721701/n-payment | v0.28.1 docs-only release with HyperMove badge | Day 1 |
| github.com/phamdat721701/n-payment | v0.29.0 with `@phamnim/agent-payment` skill catalog package | Day 7-14 |
| github.com/coinbase/agentkit | n-payment as compat skill | Day 21 |
| github.com/GOATNetwork/agentkit | n-payment as compat skill | Day 21 |
| github.com/XRPLF/XRPL-Standards | XLS-x402 spec discussion (per 6/11 session) | Day 28 |
| github.com/XRPLF/clio | small Clio PR (XLS-x402 envelope decoder) | Day 60 |
| github.com/MoonPay/open-wallet-standard | Stellar chain family contribution (12th family) | Day 75 |

## Substack pipeline (12 posts × 12 weeks)

See [`06-locked-3-anchors.md#anchor-a3-substack-12-week-vietnamese-pipeline`](./06-locked-3-anchors.md) for the canonical 12-post calendar with English + Vietnamese titles.

## Daily 30-minute morning routine (to make it sustainable)

1. **6:30-6:45**: Read Daily GOAT briefing (auto-delivered via [`../../goat/daily/INDEX.md`](../../goat/daily/INDEX.md))
2. **6:45-6:55**: Skim KPI dashboard ([`08-kpi-dashboard.md`](./08-kpi-dashboard.md)) — Substack subs, npm DLs, grant pipeline, catalog placements
3. **6:55-7:00**: Pick today's #1 GTM action from this calendar; block calendar time

That 30 min/day is the operational discipline that makes 12.5h/wk sustainable. Without the daily routine, this plan does not ship.

End of action calendar.
