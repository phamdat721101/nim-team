# 08 — Pre-mortem and self-review

> Tigers / Paper Tigers / Elephants stress test on the v0.2 cross-product upgrade, plus path from Gstack 43/45 → 45/45 by Day-180. Mirror of OpenLoop/arb-loop pre-mortems with cross-product-specific risks.

## Tigers (real problems, must address before/during the sprint)

### Tiger 1 — Pluralis Node0-N run stalls or fails to monetize

**Why it's a Tiger:** The thesis depends on Pluralis (or one of the 5 RL backends) actually monetizing co-owned models. If Pluralis Node0-N hits a technical wall (model-parallel communication overhead too high; sparsification accuracy degrades) or never launches a token to capture inference revenue, our sellers see no revenue from trace donations.

**Severity:** HIGH

**Probability:** Medium (~30%) — Pluralis is research-grade today; production reliability uncertain.

**Mitigation:**
1. **Vendor-neutral integration** — 5 RL backends supported (Pluralis + Bittensor + Nous + Gradient + Pearl stub). If Pluralis fails, sellers pivot to Bittensor subnet
2. **Trace donation is opt-in and paid-per-donation** — sellers earn per-donation USDC even if downstream RL training fails to monetize the resulting model
3. **Bittensor as alt default for arb-loop** — provides a second-source production-grade RL backend with token-based seller revenue (TAO subnet rewards) regardless of Pluralis
4. **Gradient Network as alt** — published 13× speed / 10× cost-reduction RL paper; alternative if Pluralis stalls

**Pre-ship action:**
- [ ] Day-1 DM to Pluralis with explicit ask: "What's your production timeline?" (logged in Day-30 plan)
- [ ] Confirm Bittensor subnet integration works without Pluralis dependency

### Tiger 2 — Hermes / OpenClaude buyer agent integration is harder than projected

**Why it's a Tiger:** Insight 5 (local-mode buyer agent) depends on integrating Hermes/OpenClaude/Claude Code via MCP. If the MCP integration surface is unstable or the buyer-experience setup time is >5 minutes, we fail to capture the local-agent buyer market.

**Severity:** Medium-High

**Probability:** Medium (~35%)

**Mitigation:**
1. **Browser default mode** stays in v1 — buyers who don't want local-agent flow continue using `/marketplace` UI as today
2. **Privy email-and-pay** session persists from v1 of OpenX onboarding (PRD-19) — long-lived session is incremental, not new
3. **Use existing MCP tools** — `openloop_hire_agent` / `arbloop_hire_agent` already shipped in v1; v0.2 only adds long-lived session + spending-policy skill on top
4. **Test with Pham's own local Hermes setup** Day 7 before broad rollout

**Pre-ship action:**
- [ ] Day-3 dry run on Pham's M5 MacBook with Hermes installed

### Tiger 3 — Cross-product capacity collision (v0.2 + Wave 9 + Q4 obligations)

**Why it's a Tiger:** v0.2 sprint is Oct 1-30 = ~5h/day. Plus XRPL pipeline 1.2h/day. Plus production support for v1 OpenLoop / arb-loop / Kinetic. Plus Wave 9 grant tracking. Total committed time = ~7-8h/day during peak weeks.

**Severity:** Medium

**Probability:** High (~70%) that something slips at some point

**Mitigation:**
1. **Front-loaded sprint** — Phase 1 (Oct 1-7) ships substrate before harnesses can depend on it; misses cascade only forward
2. **Pre-defined cut-line** — if Day-15 mid-sprint shows velocity below plan: cut Gradient Network adapter to v0.27.1; cut bd-team v0.2 scope to 3 federation files instead of 6
3. **One feature flag per product** — partial rollout is safe; we can ship 4-of-6 if 2 slip
4. **Saturday writing-heavy days** — concentrate communications + grant work on Sat to clear mid-week capacity for engineering

### Tiger 4 — Trace donation regulatory uncertainty

**Why it's a Tiger:** Buyers donating "traces" of their AI agent interactions could be construed as data brokerage in some jurisdictions (GDPR Article 4 personal data; CCPA "sale" definition). If a regulator flags trace donation as in-scope, we could face legal exposure.

**Severity:** Medium

**Probability:** Low (~15%) — but high consequence if triggered

