# 07 — Pre-mortem and self-review

**Date:** 2026-06-12  ·  **Method:** pre-mortem skill (5 Tigers + 5 Paper Tigers + 5 Elephants stress test)

A pre-mortem assumes we shipped v0.26 + v0.26-paywall-demo + the utility cluster on Sep 6 2026, ran 90 days, and then sat down on Dec 5 2026 to ask: *"what went wrong, what looked scary but was fine, and what unspoken thing nobody wanted to bring up?"*

## 5 Tigers (real risks, must mitigate)

### T1 — xrpl.js exposes MPT as first-class API before v0.26 ships

**Probability:** 35% by Sep 6, 2026
**Impact:** Reduces our "first agentic SDK with MPT" claim from "first" to "co-first"; partner DM ask weakens; Wave 9 grant ask softens.

**Why it's a Tiger:** xrpl.js is XRPLF-maintained. The MPT mainnet activation Oct 2025 was 8 months ago. The xrpl.js v4 release notes don't currently expose MPT-typed transaction helpers (only raw tx_json submission), but a v5 release in Q3 2026 is plausible. We should treat 35% as a real risk.

**Mitigation:**
- Position differently: "first **agentic** SDK with MPT" — the agentic-paywall-in-MPT angle is unique even if xrpl.js exposes mint helpers
- Make P4 (the demo) the headline; even if P1 SDK module is co-first, the demo is structurally first
- Land the XLS-89 helper (P2) — that's Web3-finance-flavored, not just transaction wrapping
- DM @intelliot (xrpl.js maintainer) early to align on feature scope and avoid duplication; offer the n-payment MPT module as an upstream PR if shape matches

**Decision:** Accept the risk; rely on agentic-flavoured positioning + demo + XLS-89 helper.

### T2 — Wave 9 closes before our v0.26 ships (timing risk)

**Probability:** 30%
**Impact:** Loss of $25K weighted at 50% probability = $12.5K expected.

**Why it's a Tiger:** Wave 9 deadline isn't fixed; XRPL Grants typically run waves 4-8 weeks. If Wave 9 closes Aug 31 and our v0.26 ships Sep 6, we miss it by 6 days.

**Mitigation:**
- Submit grant on Aug 25 with **alpha branch** + working demo (P4 alpha) + 2026-06-11 XLS-x402 standard (already published) — the grant ask is for v0.26 + v0.27 build-out, not for already-shipped work
- If Wave 9 closes late, rolls into Wave 10 (Q1 2027); the 90-day pipeline has buffer

**Decision:** Submit Wave 9 by Aug 25 with strong evidence + roadmap.

### T3 — Vault.ts MPTokenIssuanceID claim turns out to be testnet-only

**Probability:** 15%
**Impact:** Headline "we already touch MPT" claim weakens; positioning argument loses ~30% punch.

**Why it's a Tiger:** The vault.ts code calls `vault_info` and parses `MPTokenIssuanceID`. We have not verified this works on **mainnet** with current rippled. XLS-65 mainnet activation date and current production usage need verification.

**Mitigation:**
- TODAY: Verify on testnet by running `XrplClient.health()` + creating a vault + reading back. Capture the exact JSON response. Add screenshot to `01-source-code-context.md`
- Spot-check mainnet via `xrplexplorer` — search for any `Vault` ledger entry; confirm `MPTokenIssuanceID` field present
- If field is absent on mainnet (XLS-65 not activated), **rephrase the claim**: "vault.ts is forward-compatible with MPT-as-share; we ship that compatibility today; mainnet unlocks when XLS-65 activates"

**Decision:** Verify within 48h; adjust positioning if needed.

### T4 — Ripple authors a competing MPT-aware SDK before us

**Probability:** 25%
**Impact:** "Only" claim disappears; differentiator weakens to "first in agentic flavor."

**Why it's a Tiger:** Ripple has 1000+ engineers; if MPT adoption stalls, RippleX could ship a `xrpl-py-mpt-helpers` package or `xrpl.js v5 with MPT support`.

**Mitigation:**
- Same as T1 — agentic + paywall + RWA-aware framing is harder to copy than the basic SDK
- Publish the v0.26 announcement on Substack day-of with strong link-earning to the agentic angle
- Reciprocally cite Ripple's own MPT generator + Institutional DeFi positioning piece (avoid being adversarial)

**Decision:** Accept; differentiation moats are agentic + Vietnamese audience + n-payment SDK installed base.

### T5 — Vault.ts approach diverges from XLS-65 final spec

