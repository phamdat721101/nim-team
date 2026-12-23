# Daily working routine — Pham, HCMC (GMT+7)

> **Goal:** hit $1000/day cash run-rate by Day-60 (Aug 14, 2026). Cumulative $30K cash + $5K MRR by Day-30 (Jul 14). Mon Jun 16 ship-day = the gate.
>
> **Source:** locked in [`research/cross-product/2026-06-14-seller-hosted-marketplace-1000-per-day/`](../../research/cross-product/2026-06-14-seller-hosted-marketplace-1000-per-day/) sessions 07 + 08.
>
> **Capacity:** 60h/week sustainable. Target: 6 working days × ~10h/day. Sunday = recovery (mandatory).

---

## A · The 5 daily levers (the morning checklist, ~3 min)

Every morning, before opening any IDE:

```
[ ] L1 — Yesterday's lighthouse DM was sent? (yes/no)
[ ] L2 — Yesterday's MRR delta? (+ $X / 0 / − $Y churn)
[ ] L3 — This week's Mon ship-day commit on track? (yes/no/at-risk)
[ ] L4 — Grant pipeline status? (Wave 9 / Tenity / Flare / Initia / Sui Overflow)
[ ] L5 — Pham energy self-rating? (1-5; if ≤2, today is sales-only or rest)
```

If L5 ≤ 2 → today is a **rest or sales-only day**, no new code, no new research session.

If L1 = no for 2 days in a row → today must start with the missed DM, no exceptions.