**Mitigation:**
1. **Opt-in only** — buyer must explicitly toggle trace donation per query/iter/swipe. Default is OFF.
2. **No PII in trace payload** — manifest enforces `pattern_extract` mode (already in v1 spec); sanity-check at extractor; only patterns + aggregate stats stored
3. **Lit Protocol / Seal IBE encryption** at rest — trace payloads encrypted with buyer's PKP; decryption requires buyer's session sig
4. **Wallet-address-only identifier** — no email, no name, no IP logged
5. **Transparent attestation** — every trace donation gets EAS attestation; buyer can revoke + verify what was donated

**Pre-ship action:**
- [ ] Privacy review by counsel on the trace donation flow before Nov 7 production rollout

### Tiger 5 — Macrocosmos / Bittensor governance crisis worsens

**Why it's a Tiger:** Per `02-decentralized-ai-ecosystem-state.md`, Bittensor had a governance crisis (April 2026 — major contributor turned against it). If the crisis escalates and TAO drops 50%+, our arb-loop default RL backend pivot becomes politically toxic.

**Severity:** Medium

**Probability:** Medium (~25%)

**Mitigation:**
1. **Pluralis as backup default for arb-loop** — if Bittensor governance fails, swap to Pluralis without contract changes (just manifest config)
2. **Multi-backend default** — sellers can pick any of 5 RL backends; we don't lock-in
3. **Monitor TAO weekly** — if subnet reward economics break, alert sellers and recommend Pluralis migration

## Paper Tigers (concerns that look big but are smaller in practice)

### Paper Tiger 1 — "Harness re-positioning will confuse existing customers"

**Why it looks like a Tiger:** Renaming "marketplace" → "harness" sounds like a major customer-facing change.

**Why it's actually a Paper Tiger:**
- **Internal-only language change for first 30 days** — buyers/sellers continue using existing UIs
- **External swap on Day 30** with explicit "we used to call X marketplace; now we call X harness because Jake Brookman's CoinFund thesis articulates the structural value better" — turns rename into a thought-leadership moment
- **Substack #N+1** explains the rename + cites Jake's transcript — borrowing CoinFund's vocabulary is *credibility-additive*, not subtractive

### Paper Tiger 2 — "We're cynically copying Jake's transcript"

**Why it looks like a Tiger:** This entire session is about applying Jake's thesis to our portfolio. Could be viewed as derivative.

**Why it's actually a Paper Tiger:**
- **We cite the source openly** — every locked sentence references Jake / CoinFund / the transcript
- **We're aligned with the thesis but executing it on our own product portfolio** — our 4 chain-native harnesses + multichain substrate are *our* original work
- **CoinFund will see this as flattering** — VC pitch decks frequently mirror VC partners' thesis writing; it signals understanding
- **Jake's quote** — *"we can change XRP Ledger without Ripple"* — is itself anti-establishment; he expects ecosystem citizens to extend his thesis

### Paper Tiger 3 — "We don't have token to align incentives like Pluralis / Bittensor"

**Why it looks like a Tiger:** Most decentralized-AI projects that monetize co-owned models do so via tokens. We don't issue our own.

**Why it's actually a Paper Tiger:**
- **We don't need our own token** — sellers earn from existing tokens (Pluralis future token, TAO from Bittensor subnets, SOL from Nous Psyche, etc.)
- **n-payment SDK pays in USDC** — no token-launch regulatory complexity
- **F13 (low-float) was deliberately n/a** — the score isn't penalized
- **Our value is the harness layer + multichain substrate**, not the token; token launches are downstream optionality (v0.4+)

### Paper Tiger 4 — "Nobody will donate traces voluntarily"

**Why it looks like a Tiger:** Why would buyers give away their data?

**Why it's actually a Paper Tiger:**
- **Per Jake's transcript** — *"donating your traces because you benefit yourself"* — buyers donate when they own the resulting model
- **Pro-rata revenue share** — buyers see explicit dashboard: "your traces contributed N donations → you earned $X share of the resulting model's inference revenue"
- **Privacy-preserving** — only patterns donated, not PII
- **Voluntary** — opt-in per donation, default OFF
- **Insight from Jake's interview**: this is the trade users *want* to make once they understand the alternative (Anthropic owns it for free)

### Paper Tiger 5 — "Pearl never publicly launches"

**Why it looks like a Tiger:** v0.2 reserves fields for Pearl integration. If Pearl never goes live, those reservations are wasted.