**Probability:** 12%
**Impact:** Vault treasury/sweep flows break if XLS-65 spec changed since May 22 2026.

**Why it's a Tiger:** Our vault.ts was committed May 22, 2026 against the then-current XLS-65 draft. Specs evolve; if XLS-65 final differs (different tx field names, different vault_info response shape), our internal usage breaks.

**Mitigation:**
- TODAY: Spot-check XLS-65 current spec text vs vault.ts implementation; flag drift
- Run testnet smoke test before the v0.26 sprint kicks off
- Fall back to XRPL devnet if testnet diverges

**Decision:** Verify within 48h.

## 5 Paper Tigers (look scary, are fine)

### PT1 — "MPT will fail because no one issues real RWAs on it"

**Why it looks scary:** Token Escrow has live MPT support since Nov 2025 but adoption is small. FortStock + Archax + Ripple are the only public case studies as of Q2 2026.

**Why it's fine:** Adoption follows the J-curve; 8 months is not long for an institutional standard. ERC-3643 took 18+ months from finalization to first $100M issuance. We're early but not too early. Our positioning (agentic-payment-on-MPT) is **more compelling than RWA-issuer-on-MPT** for a Q3 2026 ship — the agent ecosystem is moving faster.

### PT2 — "XRPL fees are about to spike and ruin micropayment economics"

**Why it looks scary:** Network load could rise 100x with MPT adoption.

**Why it's fine:** XRPL fees are dynamic (rise with load, fall when load drops) but historically stay $0.0002-$0.0010 even during NFT booms. Even at 10x current load, MPT operations stay sub-cent. Solana, Ethereum L1, and Bitcoin all have orders-of-magnitude worse fee variability.

### PT3 — "Doppler / Archax / FortStock ignore us because we're a 1-person operation"

**Why it looks scary:** We're a small team; institutional FIs prefer institutional partners.

**Why it's fine:** The 2026-06-11 Tequ playbook proved 1-person operations can earn XRPLF org membership and partner DMs. Archax already partners with Ripple, not directly with SDKs; we'd ride a Ripple intro, not approach Archax cold. FortStock + Doppler are smaller and more partner-receptive.

### PT4 — "Vietnamese-language MPT tutorial has no audience"

**Why it looks scary:** Vietnamese crypto audience smaller than English.

**Why it's fine:** Empty space wins compounding SEO over years. OverGuild HCMC + Cardano Vietnam Builder Series #1-#8 already brought us 200-500 active VN-language readers. One tutorial reaches them at zero competition. Tequ proved the same pattern with Japanese.

### PT5 — "MPT issuance via TS SDK is a 1-day project; it's not defensible"

**Why it looks scary:** Building MPT mint = ~12h. Anyone could do it.

**Why it's fine:** The defensibility isn't the SDK; it's the **convergence stack** — MPT module + XLS-89 helper + paywall demo + Vietnamese tutorial + utility website + 36 npm versions of distribution + 765 weekly downloads + 23-tool MCP server + xrpl-cli-ng fork + payment-skill recipe. Forking this requires cloning 30 days of related work, not 12 hours of SDK code.

## 5 Elephants (unspoken worries that need to be said)

### E1 — Are we accidentally becoming "n-payment for XRPL only" instead of "agentic SDK that supports XRPL among 27 chains"?

**Why it's an Elephant:** The 2026-06-11 Tequ playbook + this MPT session compound on each other. Adding v0.26 + v0.27 + 12 Vietnamese tutorials + 4 utility sites + 1 standard + rippled C++ patch = ~150h of XRPL-flavoured work in 90 days. n-payment is supposed to be multichain.

**Why it's fine but worth flagging:** XRPL becomes our flagship chain because it's where the technical-comparison shows our positioning is uniquely strong. Other chains stay supported but don't need this depth of community + standards investment. Frax (Q3 2026) and Celo (v0.25) and Initia (v0.23) and Stellar (v0.21) are still active. This is **specialization, not abandonment**.

**Action:** State explicitly in v0.26 release notes that XRPL becomes our reference chain for agentic-payment-on-RWA, while v0.25 (Celo) becomes our reference chain for fee-abstraction-pioneering and v0.21 (Stellar) for off-ramp-pioneering. Each chain has a flagship use case.

### E2 — Will Pham burn out maintaining 6 products + 12 chains + standards-author work?

**Why it's an Elephant:** Solo operator; burnout risk real. 90-day pipeline is ~10h/week new XRPL work on top of 30h/week core work.

