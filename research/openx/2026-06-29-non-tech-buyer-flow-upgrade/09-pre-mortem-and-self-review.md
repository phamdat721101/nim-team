# 09 — Pre-mortem & self-review

Three-section stress test of PRD-K, plus a Day-12 ship gate.

## 5 Tigers (real problems, weighted by probability × impact)

### T1 — Coinflow latency exceeds 30 s in production OR Coinflow doesn't support Arbitrum-Sepolia USDC settlement

**Probability:** 25 %. Coinflow's primary published flow is Solana + Base; their May 2026 docs show Base USDC with ~10 s latency. Arbitrum-Sepolia (OpenX's chain post-Sui-removal Jun 10-14) is supported but less battle-tested.

**Impact:** high. K1 ships but feels broken; non-tech buyers abandon the modal during the second poll.

**Mitigation:**
- Day-3 (T-018) verify Coinflow's Arbitrum-Sepolia testnet latency before staging flip. If > 15 s, switch fallback to **Coinbase Onramp** (eco.com Jun 2026 benchmarks: ~12-18 s) or **MoonPay** (~15-20 s) via the `coinflowAdapter` interface — the adapter is provider-agnostic by design.
- Loading state in `<BuyCreditsModal>` shows a 30-s progress bar with explicit "Apple Pay takes ~10 s, card can take 20-25 s" copy. **Sets expectations** so the buyer doesn't abandon early.
- Cache the Coinflow widget URL for 60 s — buyer can reopen the modal without re-init.

**Weighted risk:** 25 % × high = 1.25

### T2 — Atomic spend race condition causes double-charge under concurrent load

**Probability:** 15 %. The `FOR UPDATE` lock + idempotency key design is correct, but production Postgres at high concurrency (≥ 50 simultaneous spends from one user — unlikely but possible via webhook replays) is the edge case.

**Impact:** high if it lands in production — refunds + customer-service workload + trust hit.

**Mitigation:**
- T-026 unit test explicitly tests 10 parallel spends from a $3 balance.
- T-028 concurrent E2E test against staging.
- Idempotency key in `credit_transactions.external_ref` UNIQUE constraint prevents webhook double-credit.
- Worker-side cron `reconcileBalances` runs nightly to detect any drift between `buyer_credits.balance_usdc` and the sum of `credit_transactions` for that user — alerts Slack if delta > $0.01.

**Weighted risk:** 15 % × high = 0.9

### T3 — Zalo OA bot integration stalls (Zalo Business approval delays or API changes)

**Probability:** 40 %. Zalo OA approval typically takes 2-5 business days; Pham would need to submit the OA application by Day-1 to receive approval by Day-9. Zalo Open API has shipped breaking changes in the past (Jan 2026 v2 → v3 migration).

**Impact:** medium. K3 ships email + push without Zalo; Zalo adds at most 20 % of the Vietnamese-only conversion uplift. Total impact: ~5 % of overall buyer-conversion delta.

**Mitigation:**
- Pre-flight (H-7 days before sprint start, i.e. Mon Jul 6): submit Zalo OA application + reserve `@openx_vn` handle.
- If Zalo approval is delayed past Day-9, ship K3 with email + push + webhook (3/4 channels) and add Zalo in a v0.1.1 patch when approved. The schema (`zalo_subscriptions` table) is already in mig 037 — no schema change needed.
- Document the Vietnamese acquisition channel risk in the Substack #18 retro so the workspace knows.

**Weighted risk:** 40 % × medium = 1.4

### T4 — Pham calendar overflows; sprint slips past Fri Jul 24

**Probability:** 50 %. Pham's existing Q3 calendar already includes: `openx-builder-skill` v0.1 ship Mon Jun 29 + Vietnamese tutorial cadence + Q3 hackathon ride-alongs. PRD-K's 60h is realistic but tight.

**Impact:** medium. Each extra day delays Substack #18 retro + delays Day-30 KPI data collection by the same. Does not break anything.

