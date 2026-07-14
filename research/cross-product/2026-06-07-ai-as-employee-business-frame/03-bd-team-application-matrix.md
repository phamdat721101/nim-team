# 03 — BD-team application matrix: Dan Martell BD chain × Pham's portfolio

> Apply Dan Martell's 5-stage chain (attention → leads → sales → delivery → retention) to Pham's actual operation as of June 7 2026. Identify the bottleneck. Map AI-agent replacements. Score each move on impact-vs-effort.

---

## A. Pham's current BD operation (the audit)

### Stage 1 — Attention

| Channel | Cadence today | Output today | Bottleneck? |
|---|---|---|---|
| Substack | ~1 post / 7 days; Pham writes 100% | 3 posts in 6 weeks (~7,500 words/post) | Quality strong; cadence inconsistent |
| Twitter / X | Burst-driven (around launches); Pham writes 100% | ~10 launches × 8-tweet threads | Cadence irregular |
| Hackathon submissions | 5+ submissions in 6 weeks | 2-3 hackathon wins / placements | Strong delivery, weak retention |
| Discord (Initia / Stellar / NEAR / etc.) | Reactive (replies only) | Pham reads, types, replies | **Volume cap = Pham's reading speed** |
| Brain-skill knowledge ingest | High-volume (40+ ingests in 6 weeks) | Substantive substrate | Not a bottleneck (already AI-assisted) |
| **Aggregate verdict** | | **Quality 9/10; cadence 5/10** | Cadence — Pham is the ceiling |

### Stage 2 — Leads

| Source | Volume / week | Touch | Bottleneck? |
|---|---|---|---|
| X/Twitter DMs | ~5–20 | Pham replies manually | **YES — every reply hand-crafted** |
| Discord DMs | ~10–30 | Pham replies manually | **YES** |
| Grant portal submissions | 2–3 | Pham drafts, copy-pastes from PRD-F templates | Templated; medium |
| Cold outreach | ~0 | None today | **GAP — no outbound at all** |
| **Aggregate verdict** | | | **STAGE-2 IS THE BOTTLENECK** |

### Stage 3 — Sales

| Type | Cadence | Process | Bottleneck? |
|---|---|---|---|
| Grant pitches | 3–5 / week | Substantive (60+ min each); templated | Not a bottleneck — Pham is fast |
| Partner meetings | 0–2 / week | Ad-hoc | Low volume; no calendar pipeline |
| Foundation DMs | 1–2 / week | Pham writes, sends, follows up | Low cadence |
| **Aggregate verdict** | | **Quality 8/10; volume 4/10** | Volume cap = Stage 2 funnel |

### Stage 4 — Delivery

| Workstream | Cadence | Output | Bottleneck? |
|---|---|---|---|
| n-payment npm releases | ~1 release / 4–7 days | v0.20 → v0.21 → v0.22 → v0.22.1 → (planned) v0.23 | Strong |
| PRD authoring | ~6 PRDs / sprint | Substantive | Strong (recent v0.23 PRDs ~110KB in 1 day) |
| README / CHANGELOG / Substack | Manual | Quality output | Quality 9/10; cadence good |
| Lighthouse customer onboarding | ~0 systematic | None | **NO SYSTEM** |
| **Aggregate verdict** | | **Strongest stage** | Stage 4 is healthy |

### Stage 5 — Retention

| Touch | Cadence | Status |
|---|---|---|
| Grant recipient check-ins | None | **NO SYSTEM** |
| Lighthouse customer 14/30/60-day reviews | None | **NO SYSTEM** |
| Hackathon team re-engagement | Anecdotal | **NO SYSTEM** |
| Foundation relationship maintenance | Reactive | Weak |
| **Aggregate verdict** | | **WEAKEST stage in the entire chain** |

---

## B. The bottleneck diagnosis (per Dan Martell's heuristic)

> *"Most businesses bottleneck on attention or leads. Just start there."*

For the bd-team:

| Stage | Score (1–10) | Bottleneck rank |
|---|---|---|
| 1. Attention | 7 (quality high, cadence inconsistent) | #3 |
| 2. **Leads** | 4 (Pham is the only responder; no outbound) | **#1 — THE BOTTLENECK** |
| 3. Sales | 6 (volume capped by stage 2) | #4 |
| 4. Delivery | 9 (extremely strong) | #5 |
| 5. **Retention** | 2 (no systems exist) | **#2 — silent leak** |

> **Action priority:** fix LEADS first (highest immediate revenue lift; per Dan Martell), then RETENTION (highest LTV protection; per the 7× rule). Attention third (cadence regularization). Sales and delivery do NOT need work in the next 30 days — they're already strong.

---

## C. AI-agent replacement matrix (per workflow)

| # | Workflow | Today (Pham) | AI agent (target) | Vendor | Day | Hours/wk reclaimed |
|---|---|---|---|---|---|---|
| 1 | Discord DM read + reply (Initia/Stellar/NEAR/XRPL) | Manual | Get Revieo or Manus + Pham's voice clone | Get Revieo | Day 4 | ~6 |
| 2 | X DM read + reply | Manual | Same | Get Revieo | Day 4 | ~3 |
| 3 | Outbound DM personalization (cold to grant officers, foundation leads) | None — gap | Manus + custom prompt with research-on-target | Manus | Day 8 | (new capacity, ~50 contacts/wk) |
| 4 | Grant portal application drafting | Templated; ~60 min/grant | Claude Code with PRD-F template + project context | Claude Code | Day 10 | ~3 |
| 5 | Substack drafting | Manual; ~4 hrs/post | Claude Code with brain-skill reference + Pham voice | Claude Code | Day 12 | ~3 |
| 6 | Tweet thread drafting | Manual; ~30 min/thread | Same as #5 | Claude Code | Day 12 | ~1 |
| 7 | Hackathon submission README | Manual; ~2 hrs/submission | Claude Code with template | Claude Code | Day 14 | ~2 |
| 8 | Lighthouse customer 14-day check-in | None — gap | Latch or DIY (n-payment-served MCP) | Latch / DIY | Day 22 | (new capacity, ~5 customers/wk) |
| 9 | Renewal/upsell flagging on grant recipients | None — gap | Latch or DIY | Latch / DIY | Day 22 | (new capacity) |
| 10 | Lead scraping (find new XRPL/Stellar/Initia operators each week) | Reactive (when ingesting) | Apex with weekly cadence | Apex | Day 7 | (new capacity, ~100 leads/wk) |
| 11 | Phone qualifying (when grant-officer offers a call) | Pham takes the call | Your Atlas | Your Atlas | Day 11 | ~2 |
| 12 | CHANGELOG / README rewrites | Manual | Claude Code | Claude Code | Day 14 | ~1 |
| **Total** | | | | | | **~21 hrs/wk reclaimed + 2 new capabilities** |

> Pham's current BD time budget (estimate): ~45 hrs/wk on BD activities + ~30 hrs/wk on engineering. Reclaiming 21 hrs/wk on BD = nearly half of BD time freed for **first-10% strategic work** (defining "what does done look like") + **final-10% closing work** (personal touch, decisions). The remaining 80% goes to AI.

---

## D. Per-product AI-agent prioritization

Pham runs 9+ portfolio projects. Apply the 80/20 rule: which projects deserve dedicated agents?

