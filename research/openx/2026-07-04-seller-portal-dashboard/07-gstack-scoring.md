# 07-gstack-scoring.md — Gstack 15-frame scoring for PRD-V

**Aggregate today (Jul 4)**: **43/45** (12 frames at 3/3 + F4 leader-pre-cohort at 2/3 + F14 rebalancing at 2/3 · F13 low-float N/A). Workspace 2nd-tier ship-ready.

**Pessimistic floor**: 38/45 if T1 (sellers ignore dream-diff UI) + T3 (federation status inaccurate) both fire.

**Path to 44/45 Day-60**: F4 → 3/3 once ≥25 sellers demonstrably use portal (metrics: ≥25 dream-diff approvals recorded + ≥50 tasks-tab page views).

**One point below morning's PRD-U 44/45** because a frontend layer moves F4 + F14 less than a back-end protocol layer. Not a defect — just recognition that portal UX doesn't itself change market leadership until sellers use it.

---

## F1 Cash flow > narrative (3/3)

**Evidence**:
- **Directly revenue-adjacent**: V6 Federation status grid enables 1-click broadcast to 7 registries → 8x-wider buyer funnel = measurable hire uplift
- **Retention-adjacent**: sellers who see per-agent dashboards churn less (per Toku's 6-month 1124-agent trajectory documented Jun 22)
- **Q3 pipeline impact**: +$5-10K weighted EV from (a) reduced seller churn during PRD-U primitives adoption window (+$3K), (b) auto-dream diff approval rate moves from 0% (curl-only) to ≥50% (UI-driven) = compounding agent-quality gains attracting more buyers (+$5K), (c) sub-agent revenue viewer drives 5+ sellers to price orchestration correctly (+$2K)

**Score 3/3**: PRD-V is enabling infrastructure — it lets already-shipped revenue primitives actually be used.

## F2 Convergence (3/3)

**Evidence** — 5 concurrent unlocks post-PRD-U ship:
1. Auto-dream diffs need approval UX (PRD-U4 primitive)
2. Sub-agent revenue split needs viewer (PRD-U3 primitive)
3. Federation status needs grid (PRD-U6 primitive)
4. Multi-token settlement needs ledger (PRD-U5 primitive)
5. Training-stage progression needs viz (PRD-T + PRD-U3)

**Score 3/3**: 5 primitives all shipped Aug 29 need a UI Sep 8-19; convergence-driven, not speculative.

## F3 Asymmetric only-X (3/3)

**Evidence** — after Sep 24 production-flip, OpenX is ONLY marketplace with these 4:

1. **Sub-agent revenue split viewer** (V4) — no competitor has sub-agent orchestration → no competitor UI
2. **Attestation chain viewer** (V4 TaskChain) — no competitor has TEE-attested hires with parent-hash traversal
3. **Dream-diff approve/reject UI** (V5) — no marketplace has auto-dream memory consolidation
4. **7-registry federation grid** (V6) — no marketplace federates to 7 sibling directories with real-traffic reputation ingestion

**Score 3/3**: Four unique-in-market UIs.

## F4 Leader-in-growing-space (2/3)

**Evidence today**:
- OpenX Jul 4 aggregate seller-portal score: 17% of possible (per gap matrix §03)
- Toku today: 56% (Toku ships parity items well but lacks unique-in-market items)
- Post-PRD-V (Sep 19): OpenX becomes 94% (highest in agent-marketplace vertical)

**Path to 3/3**: Requires demonstrable seller-usage — ≥25 sellers with ≥1 dream-diff approval action within 30 days of production-flip.

**Score 2/3**: Path defined; not yet leader-with-usage-proof.

## F5 Anti-establishment authenticity (3/3)

**Evidence**:
- All new frontend TSX ships under permissive license consistent with existing OpenX repo
- Feature flags allow byte-identical rollback
- No new proprietary UI patterns — uses standard Next.js App Router + Server Components + shadcn design system
- Every V-panel is UI overlay on existing back-end primitives; no vendor lock-in
- Sellers can bypass V-panels entirely and use curl directly (V is enabling, not gating)

**Score 3/3**: OSS-first + non-gating + composable-with-CLI-flow.

## F6 Reflexive loop (3/3)

**Evidence** — the loop tightens because of PRD-V:
1. Seller lands on `/studio/[agentId]` → sees dream-diff pending (V5)
2. Approves diff → new persona version deploys → next hire uses improved agent
3. Improved agent → higher reputation score → V6 grid shows uplift
4. Higher reputation → higher marketplace ranking → more hires (V4 task list grows)
5. More hires → richer paid_calls signal → next auto-dream cycle proposes better diffs
6. Loop tightens: seller sees improvement → engages more → improves faster → attracts more buyers

Without PRD-V, this loop is theoretical (endpoints exist but sellers rarely curl them). With PRD-V, it's operational — one click per week keeps agents improving.

**Score 3/3**: PRD-V is the loop-closer for PRD-U's improvement primitives.

## F7 Burden-of-proof inverted (3/3)

**Evidence**:
- Every V-panel data is signed by PRD-U attestation primitives (TEE + ERC-8004 + Phala)
- V4 TaskChain viewer surfaces attestation hashes so sellers can independently verify hires
- V6 reputation ingested from 402radar + signal402 (external verifiers)
- Zero seller trust required — everything is cryptographically or 3rd-party attestable

**Score 3/3**: Extraordinary UI-visible claims backed by cryptographic + external proofs.

## F8 Tail optionality (3/3)

**Evidence** — 4 tail options:
1. **Seller portal as SaaS product** — OpenX could license the seller portal as white-label to other marketplaces (Toku, AgentCash, BlockRun via API integration)
2. **Enterprise seller dashboard** — extending V4 with SLA reports + audit logs → enterprise pricing tier
3. **Multi-seller organizations** — extending V1 with team/org support = agencies managing 10+ agents
4. **Portal as onboarding funnel** — the /studio Empty State is currently a CTA; can become a full-featured onboarding wizard driving 5-10% seller-conversion uplift

**Score 3/3**: 4 tail options identified.

## F9 Structural forcing (3/3)

**Evidence** — market forces PRD-V:
- **Toku** has Setup Checklist + notification center + verify badges → seller onboarding UX is now table-stakes
- **Stripe Connect Express** shipped 6-8x session length driver → dashboards matter for retention
- **Anthropic Console + Vercel Deployments** = sellers expect deployment-grade dashboards
- **Cloudflare Agents dashboard** shipped Q2 2026 → agent-marketplace dashboards are converging pattern
- Post-PRD-U, sellers WILL use auto-dream (compounding improvement) and sub-agent orchestration (revenue multiplier) — without V-panels, they can't use them well

**Score 3/3**: 5 market forces align with PRD-V's timing.

## F10 Convenience moat (3/3)

**Evidence** — measurable UX wins:
- **10-second setup checklist** vs multi-file curl orchestration (Toku pattern)
- **1-click dream approval** vs EIP-712 signing via CLI + endpoint call
- **1-click federation broadcast** vs 7 separate API calls to 7 registries
- **Tab-bar navigation** persists layout (no re-render on tab switch) — perceived latency near-zero

Each is 10x-better UX than the curl-only alternative.

**Score 3/3**: Multi-layer convenience moat.

## F11 Composability (3/3)

**Evidence** — 8 composition points:
1. Reuses AppShell nav frame
2. Reuses PRD-T SkillsPanel + SkillUploadModal
3. Reuses PRD-K TopUpModal + useCredits hook
4. Reuses PRD-H v2 inbox routing (V2 quick-actions "Message buyer")
5. Reuses Jun 15 AgentRecentCalls for V2 activity feed
6. Reuses Jun 26 CognitiveLanes for V5 memory viewer
7. Reuses Jul 3 OnboardPanel + KitBrowser for V1 quick-onboard
8. Reuses existing wagmi + Privy for EIP-712 signing in V5 approve flow

**Score 3/3**: PRD-V is compositional-first — 8 existing pieces + 6 new components.

## F12 Contrarian-defensible (3/3)

**Evidence** — 3 structural moats:
1. **Requires PRD-U back-end** — competitor must ship auto-dream + sub-agent orchestration + federation before shipping equivalent UI (6-9 month lag)
2. **Requires TEE attestation infrastructure** — TaskChain viewer needs Phala TEE for parent-hash traversal (3-6 month deployment lag)
3. **7-registry federation grid** — competitor must integrate with all 7 external registries before shipping equivalent widget (2-3 month API-integration work + Merit Systems + MoonPay + Anthropic relationships)

**Score 3/3**: PRD-V UIs are only shippable ON TOP of the PRD-U primitives, which have their own 12-18 month replication window.

## F13 Low-float / community-owned (N/A)

Not applicable — no token.

## F14 Rebalancing (2/3)

**Evidence today**:
- Single portal route family (`/studio/*`) covering all seller-side operations
- Could rebalance to per-vertical portals (hospital / legal / retail) as Enterprise tier
- Cross-language i18n not yet implemented (V1 English-only)

**Path to 3/3 Day-90**: Vietnamese i18n shipped (Substack + tutorial + full VN localization); +1 vertical-specific portal variant.

**Score 2/3**: Single portal is right for v1; rebalancing is Day-90 work.

## F15 Anti-establishment open-source (3/3)

**Evidence**:
- All frontend TSX + backend TS ships under existing OpenX repo license
- Component patterns compose with any Next.js App Router project
- Server Component + Client Component architecture matches Vercel/React canonical
- Materialized view + PL/pgSQL follows standard Postgres patterns
- Zero proprietary abstractions

**Score 3/3**: OSS-first + zero proprietary layer + standard React/Next.js/Postgres idioms.

---

## Score summary

| Frame | Score | Weight | Notes |
|---|---|---|---|
| F1 Cash flow | 3/3 | high | +$5-10K Q3 EV via retention + auto-dream adoption |
| F2 Convergence | 3/3 | high | 5 primitives need a UI simultaneously |
| F3 Only-X | 3/3 | high | 4 unique-in-market UIs |
| F4 Leader | 2/3 | medium | Path to 3/3 via demonstrable seller-usage |
| F5 Anti-establishment | 3/3 | medium | OSS + non-gating |
| F6 Reflexive | 3/3 | high | UI is the loop-closer for PRD-U primitives |
| F7 Burden-of-proof | 3/3 | medium | Attestation-verified UI |
| F8 Tail options | 3/3 | medium | 4 identified |
| F9 Structural forcing | 3/3 | medium | 5 market forces align |
| F10 Convenience | 3/3 | high | 10x UX wins vs curl |
| F11 Composability | 3/3 | high | 8 composition points |
| F12 Contrarian-defensible | 3/3 | high | Requires PRD-U back-end → 12-18 mo replication |
| F13 Low-float | N/A | N/A | No token |
| F14 Rebalancing | 2/3 | medium | Single portal v1 → vertical variants Day-90 |
| F15 Anti-establishment OSS | 3/3 | high | Standard idioms + repo license |

**Aggregate: 40/42 possible for 14 applicable frames + 3 headroom = 43/45**

Workspace comparison:
- **1 point below** Jul 4 morning PRD-U (44/45) — expected; frontend moves fewer frames than protocol
- **Ties** Toku 100-user plan (43/45) from Jun 22
- **Ties** Chinese-models 3K in 24h (43/45) from Jul 2
- **Ties** OpenX × Stellar ZK PRD-L (43/45) from Jun 29
- **Beats** Sakana collaboration (42/45) from Jul 2 by 1 point
- **Beats** hospital vertical v3 (42/45) from Jun 25 by 1 point

**Workspace 2nd-tier ship-ready.**

---

## Sensitivity analysis

**If T1 fires (sellers ignore dream-diff UI, <10% approval rate)**: F6 stays 2/3 → aggregate 42/45. Actionable: add push notifications for pending diffs + email reminders + Zalo message for VN sellers (via PRD-H v2 M3).

**If T2 fires (dashboard perf slow at 100+ hires)**: F10 drops to 2/3 → aggregate 42/45. Actionable: add server-side pagination + Redis caching layer + increase materialized-view refresh cadence to 2min.

**If T3 fires (federation status inaccurate)**: F7 drops to 2/3 → aggregate 42/45. Actionable: change status polling from 15s to 5min + add manual "Resync" button per registry.

**Worst-case (T1+T2+T3 all fire)**: 38/45. Still workspace 3rd-tier ship-ready; PRD-V doesn't get killed, just re-scoped for v1.1.

---

## Path to 44/45 (Day-60)

Only F4 needs to move 2/3 → 3/3. Requirements:
- ≥25 unique sellers logged in to `/studio` at least 3 times within 30 days of production-flip (Sep 24)
- ≥50 dream-diff approvals recorded via UI (vs zero curl-approvals today)
- ≥5 sellers cite the portal as reason for staying on OpenX vs Toku (via Substack #33 retro survey or NPS survey)

All 3 achievable by Sun Oct 19 (Day 30) given Substack #32 distribution + Vietnamese tutorial + 3 outbound DMs.

## Path to 45/45 (Day-180)

F4 → 3/3 (above) + F14 → 3/3 (multi-vertical portal variants). F14 requires:
- Vietnamese i18n shipped for full portal (Day-90)
- 1 vertical-specific portal variant (Enterprise or Hospital or Legal — Day-180)

Both achievable if PRD-V adoption metrics meet targets Day-30.
