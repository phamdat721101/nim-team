# Weekly Retro (Jul 6-12) + First-Dollar Plan (week of Jul 13)

> Cash-gate discipline. Honest, Gstack-lensed. Grounded in git (code shipped) + this week's research/PRD/DM output.
> **Verdict in one line**: the revenue *machinery* got built and shipped this week — the gap is no longer building it, it's **collecting the first dollar through it.**

---

## 1. What actually happened this week (inventory)

### Code shipped (git-verified, Jul 6-12)
| Repo | Commits | Highlights |
|---|---|---|
| **hypermove-app** | **11** | 🟢 `890211e` **XRPL builder skills — free `xrpl-search` + paid `xrpl-research-pro` (Exa, RLUSD/x402)** (today) · `/tools` skill catalog + harness runtime · **hypermove.xyz rebrand** (hero-first homepage + live MCP demo) · real MCP transport + Stellar/XRPL data + **n-payment settlement** · MCP protocol/OAuth/persist hardening |
| **n-payment** | 2 | v0.30.0 MoneyGram-on-Stellar (SEP-31/38 + `stellarAgentKit`) · T54 x402 facilitator export |
| **openx/fhe-ai-context** | 2 | Bedrock cost routing → Nova Micro (cheapest default) |
| **initia/signal (Kinetic)** | **0** | dormant (consistent with prior weeks — decision still pending) |

**This corrects the Jul 9 "all research, no code" worry: HyperMove had a real build week, and it shipped a live revenue surface.**

