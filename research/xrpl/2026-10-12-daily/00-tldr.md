# 00 — TL;DR: XRPL Daily Research Briefing (2026-10-12)

> **Date:** 2026-10-12 (Monday — in-cadence primary)
> **Topic:** [XRPL](../README.md)
> **Prompt Version:** `v4.61` → **`v4.62`** (Code-Reality Gate + Supply-Scope Labels: 78 rules, 114 surfaces)
> **Gstack F2:** **4 effective unlocks** (prev 5) — Grade **A-**
> **Size:** L
> **Product grounding:** [`_brain/product-state.md`](../../../_brain/product-state.md) refreshed today + grep of 7 product repos

---

## 1. Executive summary

Today is a **verification-first correction session**. The Oct 10 briefing announced the right on-chain event but overstated what it meant for our products, and mislabelled two market metrics. Today's sweep went to primary sources — mainnet RPC (`feature`, `server_info`, `gateway_balances`), the XRPScan amendments API, npm/PyPI download APIs, and the product repos themselves:

1. **Mainnet activation is now primary-verified.** `BatchV1_1`, `fixBatchV1_2`, and `PermissionDelegationV1_1` all return `enabled: true` (xrplcluster.com, ledger 107,606,733, xrpld 3.4.1). Until today, only secondary press confirmed PermissionDelegation; Batch was unconfirmed.
2. **Our products have zero Batch / DelegateSet code.** The Oct 10 claim that "all feature-flag quarantines in n-payment and HyperMove are formally cleared" and "`canBroadcast` flips to true" refers to code that does not exist (no grep hits across 7 repos; no `canBroadcast` symbol anywhere). Upside: n-payment already ships `xrpl@4.6.0`, which includes `batch` + `delegateSet` models — the build is unblocked with zero new deps.
3. **`fixCleanup3_4_0` is in its 14-day countdown** — 26/32 validators (81%), majority since Oct 9 09:34 UTC → activation **≈ Oct 23** if sustained. Lagging nodes get amendment-blocked.
4. **Validator tallies moved materially:** `LendingProtocolV1_1` 17/32 (53%, not 26.4%); `ConfidentialTransfer` (XLS-96) 17/32 — in voting, not "draft"; `SingleAssetVault` 19/32.
5. **RLUSD on XRPL = $1.143B** (issuer `gateway_balances`, live). The "$2.512B" carried in the prompt is RLUSD's **all-chain** total, mislabelled as XRPL.
6. **Institutional:** Evernorth (XRPN) lists on Nasdaq today (473M XRP; closing bell Oct 14). Standard Chartered reportedly launched RLUSD custody on XRPL via its DFSA-regulated Dubai branch (secondary only).
7. **Dev-tools trend** (see [`03-dev-tools-trend.md`](./03-dev-tools-trend.md)): core SDK flat-to-down, wallet-connector layer growing (Wallet Standard +49%, GemWallet +24%, Crossmark −42%), x402-xrpl SDK tiny and shrinking (797/30d) despite ~13M reported x402 txs.

---

## 2. Three KILLER new signals

