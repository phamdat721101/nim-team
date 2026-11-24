# 02 — Evidence ledger (2026-10-14)

> **Method:** every claim below is classified `primary-current` (live RPC/API pulled this session), `primary-historical` (official announcement, dated), `secondary` (press, no independent verification), or `unverified`. Per Rule #74. Supply/TVL figures carry the Rule #78 scope tag.

## 1. Live protocol RPC/API pulls (primary-current, 2026-10-14)

| Query | Result | Source |
|---|---|---|
| `server_info` | `build_version: 3.4.1`, `validated_ledger.seq: 107,648,227` | `xrplcluster.com` POST `server_info` |
| `feature` (amendment table) | see §2 below | `xrplcluster.com` POST `feature` |
| XRPScan amendments API | cross-checked against `feature` RPC — identical tallies | `api.xrpscan.com/api/v1/amendments` |
| `gateway_balances` on `rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De` (RLUSD issuer) | `524C555344...` obligation = **1,032,676,747.48 RLUSD** | `xrplcluster.com` POST `gateway_balances`, ledger 107,648,253 |
| `xrpl@4.6.0` installed version check | confirmed `node_modules/xrpl/package.json` → `4.6.0` (not a peer-dep guess) | local `n-payment` repo |

## 2. Amendment tallies (primary-current, delta vs Oct 12)

| Amendment | Oct 12 (count/32) | Oct 14 (count/32) | Δ | Enabled | Majority since |
|---|---|---|---|---|---|
| `BatchV1_1` | 32 (enabled) | 27 reported in XRPScan feed, `enabled: true` in `feature` RPC | tally field reporting is noisy post-activation; **enabled status unchanged** | ✅ | 2026-09-25T14:46:02 |
| `fixBatchV1_2` | 32 (enabled) | 32, `enabled: true` | 0 | ✅ | 2026-09-25T14:12:51 |
| `PermissionDelegationV1_1` | 32/33 (enabled) | 28/33, `enabled: true` | tally noise, status unchanged | ✅ | 2026-09-24T21:25:01 |
| `fixCleanup3_4_0` | 26/32 (81%), majority since Oct 9 09:34 UTC | **26/32 (81%), majority since 2026-10-09T09:34:30 — unchanged** | 0 | ❌ (countdown) | confirmed sustained 5 days |
| `LendingProtocolV1_1` | 17/32 (53%) | **17/32 (53%) — unchanged** | 0 | ❌ | — |
| `SingleAssetVault` | 19/32 | **19/32 — unchanged** | 0 | ❌ | — |
| `ConfidentialTransfer` (XLS-96) | 17/32 (per Oct 12 TLDR text) | **19/32** | **+2** | ❌ | — |
| `DynamicMPT` (XLS-94) | 13/32 | **15/32** | +2 | ❌ | — |
| `Sponsor` (XLS-68) | 6/32 | **8/32** | +2 | ❌ | — |

**Read:** `fixCleanup3_4_0`'s majority timestamp has not moved since Oct 9 — the 14-day countdown is intact, ETA still **~2026-10-23** (14 days from 10-09 = 10-23) assuming the >80% majority holds continuously (no reset observed). Three draft-stage amendments (`ConfidentialTransfer`, `DynamicMPT`, `Sponsor`) each gained +2 validator votes in 2 days — slow but real forward movement, none close to the 25/32 threshold.

Note on the tally-field discrepancy for `BatchV1_1`/`PermissionDelegationV1_1`: once an amendment is `enabled: true`, XRPScan's `count` field reflects *current* validator-side support signaling, not the historical vote that triggered activation — it is not evidence of regression. The `enabled` boolean and `enabled_in_ledger` fields are the load-bearing facts and are unchanged from Oct 12.

## 3. Code-reality gate (Rule #77) — re-run, zero drift

Grepped for `XrplBatchClient`, `DelegateSet`, `BatchFlags`, `tfAllOrNothing`, `canBroadcast` across all 7 relevant repos:

```
n-payment/src        → 0 hits (generic "batch"/"flash" word matches in settlement/aave files, not the Batch symbol)
HyperMove/src         → 0 hits
OpenX (fhe-ai-context)/packages → 0 hits
payment-skill/src     → 0 hits
agent-payment         → 0 hits
test-payment          → 0 hits
openx-rollover        → 0 hits
```

**Conclusion: still zero.** Oct 12's finding holds with no drift. `_brain/product-state.md` is stale (last regenerated Oct 12, shows n-payment HEAD at `03021c0`/Oct 19 commit date — the snapshot file itself needs a `product-status.sh` re-run per the Mon-Wed-Fri cadence; this does not change the Batch/Delegate finding since that commit predates Batch anyway).

## 4. New primary-historical finding: Ripple × Privy (XRPL wallets)