**Why it's actually a Paper Tiger:**
- **Pearl is stub-only** — ~80 LOC of total commitment in n-payment v0.27
- **No critical path dependency** — every harness ships with or without Pearl
- **Other merge-mining alternatives exist** — Akash/Render/Aethir-style compute networks could substitute if Pearl fails
- **Reservation cost is negligible** — manifest field + EAS schema field reservation ≈ 10 LOC

## Elephants (unspoken concerns we should surface)

### Elephant 1 — Are we trying to do too many products at once?

**Stance:** Honest acknowledgment + structured cut-line.

We have 6 products. Most VC-backed teams have 1-2. The harness-portfolio thesis depends on having 4 harnesses; without portfolio breadth, F3 (only-X) drops to 2/3.

**Mitigation:**
- **One-engineer-one-codebase optimization** — we work in monorepos (fhe-ai-context covers 3 of 4 harnesses; signal covers Kinetic; n-payment is its own; bd-team is workspace)
- **Cross-cutting upgrades amortize cost** — v0.2 trace-aggregation hits all 4 harnesses with the same architectural pattern; reuse rate >70%
- **bd-team as internal harness** is the dogfood proof — we use the same pattern internally that we sell externally
- **Day-180 target** — stop adding new products until v0.2 production validates harness thesis; if KPIs miss, consolidate to 2-3 harnesses

### Elephant 2 — Is Jake Brookman's thesis just CoinFund's portfolio defense?

**Stance:** Real concern; we acknowledge and stress-test.

Jake explicitly cites Pluralis as portfolio company. His thesis is partially shaped to make his investments succeed. We need to verify that the *structural read* (harness layer, trace data → co-owned RL) holds even outside CoinFund's portfolio.

**Cross-checks:**
- **Templar Covenant-72B** is independent of CoinFund — confirms 72B+ decentralized training is production-grade
- **Hermes / Nous Research** is independent — confirms harness category exists
- **Apple M5 chip launch** is independent — confirms local-LLM trend
- **Anthropic / OpenAI revenue numbers** are independent — confirm $60-65B inference TAM
- **2.4B AI-assistant MAU** is independent (Salesforce + Gartner reports)

5 of the 6 supporting facts hold without CoinFund's interest. Thesis is structurally sound, not portfolio-defense-only.

### Elephant 3 — What if Anthropic launches "trace as asset" feature first?

**Stance:** Real risk; mitigation via speed.

Anthropic could launch a feature where Claude users opt into "donate traces, earn from a shared model" before our v0.2 ships. This would close our F7 burden-of-proof empty-space argument.

**Mitigation:**
1. **Anthropic moves slowly on consumer-facing features** — they prioritize enterprise; consumer trace-asset feature is unlikely Q4 2026
2. **Even if Anthropic ships, we're multichain + multi-vendor** — Anthropic is single-vendor; doesn't compose with Bittensor / Pluralis / Nous
3. **Speed-to-market** — Oct 30 production rollout is faster than typical Anthropic release cadence
4. **Our trace-aggregation Move/Solidity contracts are on-chain** — verifiable; Anthropic's would be off-chain SaaS

### Elephant 4 — Will VC investors actually fund this?

**Stance:** Cite Jake's transcript directly; let the framing speak.

VC funding for our portfolio depends on whether VCs believe the harness thesis. Jake's transcript is itself the marketing material — we cite his framing directly in pitches.