**Mitigation:**
- Sun Jul 19 mandatory rest is non-negotiable — even if behind schedule.
- Mid-sprint gate Fri Jul 17 (T-029): if K1 + K2 demo isn't green-lit, **freeze K3 + K4 to the v0.1.1 cycle** (Aug 1-7). Ship K1 + K2 alone — Day-30 conversion uplift from those two alone is ~70 % of the projected total.
- Day-12 ship gate Fri Jul 24 has 4 criteria; passing 3 of 4 unlocks production flag flip.

**Weighted risk:** 50 % × medium = 1.5

### T5 — Day-30 conversion doesn't shift (PRD-K is built but cohort doesn't materialize)

**Probability:** 30 %. The cohort assumption (~500 unique attempts/month into the new flow) is based on Substack #16 (Jun 28) + the 100-users plan (2026-06-22) — both pre-launch. If Substack #16 doesn't drive traffic, PRD-K becomes a feature waiting for buyers.

**Impact:** medium. PRD-K is durable infrastructure; even at 100 buyer attempts/month, the relative conversion uplift still validates the design. The cash impact is lower than projected but not zero.

**Mitigation:**
- Substack #18 retro post is the explicit demand-generation lever — ship within 7 days of PRD-K production flag flip.
- 6 outbound DMs ride the Jun 28 / Jun 29 wave: Coinflow ops + Privy DevRel + Anthropic Skills team + 3 Pham founder-friends who fit Persona 3 (Bangalore SaaS founder profile).
- Vietnamese OverGuild + sqrDAO push for Persona 1 (Linh).
- Cold email to Mary's persona (US hospital admin) via Boston OpenX Health vertical work (2026-06-25 v3).
- Worst case: PRD-K becomes the **necessary substrate for the Q3-Q4 enterprise pilots** the workspace is targeting. Even 0 organic conversions Day-30 doesn't kill the value.

**Weighted risk:** 30 % × medium = 0.9

**Total weighted Tiger risk: 5.95 / 15** — at the upper edge of healthy ship-it zone (< 6/15). T3 + T4 together account for ~50 % of the risk; both have explicit Day-N mitigations.

## 5 Paper Tigers (look like problems but aren't)

### PT1 — "OpenX should ship a $20/mo subscription tier to compete with Cowork directly"

**Dismiss.** Cowork wins subscription unlimited. OpenX wins variable use (the 5-persona analysis shows ~74 % drop today → ~11 % post-PRD-K is concentrated in bursty-use personas). Adding subscription dilutes the structural advantage. Subscription is a Q3-Sep candidate; *not* a PRD-K v1 dependency.

### PT2 — "Coinflow is a single point of failure — what if they change pricing?"

**Dismiss.** The `coinflowAdapter.ts` interface (`initTopupSession` + `verifyCallback`) is 3 methods. MoonPay, Transak, Crypto.com Pay, Coinbase Onramp all support the same shape. Provider switch is a < 2-hour task. The adapter is **strictly provider-agnostic** by design.

### PT3 — "Non-tech buyers won't trust putting $25 of credit in a marketplace they just discovered"

**Dismiss.** Persona walkthrough explicitly shows Persona 4 (Maria journalist) is comfortable with $10 in-app credit because she does this for newspapers all the time. The $5 minimum preset is the de-risked entry. The cost asymmetry is **$5 to evaluate** vs **$20-$200/mo Cowork subscription** to do the same.

### PT4 — "Email delivery + Zalo + push is overkill — just keep on-page"

**Dismiss.** Persona 1 (Linh lawyer) explicitly closes the tab and never returns if no email delivery. Persona 5 (Henry parent) has 12 min between meetings. **3 of 5 personas have a 30-70 % conversion lift from off-page delivery alone.** This is the cheap-but-load-bearing leg of PRD-K.

### PT5 — "The `/v4/billing/*` FHE per-agent path is what privacy-paranoid buyers want — we should make THAT the primary"