### Signal #1 🚨🚨 Activation primary-verified; product-readiness claim retracted
- **Evidence:** `feature` RPC on xrplcluster.com → `BatchV1_1`, `fixBatchV1_2`, `PermissionDelegationV1_1` = `enabled: true` (`live-observation`, 2026-10-12 13:18 UTC). Press: [Coin-Turk](https://en.coin-turk.com/xrp-ledger-prepares-major-protocol-upgrades-batchv1_1-and-permissiondelegationv1_1/), [BlockchainReporter](https://blockchainreporter.net/xrp-news-today-permission-delegation), [Bitrue](https://www.bitrue.com/blog/xrpl-batch-permission-upgrades-rwa-impact).
- **Product reality:** 0 Batch/Delegate hits in n-payment, HyperMove, OpenX, openx-rollover, payment-skill, agent-payment, test-payment. `xrpl@4.6.0` in n-payment exposes `models/transactions/batch` and `delegateSet`.
- **Risk:** `n-payment/src/xrpl/vault.ts` (XLS-65 vault client) targets `SingleAssetVault`, which is **not enabled** on mainnet — needs a devnet-only gate.
- **Escalation:** Rule #77 (Code-Reality Gate).

### Signal #2 🚨 Amendment-vote shift + `fixCleanup3_4_0` countdown
- **Evidence:** XRPScan `/api/v1/amendments` (`primary-current`), majority timestamp 844,853,670 (Ripple epoch) = 2026-10-09 09:34 UTC.
- `fixCleanup3_4_0` 26/32 → ETA Oct 23 · `SingleAssetVault` 19/32 · `LendingProtocolV1_1` 17/32 · `LendingProtocol` 17/32 · `ConfidentialTransfer` 17/32 · `DynamicMPT` 13/32 · `Sponsor` 6/32.
- **Why it matters:** lending (openx-rollover's credit thesis) now needs only ~9 more validators; confidential MPTs are a real institutional-privacy track. Neither is live — Rule #65 quarantine stands.
- **Escalation:** new mandatory query (node-version check before Oct 23).

### Signal #3 🚨 Institutional RLUSD rails + supply-scope correction
- **Evidence:** `gateway_balances` on `rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De` → 1,142,773,790 RLUSD (`live-observation`). Standard Chartered custody: [FXStreet](https://www.fxstreet.com/cryptocurrencies/news/ripple-price-forecast-xrp-defends-50-day-ema-as-standard-chartered-launches-rlusd-custody-202610121230), [MarketScreener](https://marketscreener.com/news/standard-chartered-launches-rlusd-custody-and-joins-planned-collateral-integration-with-ripple-and-ce785ddcde8cf625) (`secondary`). Evernorth: [PRNewswire](https://www.prnewswire.com/news-releases/evernorth-completes-business-combination-with-armada-acquisition-corp-ii-302903875.html) (`primary-historical`), [crypto.news](https://crypto.news/evernorth-pushes-xrpn-nasdaq-trading-debut-to-oct-12/).
- **Escalation:** Rule #78 (Supply-Scope Labels).

---

## 3. Sustained signals

- 🔴 **x402 on XRPL ~13M+ cumulative**, ~178 agents / 166 merchants ([Digital Today](https://www.digitaltoday.co.kr/en/view/113211/xrpl-expands-ai-agent-payment-network-cumulative-total-tops-13-million), `secondary`, dates inconsistent). Oct 10's "11.85M" is not primary.
- 🔴 **Spot XRP ETF cumulative** — the "$1.81B" carried forward matches Bloomberg's late-Aug figure; SoSoValue was ~$1.68B (Sep 7). No current primary snapshot → `unknown`.
- 🔴 **x402 security** — [Five Attacks on x402](https://arxiv.org/pdf/2605.11781) remains the reference threat model for any facilitator integration.
- 🔴 **XRP ≈ $1.40** on its 50-day EMA (market snapshot, not a product metric).

---

## 4. Metrics dashboard

| Metric | Oct 10 claim | Today (Oct 12) | Evidence class |
|---|---|---|---|
| `BatchV1_1` / `fixBatchV1_2` | Activated Oct 9 | **enabled: true** | live-observation |
| `PermissionDelegationV1_1` | Activated Oct 8 | **enabled: true** | live-observation |
| `fixCleanup3_4_0` | not tracked | **26/32, majority Oct 9 → ETA Oct 23** | primary-current |
| `LendingProtocolV1_1` | 26.4% | **17/32 (53%)** | primary-current |
| `ConfidentialTransfer` | "In development" | **17/32 (53%), in voting** | primary-current |
| RLUSD on XRPL | "$2.512B" | **$1.143B** (all-chain ≈ $2.4–2.5B) | live-observation |
| Batch/Delegate code in products | "unquarantined" | **0 files** | repo grep |
| xrpld on public cluster | ≥3.4.1 | **3.4.1** | live-observation |
| x402 cumulative | 11.85M | ~13M+ | secondary |
| XRP spot ETF cumulative | $1.81B | unknown | — |

---

## 5. F2 Gstack score

**4 effective unlocks** (prev 5, Δ −1 — the Oct 10 "live in n-payment" unlock was unearned and is withdrawn):
1. Batch + XLS-75 mainnet status primary-verified.
2. Zero-dep build path confirmed (`xrpl@4.6.0` models present).
3. `fixCleanup3_4_0` countdown caught 11 days ahead.
4. RLUSD supply scope corrected → honest institutional pitch numbers.

**Grade A-** · **v-patch: YES → v4.62** (see [`PROMPT-UPGRADE-2026-10-12.md`](./PROMPT-UPGRADE-2026-10-12.md)).

---

## 6. Top actions today

1. **n-payment:** ship `XrplBatchClient.submit()` (ALLORNOTHING default) + `delegate.create/revoke` + `feature`-RPC preflight; gate `vault.ts` to devnet. (~1–1.5d)
2. **Ops:** confirm every XRPL RPC we depend on runs xrpld 3.4.x before Oct 23.
3. **DevRel:** XRPL Batch + delegated-key x402 "hello world" in test-payment → Vietnamese tutorial for sqrDAO / Superteam VN.

## Locked sentence

*Batch and permission delegation are verifiably live on XRPL mainnet, but none of our products can use them yet — the edge this week belongs to whoever ships the first Batch-plus-delegated-key x402 client, and xrpl.js 4.6 already gives us every type we need.*