If L3 = at-risk → trigger the [Tiger T1 mitigation](../../research/cross-product/2026-06-14-seller-hosted-marketplace-1000-per-day/09-pre-mortem.md#a--5-tigers-real-launch-blocking-risks): cut Anchor A scope.

---

## B · Energy-mapped time blocks (weekday default)

| Block | Time (HCMC) | Energy | Allowed work | Forbidden work |
|---|---|---|---|---|
| **Bootup ritual** | 06:00-06:15 | high | Read `_brain/`, set day's intent, check overnight DMs | Code, comms |
| **Deep block 1** | 06:15-09:00 | peak | Anchor A engineering (arb-mem code, contract deploy, smoke tests) | Email, Telegram, Slack |
| **Comms block** | 09:00-10:30 | high | Outbound DM of the day, reply to overnight Asia/EU msgs, Substack edit | New deep work |
| **Reviews + ops** | 10:30-12:00 | medium | PR reviews, deploy diagnostics, infra checks, one paid integration call | Research session writing |
| **Lunch** | 12:00-13:00 | – | Eat, walk, no screens | Phones, doom-scrolling |
| **Deep block 2** | 13:00-15:30 | medium-high | Anchor D demo build, Anchor E grant drafting, Substack drafts | New PRs (review-only after lunch) |
| **Loom + meetings** | 15:30-17:00 | medium | Lighthouse Loom calls (15min), partner DMs, scheduled calls (Vietnam evening + EU morning) | Heads-down code |
| **Light tasks** | 17:00-18:00 | medium-low | Schedule tomorrow's DM, queue Substack post, brain capture cron | Heavy code, complex grants |
| **Dinner** | 18:00-19:00 | – | Eat | Screens |
| **Substack + US DMs** | 19:00-21:00 | medium | Substack writing, Vietnamese tutorial drafts, US/SF outreach (US morning = HCMC evening) | New code, fatigued PRs |
| **Closeout ritual** | 21:00-21:15 | low | Write tomorrow's intent, log cash + lighthouse status, archive Telegram | Open new tabs |
| **Off** | 21:15+ | – | Read non-work, family, sleep | Anything work-adjacent |

**Net work hours: ~10h/day weekday × 5 + Sat 7h + Sun 0h = 57h/week.**

---

## C · Day-by-day theme rotation

Each weekday has a primary chain-rail theme + a fixed lighthouse-DM target. **The DM target is non-negotiable** — even on Anchor-A code days, the DM happens during the 09:00-10:30 comms block.

| Day | Primary theme | Secondary | DM rotation target | Cash gate |
|---|---|---|---|---|
| **Mon** | **Top-1 XRPL+Flare ship-day** + Substack publish | Top-3 arb-mem deploy | sqrDAO operator ([contact removed]) — Vietnamese-language opener | – |
| **Tue** | Top-1 (Wave 9 work, XRPL contract testing) | Top-3 arb-mem PRs | [contact removed] (APAC DAO + XRPL SEA) — English | – |
| **Wed** | Top-1 demo build + Top-2 GOAT BTC-LP demo | Top-3 | OverGuild HCMC operator — Vietnamese | – |
| **Thu** | Top-2 Initia grant draft + Initia demo | Top-1 follow-ups | [contact removed] (XRPL Vietnam ambassador) — Vietnamese | – |
| **Fri** | **Cash-gate retro** + grants polish + Substack #N+1 draft | Sui Overflow Walrus track work | 1 of 8 Cardano VN Builder Series alums (rotate weekly) — Vietnamese | **Friday cash gate runs 16:00-17:00** |
| **Sat** | Special: Jun 21 demo / Sui Overflow submission / partner Loom calls | – | Optional: 1 in-person coffee (HCMC) | – |
| **Sun** | **REST. No code. No DMs. No Substack writing.** Allowed: read, family, walk, journal. | – | – | – |

### Mon ship-day pattern (every Monday)

Monday is the **only day** with the entire Deep Block 1 (06:15-09:00) reserved for the Friday-locked Mon ship-day commit. No exceptions. If the commit doesn't ship Mon EOD:

- Tue 06:15-09:00 = recovery slot (finish the commit)
- Tue 09:00-10:30 = sales-only (push the lighthouse pipeline, no new code)
- The week's research session count drops by 1

### Fri cash-gate retro (every Friday 16:00-17:00, replaces 1 hour of Loom block)

Read in order:
1. `_brain/cadence/cash-arrival-log.md` — append this week's row
2. `_brain/sales/lighthouse-pipeline.md` — update conversion status of all 5 lighthouses
3. Lock next Monday's ship commit in `_brain/cadence/mon-ship-day.md`
4. Add the cash-gate footer to today's research session deliverable

The footer template:

```
## Weekly cash impact (Fri YYYY-MM-DD)

- Cash arrived this week: + $XXX
- MRR delta: + $YYY / − $W (churn)
- Lighthouse Loom calls held: N
- Mon ship-day shipped? yes/no/partial
- Grants advanced? Wave9: status / Tenity: status / Flare: status / Initia: status / SuiOverflow: status
- Pham energy avg this week (1-5): X
- Next Mon ship-day commit: <one-line>
```

---

## D · Morning bootup ritual (06:00-06:15, ~15 min)

Same 5 steps every weekday morning, in this order. Phone-only is OK; no laptop required.

1. **Hydrate + 3-min walk** (no screens — yes, before checking phone)
2. **Open `_brain/` in GitHub mobile** — read `cadence/daily-routine.md` if it's Monday; read `sales/lighthouse-pipeline.md` every day
3. **Run the 5-lever checklist** (section A above) — write answers in a one-line text note
4. **Set today's single intent** (1 sentence): *"Today I will ship X / land Y / send Z DM."* Just one. Write it.
5. **Skim overnight DMs** — flag urgent (red), important (orange), low (green). Don't reply yet — that's Comms Block at 09:00.

If step 3 produces L5 ≤ 2: **stop here, take a rest day or sales-only day.** Don't open the IDE. Don't draft a research session.

---

## E · Evening closeout ritual (21:00-21:15, ~15 min)

Same 4 steps every evening:

1. **Update `_brain/sales/lighthouse-pipeline.md`** — change today's row's "last touched" + "status" columns
2. **Log today's deliverable** — 1 sentence in a daily journal: *"Today shipped X / DMed Y / blocked on Z."*
3. **Lock tomorrow's intent** — 1 sentence (the Bootup ritual will pick this up)
4. **Phone airplane mode for 30+ min before sleep** — non-negotiable for L5 sustainability

If today shipped 0 deliverables AND 0 DMs sent → write a 1-line root-cause for tomorrow's bootup ("today blocked because…").

---

## F · The chain-priority routing (when in doubt, what to work on)

When you have an unscheduled hour and don't know what to do, route by this priority:

```
1. Mon ship-day commit not done?              → work that
2. Today's lighthouse DM not sent?            → send it
3. Top-1 XRPL+Flare deliverable open?         → ship it
4. Top-2 GOAT+Initia deliverable open?        → ship it
5. Top-3 Arbitrum+Sui marketplace?            → ship it (foundation)
6. bd-team brain federation?                  → defer to Week 5
7. None of the above                           → write Substack draft or rest
```

The routing is biased toward shipping cash-line work over substrate work.

---

## G · Special days (June 16 + June 21)

### Mon Jun 16 — pivot ship-day (the most-loaded day in the 30-day window)

8 deliverables locked from session 05 §H + session 08 Anchors A+B+F. **Tighter time blocks**:

| Time | Block |
|---|---|
| 06:00-06:30 | Extended bootup — read `mon-ship-day.md`, confirm 8 items, no surprises |
| 06:30-12:00 | Deep block — Anchor A (~5h): migration 027 + sellerPublishService + receipt route + endpoint resolver |
| 12:00-13:00 | Lunch |
| 13:00-16:00 | Deep block 2 — Anchor A continued + Anchor B (deploy mcp.phamnim.dev VPS) |
| 16:00-17:00 | Loom block — record 90s lighthouse demo for outbound DM (1 take, no perfectionism) |
| 17:00-19:00 | Anchor B-6 — publish Substack #14 + LinkedIn + Telegram drops |
| 19:00-21:00 | Anchor C — send DM #1 to sqrDAO with Loom link |
| 21:00-21:15 | Closeout |

If by 17:00 only 5 of 8 items are shipped → **defer the SellerEndpointRegistry.sol contract to Tue** (the 3 Tue spillover items become a Tue Deep Block 1 task).

### Sat Jun 21 — XRPL Japan Community Day demo

| Time | Block |
|---|---|
| 06:00-06:30 | Bootup |
| 06:30-09:00 | Final demo dry-run + 3 timing rehearsals |
| 09:00-12:00 | Sui Overflow Walrus track final submission (was supposed to be Fri 20, this is the buffer) |
| 12:00-13:00 | Lunch |
| 13:00-16:00 | Quiet/buffer block — review demo script one more time |
| 16:00-18:00 | XRPL Japan Community Day live demo (Zoom) — adjust to actual event time |
| 18:00-21:00 | Whatever the event runs into; networking; Q&A; capture follow-up DMs in `_brain/sales/` |
| 21:00 | Closeout |

If we win → email cash-team + draft Substack #15 (Sun morning, only exception to Sun rest)
If we don't win → still asset-monetize: Substack #14.5 = "What we shipped at XRPL Japan Community Day"

### Sun rest (every Sun, mandatory)

- **No code, no Substack writing, no DMs, no research sessions.**
- Allowed: read non-work books, walk, family, journal in plain prose, prep light meals
- 1 exception per quarter (e.g., Sun Jun 22 if Sat demo won — but track the exception in `_brain/cadence/sun-exceptions.md`)
- The Sun → Mon transition is the single highest-leverage moment in the week. Sleep ≥ 8h Sun night.

---

## H · The 4-rung autonomy ladder (when to delegate to agents)

From [2026-06-09 AI-native upgrade plan](../../research/cross-product/2026-06-09-ai-native-upgrade-plan/), Theo Taba's framework:

| Rung | Mode | Task examples |
|---|---|---|
| 1 | Pham asks the agent | Draft a DM, summarize a paper |
| 2 | Pham approves agent's output | Substack post drafts, grant section drafts |
| 3 | Agent auto-edits with bounded scope | Reply to DMs in Pham's voice for 24h, file a Wave 9 follow-up |
| 4 | Agent runs full autonomy | n-payment self-funding CL-LP loop, lighthouse-checkin sequence |

### Week-1 install (Mon Jun 16-Fri Jun 20)

| Agent | Rung | Source |
|---|---|---|
| `lead-DM-replier` | 2 (approval mode) | Skill: drafts Vietnamese-language replies for Pham to skim + send |
| `lighthouse-checkin` | 1 (asks-Pham) | Skill: every Wed afternoon, drafts a "still interested?" follow-up to non-converted lighthouses from Week N-1 |

### Week 2-3 add (Jun 23-Jul 6)

| Agent | Rung |
|---|---|
| `grant-drafter` | 2 (approval mode) — Pham reviews each grant section before submit |
| `substack-drafter` | 2 — drafts Vietnamese tutorials from English Substack posts |
| `operator-meta` | 1 — once a week, audits the cadence files and flags drift |

### Week 5+ aspirational

- `cross-product-brain-federate` — daily cron ingests L6 trace events from each product brain
- `lighthouse-loom-recorder` — auto-generates 60s personalized Loom from a template + lighthouse name

**Rung promotion rule:** an agent ships at Rung 1 first; promote to Rung 2 only after 7 consecutive days of zero edits required from Pham; promote to Rung 3 only after 30 consecutive days at Rung 2.

---

## I · Anti-patterns (what NOT to do)

1. ❌ **Skip the morning bootup** because "I'm already at the laptop." 15 min of structure saves 2h of drift.
2. ❌ **Send the lighthouse DM at the end of the day.** Send it 09:00-10:30 when the recipient's notifications are fresh in their feed.
3. ❌ **Open Telegram before the deep block.** Telegram has zero high-leverage signal in 06:15-09:00; it has 80% of the day's signal in 09:00-10:30 + 19:00-21:00.
4. ❌ **Schedule a meeting in the 06:15-12:00 window.** Push all meetings to 15:30-18:00 (or after dinner for US time zones).
5. ❌ **Reply to a partner DM mid-deep-block** "while it's fresh." It's never that urgent. Drag it to 09:00.
6. ❌ **Pull an all-nighter to ship a Mon ship-day.** A missed Mon ship-day is recoverable; a sleep-deprived week kills the next 4 weeks of energy.
7. ❌ **Write a research session on Friday afternoon.** Friday afternoon = cash-gate + grants polish only. New session writing happens Mon-Thu.
8. ❌ **Promote an agent from Rung 2 → 3 before 7-day clean run.** Premature promotion = a week of cleanup work.
9. ❌ **Take Sat off if Mon ship-day failed.** Sat is recovery slot for Mon ship-day misses.
10. ❌ **Take Sun off-rotation.** Sun rest is structural to L5 sustainability. Skipping it is the single biggest predictor of Week-3 burnout.

---

## J · Quick-reference one-pager (clip + paste into phone)

```
06:00-06:15  Bootup: 5 levers + intent
06:15-09:00  DEEP BLOCK 1 (Mon ship-day or top priority)
09:00-10:30  Comms + DM-of-the-day
10:30-12:00  Reviews + ops
12:00-13:00  Lunch
13:00-15:30  DEEP BLOCK 2 (Anchor D/E)
15:30-17:00  Loom + meetings
17:00-18:00  Light tasks
18:00-19:00  Dinner
19:00-21:00  Substack + US DMs
21:00-21:15  Closeout
21:15+       OFF

Mon: ship-day (XRPL/Flare + Substack)
Tue: Wave 9 + arb-mem PR
Wed: demo build + GOAT
Thu: Initia + grants
Fri: cash gate + Sui Overflow
Sat: special (Jun 21 demo / Sui submit)
Sun: REST

DM-of-day: Mon=sqrDAO · Tue=APAC DAO · Wed=OverGuild · Thu=XRPL VN · Fri=Cardano VN

If L5 ≤ 2 → rest day or sales-only day
If Mon ship-day fails → Tue 06:15-09:00 recovery
```

---

## K · The 30-day check (run once per Friday cash-gate)

Did this week move the needle on each of these 5 KPIs?

| KPI | Day-30 target | This week |
|---|---|---|
| Lighthouse Silver signups | 30 | + N |
| Lighthouse Gold signups | 5 | + N |
| Cumulative cash | $30 000 | + $N |
| MRR | $5 000/mo | + $N/mo |
| Pham energy avg (1-5) | ≥ 3.5 | X.X |

If 3 of 5 KPIs are off-track for 2 consecutive weeks → trigger the [pre-mortem mitigation playbook](../../research/cross-product/2026-06-14-seller-hosted-marketplace-1000-per-day/09-pre-mortem.md) (Tiger T1-T5 mitigations).

---

**This file is the rhythm, not the plan.** The plan is in [`research/cross-product/2026-06-14-seller-hosted-marketplace-1000-per-day/08-30-day-action-list.md`](../../research/cross-product/2026-06-14-seller-hosted-marketplace-1000-per-day/08-30-day-action-list.md). Read this file every Monday morning. Update it every Friday cash-gate.