**Dismiss.** The 2026-06-25 OpenX Health vertical session already showed that privacy-paranoid hospital admins want **TEE attestation per inference** (a property of the agent run, not the funding source). They explicitly do NOT want to hide their balance from the marketplace — they want compliance attestation. The PRD-K credit pool gives them that via standard `paid_calls` + on-chain receipts; the FHE path stays for the niche 5-10 % of buyers who want balance hidden too.

## 5 Elephants (unspoken concerns)

### E1 — Pham is the single point of failure for the entire stack — if Pham gets sick mid-sprint, the whole thing halts

**Surface honestly.** True. PRD-K is ~60 hours of Pham-only engineering across 12 days. No team. Sunday Jul 19 rest is mandatory but doesn't recover from a multi-day outage.

**Action:** Day-5 Fri Jul 17 mid-sprint gate is the structural hedge. By that date, K1 + K2 must be staging-demo-able. If a multi-day Pham-outage happens **before** Day-5, the whole sprint reschedules to v0.1.1 Aug 1-15. If **after** Day-5, K1 + K2 ship alone with K3 + K4 deferred to v0.1.1.

The sprint is also designed to be **resumable**: each day's commits stand alone; rolling forward from any day requires only the cumulative migration + cumulative service files. No flat-state mid-day artifacts.

### E2 — "Credit pool" is mechanically simple but operationally hard — KYC / sanctions / tax handling are unsexy but mandatory

**Surface honestly.** Coinflow handles KYC + sanctions screening at the onramp boundary (their compliance, not ours). But OpenX still has tax obligations on per-call revenue + the credit pool itself may trigger money-transmitter or e-money licensing depending on jurisdiction.

**Action:** Day-1 of sprint includes a 30-min legal-review call with the workspace's outsourced compliance counsel ($2-5K from the Q3 budget). Frame the question: *"Does running a USDC credit pool for a marketplace, where credits can be spent on third-party agents but not withdrawn back to fiat, require e-money licensing in the US / EU / Vietnam?"* (Spoiler: **probably not, because no fiat withdrawal exists** — this is the same legal posture as App Store credit). Document the answer in `docs/SECURITY.md`. If counsel says yes for any jurisdiction, scope OpenX to ex-that-jurisdiction at v1.0.

### E3 — Customer support burden — 500 non-tech buyers means ~50 support tickets/month

**Surface honestly.** Email questions, refund requests, "I tapped Apple Pay but no credit showed up," etc. Pham can't run support solo at that volume.

**Action:**
- Self-service `/help` page in v1.0 with 10 FAQs (mostly Coinflow flow questions)
- Email auto-responder routes to a Telegram group monitored by Pham + 1 hire (Q3 Aug allocates $500/mo for a part-time VA from the workspace pipeline)
- Refund workflow: `tx_type='refund'` in `credit_transactions` + manual Pham approval via Telegram bot (15 min/day)
- After Day-30 KPI review, decide whether to auto-route ≤$5 refund requests vs escalate to manual

### E4 — Reputation risk: the first publicly-visible PRD-K crash / bug becomes the OpenX brand on X

**Surface honestly.** Substack #18 retro is the marketing surface. If the K1 modal hangs / K2 over-charges / K3 emails leak / K4 verb migration breaks the existing flow — the screenshot goes viral and the brand takes a hit.

**Action:**
- 24-hour staging soak before production flag flip (T-058 explicit).
- Master flag `FEATURE_BUYER_CREDITS=false` toggle from `/admin` panel ≤ 30 seconds. Pham keeps the toggle bound to a hotkey.
- Sentry / Postmark error monitoring on every K-namespaced log line, alerted to Telegram.
- The first 100 users on production are explicitly framed as "preview" in the Substack #18 retro — sets expectations for any rough edges.

### E5 — Long-term: subscription tier and Stripe Connect fiat payouts will eventually replace this credit-pool model

**Surface honestly.** True. PRD-K v1 is a 12-18 month bridge. Q3 Sep subscription tier + Q4 Stripe Connect payouts are the eventual destination. The credit pool then becomes a "pre-paid override" for users who want it.