**Why it's manageable:** The AI-as-employee thesis from 2026-06-07 + AI-native upgrade plan from 2026-06-09 install 5 named agents to do the BD work. The MPT mini-sprint (~36h) can be partially delegated to AI agents (drafts → review). Vietnamese tutorial drafts are a perfect agent task.

**Action:** Use the 5 named agents (lead-DM-replier + grant-drafter + Substack-drafter + lighthouse-checkin + operator-meta) to take 30%+ of the MPT pipeline. Pham reviews + ships.

### E3 — Are we ignoring Sui's RWA momentum because we're XRPL-fixated this week?

**Why it's an Elephant:** Sui has Walrus + Mysten + active RWA work; OpenLoop ships Jul 1-30. We could be building OpenLoop-RWA on Sui instead.

**Why it's fine:** OpenLoop **is** Sui RWA — every job per OpenLoop has IterationReceipt + Coin\<USDC> + Walrus storage. The MPT-on-XRPL work is **complementary**, not substitutive. Both ship in Q3 2026. Different surfaces, different buyers.

**Action:** Add cross-link in OpenLoop README to MPT-on-XRPL; add cross-link in v0.26 release to OpenLoop. Cross-pollinate the buyer pitch ("Sui for compute-loops, XRPL for asset-settlement").

### E4 — Is "first agentic SDK with MPT" a real wedge or marketing fluff?

**Why it's an Elephant:** "First" claims age fast. Six months from now, 5 SDKs may have MPT support. What's the durable moat?

**Why it's defensible:** The durable moat is the **stack-up of 6 firsts**:
1. First agentic SDK with MPT (this session)
2. First with curve-aware AMM v2 routing (v0.24, Jul 6)
3. First with Celo fee abstraction (v0.25, Jul 16)
4. First with Initia iUSD self-funding loop (v0.23, Jun 22)
5. First with RLUSD multichain via NTT (v0.22, Jun 12)
6. First with Stellar SEP-24 anchor off-ramp (v0.21, Jun 11)

Forking any single first is easy; forking 6 firsts compounded over 5 months is hard. The compounding thesis is the moat.

**Action:** Update n-payment README to enumerate the 6 firsts on the front page.

### E5 — Are we approaching Ripple wrong by being community-led instead of partner-led?

**Why it's an Elephant:** Ripple has $150M Ripple Ventures fund and direct enterprise partnerships. Going community-route (Tequ playbook) is slower than going partner-route (cold-pitch Ripple).

**Why community-first is actually right:** Ripple's June 2026 distributed-funding announcement explicitly says they are **moving away from being the central funding/coordination body**. The community + XRPLF route is what Ripple wants now. Tequ took 9 years on community route → org membership + canonical XLS author + rippled C++ contributor; we compress to 90 days but the path is the same.

The partner-route asks (Doppler, Archax, FortStock, Ripple Ventures) all happen **after** community credibility lands. We can warm-pitch from a position of "XRPLF community member" rather than cold-pitch from "random TS dev."

**Action:** Stick with community-led pipeline; warm Ripple pitch lands Day-90 not Day-1.

## Summary

5 Tigers (mostly mitigated with verification + alternative positioning).
5 Paper Tigers (scary-looking risks that fall apart under scrutiny).
5 Elephants (unspoken worries; explicit answers documented).

**Net pre-mortem verdict:** **GO.** Sprint **MPT mini = Sep 1-7, 2026** (after arb-loop main sprint ends Aug 30). v0.26.0 ships **Sep 7, 2026.** Wave 9 grant submitted by Aug 25 with alpha. Vietnamese tutorial published Week 5 of XLS-x402 12-tutorial schedule. `mpt-issue.phamnim.dev` deploys Sep 5 as part of utility cluster from 2026-06-11 anchor B.

## Ship/no-ship gate at Day-7 of mini-sprint

If by **Sep 7 EOD** any of the following are not true, defer the v0.26.0 release by 7 days and re-evaluate:
- [ ] `src/xrpl/mpt.ts` ships with all 6 functions covered by ≥80% test coverage
- [ ] `src/xrpl/xls89.ts` ships with all 6 asset-class templates + 1024-byte budget enforcement
- [ ] `adapters/xrpl.ts` accepts MPT issuance ID in paywall challenge
- [ ] One smoke test issues an MPT on testnet and settles a paywall in MPT
- [ ] Vault.ts MPTokenIssuanceID round-trip verified on at least testnet
- [ ] Substack post + Vietnamese tutorial drafts both reach ≥80% complete
- [ ] `mpt-issue.phamnim.dev` deploys with at least the issuance form working

If 5 of 7 are green, ship. If 4 or fewer, defer.