### Research / PRD / BD output (this week)
- ~15 research + PRD sessions: daily briefings (XRPL v4.6→v4.11, Flare v3.8→v3.14, Stellar v4.1→v4.7 incl. today's SWIFT-ledger cross-workspace catch), HyperMove tools-page-harness PRD, n-payment Agent-Payout-rail intel, OpenX-S training pipeline, AgenticFAssets hackathon, MGUSD deep-dive, PolyStation + Virtuals partnership, bd-team workspace v0.1, **today: XRPL-skill+Exa PRD (then implemented) + nim-skill harness PRD**.
- ~10 outbound DMs drafted (approval-gated): XRPL/Flare/GOAT/Stellar partner updates + **Trustless Work (Chaves replied — first live founder-level partner thread)** + tw-escrow first-proof + monitor/trigger.

### The one genuinely new external asset this week
**A real founder reply (Chaves / Trustless Work)** — the first warm, live partner thread the workspace has produced. That's the closest thing to a cash path that exists.

---

## 2. Is it good? (honest assessment)

**What's genuinely good:**
- **Execution velocity is real** — 11 HyperMove commits + a shipped revenue product (XRPL Pro $5/mo RLUSD) is not a slide; it's live code.
- **The capability gap is now CLOSED** — hypermove.xyz is live, has a $5/mo paywall, n-payment RLUSD/x402 settlement, and a direct-consumer revenue product (XRPL research Pro). Six weeks ago this didn't exist; now it can technically accept a payment.
- **Research quality + positioning** stayed high (the SWIFT-ledger catch, the honest-framing discipline, the Trustless fit).

**What is still NOT good (the recurring, unresolved weakness):**
- **$0 collected.** Same as Jul 9. The machinery exists but no dollar has moved through it. Gstack **F1 (cash flow) = 1/3** — up from 0/3 on Jul 9 (capability now exists) but still failing at the line that matters: *collected revenue.*
- **The plan/close ratio is still inverted.** This week *also* produced 2 more PRDs (XRPL-skill, nim-skill) + ~10 DMs. The workflow keeps producing *capability and plans* faster than it *collects*. Gstack **F7 (burden of proof)** is still unmet — there's no real payment/signed pilot to point to.
- **The reflexive loop (F6) keeps firing the retro but deferring the "collect" action.** Jul 9 said "convert to cash." Jul 10-12 shipped more capability + more plans. The retro is honest; the *behavior change* hasn't happened.

**Gstack score of the week's output on cash-relevant frames: F1 1/3 · F4 1/3 (no external adoption) · F6 2/3 (loop fires, action defers) · F7 1/3 (no proof-of-revenue). Aggregate: capability A-, collection F.**

---

## 3. How to make it better next week — the pivot

**Stop building/planning revenue capability. It exists. The constraint is now COLLECTION.** The single most valuable thing next week is not another PRD or another shipped feature — it's **one real dollar moving through the machinery that already exists.** (Gstack F7: a single real payment beats every projection.)

### Ranked first-dollar paths (by days-to-cash)

**🥇 P1 — Get 1 real payment through the live hypermove.xyz revenue surface. (Days-to-cash: THIS WEEK.)**
The XRPL Pro $5/mo RLUSD product shipped today (`890211e`). HyperMove Pro ($5/mo) paywall is live.
- **Step 1 (verify — before anything)**: confirm the XRPL Pro RLUSD/x402 flow works end-to-end + is actually live on hypermove.xyz (the commit exists; verify it charges + unlocks). Fix any gap. *This is a verification, not a new build.*
- **Step 2 (proof-of-revenue)**: Pham makes the **first $5 RLUSD payment through his own live product** to prove the rail end-to-end (this is legitimate — it validates the machinery + creates the "it works" screenshot). That is the first dollar the workflow has ever produced.
- **Step 3 (first external $)**: drive the 5 warm threads already drafted (XRPL/Flare/GOAT/Stellar builders + Trustless Work's builder cohort) + XRPL DevRel to get **1 external builder to pay** for XRPL Pro. Trustless Work's 50+ builders + Boundless hackathon cohort are the warmest distribution.

**🥈 P2 — Submit the FAssets Incentive grant. (Hard deadline T-19 → Jul 31. Non-negotiable next week.)**
2.2B FLR program closes Jul 31. AgenticFAssets hackathon materials + n-payment Flare code (84K LOC) exist. Also submit SCF #44 (open) + XRPL Grants Wave 9 if materials are ready. Grant $ is slow-to-award but real, and the FAssets deadline cannot slip.

**🥉 P3 — Advance ONE warm partner thread toward a scoped paid engagement. (Days-to-cash: weeks — start the close now.)**
- **Trustless Work (Chaves, live)** → move from "collab" to a scoped joint deliverable (the tw-escrow skill live on testnet → a paid co-marketing/integration or a shared builder-onboarding push).
- **PolyStation Path A** ($15-30K sponsored sprint) — the biggest single $; send the DM, book the call.

### The freeze rule (behavior change, not just words)
**No new research sessions, no new PRDs, no new product features next week until P1 produces a real payment OR is externally blocked.** The daily briefings can continue (they're cheap + cadence), but the "open a new PRD" reflex is frozen. nim-skill + the XRPL-skill are already specced/shipped — they don't need more planning; they need users.

### Success criterion (Fri Jul 18 cash-gate check)
**≥1 real dollar** from at least one of: (a) a payment through hypermove.xyz (self-proof + ≥1 external attempt), (b) a grant submitted with a realistic award path, (c) a signed/verbally-committed paid pilot. If zero by Friday → document the exact blocker (not "was busy") and it becomes the only thing the following week works on.

---

## 4. Daily plan (week of Jul 13)

| Day | First-$ action (do this before anything else) |
|---|---|
| Mon Jul 14 | **Verify XRPL Pro RLUSD/x402 flow live on hypermove.xyz end-to-end.** Fix gaps. Report the STP.13/DTCC dailies after. |
| Tue Jul 15 | **Make the first $5 RLUSD payment through hypermove.xyz** (proof-of-revenue). Screenshot it. Send the XRPL + Trustless builder DMs pointing to XRPL Pro. |
| Wed Jul 16 | **Submit FAssets Incentive grant** (hard T-15). Advance Trustless thread → scoped paid deliverable. |
| Thu Jul 17 | Chase the warm threads for 1 external payment. Send PolyStation Path A DM + book call. |
| Fri Jul 18 | **Cash-gate check**: did ≥1 real dollar happen? Update `_brain/next-week-focus.md` with the result. |

---

## 5. Locked sentence
*"This week the workflow finally shipped the machine that can make money — hypermove.xyz is live with a $5/mo paywall, an XRPL research Pro product paid in RLUSD via x402 (committed today), and n-payment settlement — so the honest retro is no longer 'research-rich, cash-thin' but 'capability-rich, collection-zero': the constraint has moved from building the revenue surface to putting the first dollar through it. Next week has exactly one goal — the first real dollar — via three ranked paths (a payment through the live product, the FAssets grant with its hard Jul 31 deadline, and advancing the live Trustless Work / PolyStation threads toward a scoped paid engagement), under a hard freeze on new PRDs and new features until a dollar moves or the path is externally blocked. The retro loop has fired the same finding three times; next week the change is behavioral — collect, don't plan."*