| Project | Current activity / week | Dedicated agent worth it? |
|---|---|---|
| **n-payment** | 5+ releases planned (v0.23–v0.30); high BD cadence | **YES — dedicated "n-payment BD agent"** |
| **OpenX** | Hackathon submission cycle + grant pipeline | **YES — dedicated agent for Sui/Walrus comms** |
| **Kinetic** | Somnia/LiFi cohort 2; building toward $25K cross-chain volume | **YES — focused agent** |
| **Stellar (n-payment)** | SCF #44 in flight + ongoing Stellar foundation BD | **Shared n-payment agent + Stellar persona** |
| **NEAR** | Cross-product upgrade plan; $500K combined grant | **Shared n-payment + OpenX + Kinetic agent + NEAR persona** |
| **Creditcoin** | $100K CEIP grant submitted; SpaceCoin partnership | **Shared n-payment + Creditcoin persona** |
| **Minebean** | One-off integration thesis; lighthouse customer | **Shared n-payment + Minebean persona** |
| **Fhenix / Morph / Virtuals** | Lower cadence | **No dedicated agent; use shared n-payment agent** |
| **bd-team itself** | Cross-product orchestration | **YES — dedicated "bd-team operator agent" that delegates to product-specific agents** |

> **3 dedicated agents + 1 operator-level meta-agent = 4 total.** Each handles a specific portfolio slice; the meta-agent routes inquiries to the right specialist agent.

---

## E. The reflexive loop (Gstack frame 6 application)

Every AI-as-employee deployment compounds:

```
AI agent does outreach (Stage 2)
    │
    ▼
More leads enter Stage 3 (Sales)
    │
    ▼
More grant pitches sent → more $$$ in pipeline
    │
    ▼
Pham reclaims hours → invests in product (Stage 4 deeper)
    │
    ▼
Better products → better hackathon wins → better attention (Stage 1 stronger)
    │
    ▼
More attention → more leads → loop closes faster every cycle
```

**Trigger:** First AI-handled DM reply on Day 4.
**Brake:** AI replies that damage relationships (false promise, wrong info). **Mitigation:** every AI reply gated on a Pham approval click during Days 4–7; approval rate >95% before going fully autonomous Day 8.

---

## F. What this means for n-payment dogfood (the cross-product killer move)

**The strongest narrative move available to the bd-team in 2026:**

> *"We built the agentic-payment SDK. Then we used it to run our own business. Every BD AI-agent in our team is a paid customer of n-payment's MCP server. We are lighthouse customer #1 for our own product."*

The mechanic:
1. Pham deploys 4 BD agents on Day 4–22
2. Each agent's API calls (LLM completions, tool calls, web searches) are paid via n-payment MCP server
3. n-payment dashboard shows real revenue from real internal traffic
4. Substack #4 writes itself: *"We replaced our BD ops with AI agents — and every AI call paid n-payment $0.001"*

**This is the proof point that no competitor can copy.** Coinbase MCP can't dogfood itself for BD because Coinbase's BD is 2,000 humans. Halliday can't because Halliday is enterprise-only. **n-payment is the only agentic-payment SDK whose builder is also its first power-user.**

---

## G. The 3 highest-impact-low-effort moves (start here Day 1)

| # | Move | Effort | Impact | When |
|---|---|---|---|---|
| 1 | **Get Revieo on X/Discord DMs** | 1 hour signup + 1 day prompt-tuning | Reclaim ~9 hrs/wk; unblock LEADS bottleneck | Day 4 |
| 2 | **Claude Code + n-payment PRD-F template for grant drafting** | 30 min — already in workspace | Reclaim ~3 hrs/wk; faster grant submission | Day 1 |
| 3 | **Latch or DIY lighthouse-customer check-in agent** | 2 hours setup | Close the RETENTION leak (largest LTV at risk) | Day 22 |

> Three moves. Zero shippable code from Pham. ~12 hrs/wk reclaimed. Foundation for the next 27 days of the rollout.

---

## Cross-references

- Source video: [`01-source-summary.md`](./01-source-summary.md)
- Market: [`02-market-intel-ai-as-employee.md`](./02-market-intel-ai-as-employee.md)
- Gstack: [`04-gstack-15-frame-application.md`](./04-gstack-15-frame-application.md)
- Rollout: [`05-camcorder-method-30-day-rollout.md`](./05-camcorder-method-30-day-rollout.md)
- n-payment v0.23 PRD package (the dogfood target): [`../../n-payment/2026-06-07-iusd-initia-integration/`](../../n-payment/2026-06-07-iusd-initia-integration/)