**Action:** Schema is designed to absorb both:
- `buyer_credits.currency` accepts EUR / VND for multi-currency later
- `credit_transactions.tx_type` accepts `subscription_credit` for auto-topup
- `paid_calls.method` already accepts `credit_pool` and could add `subscription` / `connected_account`

No throwaway code in PRD-K. Every primitive composes forward.

## Ship-gate Day-12 (Fri Jul 24)

Decision rule: 4 criteria. Each must be **green** for production flag flip.

| # | Criterion | Pass condition |
|---|---|---|
| 1 | `scripts/smoke-buyer-full-flow.ts` runs green | E2E from cold session through `/jobs/<id>` view in < 90 s |
| 2 | K1 Coinflow real-money latency ≤ 20 s on a real Apple Pay sandbox session | Measured 3 times; median ≤ 20 s |
| 3 | K2 atomic spend test under 10x concurrent load shows zero double-charge | T-028 concurrent test passes 3 times in a row |
| 4 | K3 delivery worker dispatches email + push within 30 s of result-ready | Smoke shows email/push received within 30 s; Zalo deferred if not approved |

Decision rule:
- **4/4 green** → flip `FEATURE_BUYER_CREDITS=true` on production at end of Day-12; Substack #18 retro at end of Day-13 (Sat Jul 25)
- **3/4 green** → flip the 3 passing sub-flags; document the deferred one in the retro
- **2/4 green** → freeze; write 1-page retro; reschedule to v0.1.1 Aug 1-15
- **≤ 1/4 green** → full freeze + escalation review with workspace v2 plan operator-mode

## What walks away regardless of $X outcome

Even if Day-30 conversion lift is 0 (~$0 incremental cash) and only Day-90 hits target:

1. **Schema and infrastructure** — `buyer_credits` + `credit_transactions` + `result_deliveries` + `zalo_subscriptions` tables are usable for every future buyer-side feature
2. **`coinflowAdapter.ts` + `zaloAdapter.ts` + `emailAdapter.ts`** — provider-agnostic adapters that ship to npm as `@openx/onramp-adapters` and `@openx/delivery-adapters` (workspace 7th + 8th npm package candidates)
3. **`creditSpendMiddleware.ts`** — generalized pattern; ships as a Substack #19 dev-blog post for the broader x402 community
4. **Substack #18 retro post** — the canonical Vietnamese-language guide to non-tech buyer UX in agentic marketplaces
5. **`/jobs` page + bookmarkable URLs** — generalizable pattern; ships as a Substack #20 in Q3 if it lands well
6. **5-persona playbook** — reusable for every future feature decision (the personas have names + profiles + drop-off curves)
7. **Gap matrix** (file `05`) — re-runnable for any new agentic marketplace launching in Q3-Q4
8. **Privy + Coinflow production integration documentation** — workspace asset for any future onramp work

Even in the worst case (PRD-K ships but $0 cash uplift), the durable assets compound through Q3-Q4 for an estimated **~$10-25K** in qualitative brand + reusable code + dev-relations value.

## Final note — why this is the highest-leverage Q3 OpenX sprint

The workspace history shows 12 OpenX sessions across Q2 2026, almost all seller-side or rail-side. **The buyer side is structurally under-served.** PRD-K is the first dedicated buyer-side sprint and lands at the moment when:

1. PRD-G-FAST + PRD-H v2 + `openx-builder-skill` together unblock supply (sellers can publish in 30 seconds)
2. The 5-persona analysis shows demand-side conversion is the binding constraint
3. The agentic-checkout consensus (Stripe Sessions 2026, Visa/Mastercard/OpenAI/Google/Shopify) creates structural pull
4. OpenAI AgentKit sunset Nov 30 creates a migration cohort needing a destination
5. The Vietnamese-Zalo channel is the empty quadrant where OpenX has structural first-mover advantage

PRD-K is the **convergence sprint** that turns the workspace's 60-day supply work into demand-side cash. 44/45 Gstack. Ship.