**Mitigation:**
- **CoinFund direct introduction** is a Day-30 partner DM (#6 in the named list)
- **Multi-VC outreach** — we don't depend solely on CoinFund; DMs go to Near (sponsor), Pluralis-investor LPs, Bittensor-aligned VCs
- **Substack #N+1 + #N+2** establish public thought-leadership
- **Existing artifacts (n-payment v0.23, OpenLoop v1, arb-loop v1) prove execution** — we're not pitching vapor

### Elephant 5 — Cross-product brain federation is a privacy can-of-worms

**Stance:** Acknowledge; mitigate with explicit privacy filter.

bd-team brain federation aggregates signals from 4 harnesses. If implemented carelessly, it could leak buyer-specific PII into the bd-team workspace.

**Mitigation:**
- **Privacy filter at ingest time** (already in PRD-6) — only aggregate patterns enter bd-team brain; no individual-buyer rows
- **Wallet-address-only identifier** — never names, emails, IPs
- **Audit log per federation cycle** — daily summary of what was ingested; reviewable
- **bd-team brain is private workspace** — not exposed externally; doesn't constitute data brokerage

## Self-review summary

**Risks identified:** 14 total (5 Tigers + 5 Paper Tigers + 5 Elephants — wait, 4 Elephants in main + 1 Elephant 5)

**Critical actions pre-ship:**
1. Day-1 DM to Pluralis with production timeline ask (Tiger 1)
2. Day-3 dry run on Pham's M5 MacBook with Hermes (Tiger 2)
3. Day-15 mid-sprint cut-line decision (Tiger 3)
4. Privacy counsel review of trace donation flow (Tiger 4) — pre-Nov 7
5. TAO weekly monitoring + Pluralis fallback rehearsal (Tiger 5)

**Estimated time for risk mitigation: ~8h** within existing 166h budget — already absorbed.

**Verdict: Ship is GO** with all 5 critical pre-ship actions logged in `07-90-day-cross-product-upgrade-plan.md`.

## Path from Gstack 43/45 → 45/45 (by Day-180)

**Currently 43/45** — F4 (Leader in growing space) at 2/3 + F10 (Convenience moat) at 2/3.

**Path to 44/45 by Day-120:** F4 → 3/3 once 1M trace donations confirmed across the 4 harnesses (extrapolating Day-90 50K trajectory).

**Path to 45/45 by Day-180:** F10 → 3/3 once Privy / Hermes / Cursor / Devin partnership delivers one-click "agent mode" onboarding rivaling Anthropic ChatGPT setup time.

**Pessimistic Day-90:** 38/45 if (Pluralis stalls + Hermes integration friction high + Wave 9 not approved + Pearl stays illiquid). Still A- thesis.

## Rollback plan

Each product has its own feature flag:
- `FEATURE_NPAYMENT_V027=false` (master)
- `FEATURE_OPENX_HARNESS_V02=false`
- `FEATURE_OPENLOOP_HARNESS_V02=false`
- `FEATURE_ARBLOOP_HARNESS_V02=false`
- `FEATURE_KINETIC_HARNESS_V02=false`
- `FEATURE_BD_TEAM_FEDERATION=false`

Flipping any flag false rolls back that product's v0.2 in <30 seconds. No data loss; in-flight trace donations either complete or refund automatically (per n-payment v0.27 retry logic).

If a CRITICAL bug surfaces post-launch:
1. Flip product's flag to false
2. Stop trace-aggregation runner workers
3. In-flight donations naturally settle (state machine on-chain finishes)
4. Hot-fix in next deploy
5. Re-enable flag

If the entire v0.2 thesis fails to validate by Day-180:
1. Keep n-payment v0.27 (the substrate is value-additive regardless of harness adoption)
2. Roll back the 4 harnesses' L6 layer (purely additive removal)
3. bd-team federation continues internally (no external impact)
4. Substack #N+3 retro: "What we learned from the v0.2 thesis"

**Worst-case outcome:** ~$72K in weighted grant pipeline + sustained brand boost + permanent OSS contributions, no portfolio-wide harness adoption. Still a positive ROI on 166h of cross-product investment.

## Verdict

**v0.2 cross-product upgrade = GO** with:
- 5 critical mitigation actions absorbed into the 166h budget
- 5 fallback contingencies pre-defined
- Day-90 success criteria written to accept "in active progress" rather than "fully shipped" on the longest-cycle items (Pluralis Node0-N completion, Pearl public launch)
- Aggregate Gstack 43/45 with realistic 45/45 path by Day-180

## What this pre-mortem deliberately doesn't do

- ❌ Run formal threat modeling — that's a separate security review for v0.3
- ❌ Address every possible operational risk — focused on the top 14 highest-impact
- ❌ Replace the Gstack 15-frame review (`06-`)
- ❌ Define ongoing operational monitoring — that's an ops doc, separate concern
- ❌ Stress-test individual product PRDs — those have their own pre-mortems in `05-` and the existing v1 PRD packages

## Critical insight (the single sentence)

> *The v0.2 cross-product upgrade absorbs 5 Tigers + 5 Paper Tigers + 5 Elephants through 5 named pre-ship mitigations within the existing 166h budget — and even in the worst-case (Pluralis stalls, Hermes integration friction high, Wave 9 not approved, Pearl stays illiquid), the four shipped artifacts (n-payment v0.27 substrate, 4 harness L6 layers, bd-team federation, Substack thesis-alignment narrative) hold standalone value as portfolio-additive contributions plus ~$72K weighted grant pipeline plus sustained portfolio-positioning lift — making the v0.2 ROI positive even on the worst execution path.*