- **Primary source:** Privy's own X/Twitter announcement (@privy_io, 2026-10-13): *"We're partnering with @Ripple to bring Privy wallets to the XRP Ledger (XRPL). This makes it easier for developers to build stablecoin payments, fintech applications, and agentic commerce on XRPL."* — `primary-current` (direct from Privy's own account).
- **Cross-checked across 10 independent outlets** (Coinspeaker, 247wallst, TheBlock, Yahoo Finance, Bitcoin.com, CryptoTimes, TradingView/Coinpedia, Cryptonews.com.au, Coinlaw, Cryptowisser) — all consistent on: Privy = Stripe-owned; brings programmable/embedded wallets to XRPL; supports XRP + RLUSD + other ledger assets; server-side wallets let AI agents hold/spend funds via x402; policy controls + gas sponsorship **planned** (not yet shipped, per TheBlock/Coinspeaker wording "ahead").
- **Ripple's own stated numbers** (via RippleX Head of Engineering J. Ayo Akinyele, quoted across kucoin/ainvest/coinness): **13 million agent payments via x402, ~25% of total ledger activity** — `secondary` (Ripple self-reported, no independent on-chain audit of the "agent payment" classification methodology). 247wallst's own analysis explicitly flags this as **unverified and potentially misleading without a dollar-value denominator** — a genuinely skeptical read worth preserving (Rule #32 discipline: don't repeat an unverified institutional claim as settled fact).
- **Privy's platform-level numbers:** "8 million+ funded accounts, $1T+ value moved over 14+ years" — this describes XRPL overall (Privy's own framing of the ledger it's integrating with), `secondary`, no timeframe/asset breakdown given.
- **t54/XRPL AI Hub tracker (the more granular, independently-run counter):** 13.49M → **14.3M** agentic transactions by Oct 14, 168-169 registered merchants (kucoin, coinness, ainvest — multi-source consistent) — up from the Oct 10 `thecryptobasic` figure of 13.4M and the Oct 12 TLDR's "~13M+" figure. `secondary` but multiply-corroborated and the trend direction (steady growth, ~1M/4 days) is credible even if the absolute count isn't independently audited.
- **Explicitly NOT claimed by either party:** neither Privy nor Ripple names XRP as a *required* settlement asset — RLUSD is an equal first-class option. 247wallst's analysis (independent, skeptical) argues this limits direct XRP demand uplift to reserve-lockup + fee-burn effects only.

## 5. RLUSD supply — scope-tagged (Rule #78)

| Scope | Figure | Date | Source class |
|---|---|---|---|
| `chain=xrpl` | **$1.033B** (1,032,676,747 RLUSD per `gateway_balances`) | 2026-10-14, ledger 107,648,253 | primary-current |
| `chain=xrpl` (Oct 12 comparison) | $1.143B | 2026-10-12 | primary-current (prior session) |
| **Δ 2 days** | **−$110M (−9.6%)** | — | computed from the two primary pulls above |
| `chain=all` | ~$2.4–2.5B (unchanged estimate; no fresh all-chain pull this session) | secondary, carried forward | secondary |

The $110M two-day drop on the XRPL-scoped issuer balance is real and primary-verified (not a labeling error this time — both pulls used the identical `gateway_balances` method against the identical issuer address). No corroborating news found this session explaining the drop (could be redemption, could be a large holder moving supply off-ledger via a bridge, could be normal issuance/redemption cycling). Flagged as `unexplained but primary-verified`, not escalated to a rule change — a single-session magnitude move without a stated cause is a watch item, not yet a signal class.

## 6. Spot XRP ETF (fills Oct 12's "unknown")

- **Primary-current-adjacent (SoSoValue data, 9-source cross-check):** cumulative net inflows **$1.80B** as of Oct 12, 13 consecutive weeks of positive weekly inflows, total net assets **$1.55–1.57B**. Weekly inflow Oct 5–9 was $11.31M (more than double the prior week's $4.74M).
- **New divergence signal:** XRPL **active users dropped below 100,000**, down from ~500,000 in August (kucoin/coinpedia, both citing SoSoValue/on-chain aggregation) — ETF inflows rising while on-chain active-address count falls sharply. This is the kind of flow-vs-fundamentals divergence Rule #46 (ETF/derivatives positioning tracker, from the historical ruleset) exists to track; worth a v4.63 refinement candidate.

## 7. Composability finding: OpenX already ships Privy (EVM-flavored)

```
packages/api/package.json:      "@privy-io/server-auth": "^1.18.0"
packages/frontend/package.json: "@privy-io/react-auth": "^2.0.0"
packages/frontend/package.json: "@privy-io/wagmi": "^1.0.0"
```
Used across `settings/page.tsx`, `studio/legacyMega.tsx`, `studio/[agentId]/{tasks,memory,training}/page.tsx`. This is Privy's **EVM/wagmi** wallet surface (OpenX runs on Arbitrum + Fhenix), not the new XRPL-native wallet feature announced Oct 13 — the two are architecturally distinct Privy products today. No code changes follow from this alone; it's a relationship/familiarity bridge, not a working integration, and must not be reported as "OpenX supports XRPL via Privy" (that would itself violate Rule #77).
