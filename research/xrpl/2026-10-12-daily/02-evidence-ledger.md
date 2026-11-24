# 02 — Evidence ledger (Rule #74) and corrections to prior sessions

> **Session:** [2026-10-12 XRPL daily](./README.md) · every mutable claim classified `primary-current` / `primary-historical` / `live-observation` / `secondary` / `unverified`

---

## 1. Live observations (reproducible commands)

All against `https://xrplcluster.com` (mainnet), 2026-10-12 ~13:18 UTC.

| Query | Result | Class |
|---|---|---|
| `server_info` | `build_version 3.4.1`, validated ledger **107,606,733**, not amendment-blocked | live-observation |
| `feature BatchV1_1` | `enabled: true` | live-observation |
| `feature fixBatchV1_2` | `enabled: true` | live-observation |
| `feature PermissionDelegationV1_1` | `enabled: true` | live-observation |
| `feature LendingProtocolV1_1` / `LendingProtocol` / `SingleAssetVault` | `enabled: false` | live-observation |
| `gateway_balances rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De` | RLUSD obligations **1,142,773,790.48** | live-observation |

```bash
curl -s https://xrplcluster.com -H 'Content-Type: application/json' \
  -d '{"method":"feature","params":[{"feature":"BatchV1_1"}]}'
```

## 2. Validator tallies (XRPScan `/api/v1/amendments`, primary-current)

| Amendment | Yes / trusted | Threshold | Majority since |
|---|---|---|---|
| `fixCleanup3_4_0` | **26 / 32** | 25 | **2026-10-09 09:34 UTC → ETA ~Oct 23** |
| `SingleAssetVault` | 19 / 32 | 25 | — |
| `LendingProtocolV1_1` | 17 / 32 | 25 | — |
| `LendingProtocol` | 17 / 32 | 25 | — |
| `ConfidentialTransfer` (XLS-96) | 17 / 32 | 25 | — |
| `DynamicMPT` | 13 / 32 | 25 | — |
| `Sponsor` | 6 / 32 | 25 | — |

The countdown is non-monotonic: a dip below 80% resets it (see `.nim/lessons.jsonl` "non-monotonic-unl-consensus-reset").

## 3. Corrections to the [2026-10-10 session](../2026-10-10-daily/README.md)

| # | Oct 10 claim | Reality | Fix |
|---|---|---|---|
| C1 | "All feature-flag quarantines in n-payment and HyperMove are formally cleared"; "`canBroadcast` flips to true across production clients" | 0 Batch/DelegateSet code in 7 repos; no `canBroadcast` symbol exists | Rule #77 Code-Reality Gate |
| C2 | "Total RLUSD circulating supply crossed $2.50B" under XRPL metrics | XRPL-issued RLUSD = $1.143B; ~$2.4–2.5B is all-chain | Rule #78 Supply-Scope Labels |
| C3 | `LendingProtocolV1_1` ~26.4% (9/34 UNL) | 17/32 (53%) | refresh from XRPScan each run |
| C4 | XLS-96 Confidential Transfers "In Development / Draft" | `ConfidentialTransfer` in validator voting, 17/32 | moved to "In Validator Voting" |
| C5 | `BatchMode: 0` (`ALLORNOTHING`) | No `BatchMode` field; mode is `Flags: tfAllOrNothing` (65536) per `xrpl@4.6.0` | rule text corrected |
| C6 | XLS-75 keys with "finite spending quotas (≤ $500/day)" | XLS-75 scopes permitted tx types; amount caps are not native — they live in our policy layer | rule text corrected |
| C7 | x402 cumulative "11.85M" (t54 AI Hub) | Secondary reports say ~13M+; no primary snapshot captured | labelled `secondary` |
| C8 | Spot XRP ETF "$1.81B cumulative" | Matches Bloomberg late-Aug figure; SoSoValue ~$1.68B (Sep 7); no current primary | `unknown` |

## 4. Secondary / unverified items carried in this session

| Claim | Source | Class |
|---|---|---|
| Evernorth closed merger; 473M XRP; XRPN lists Oct 12; bell Oct 14 | [PRNewswire](https://www.prnewswire.com/news-releases/evernorth-completes-business-combination-with-armada-acquisition-corp-ii-302903875.html), [crypto.news](https://crypto.news/evernorth-pushes-xrpn-nasdaq-trading-debut-to-oct-12/), [Spendnode](https://www.spendnode.io/blog/evernorth-first-xrp-treasury-company-nasdaq-october-2026/) | primary-historical + secondary |
| Standard Chartered RLUSD custody via DFSA Dubai branch; LMAX collateral pending | [FXStreet](https://www.fxstreet.com/cryptocurrencies/news/ripple-price-forecast-xrp-defends-50-day-ema-as-standard-chartered-launches-rlusd-custody-202610121230), [MarketScreener](https://marketscreener.com/news/standard-chartered-launches-rlusd-custody-and-joins-planned-collateral-integration-with-ripple-and-ce785ddcde8cf625), [BlockchainReporter](https://blockchainreporter.net/xrp-news-today-standard-chartered-rlusd-custody/) | secondary (primary fetch failed) |
| x402 on XRPL ~13M+, 178 agents, 166 merchants | [Digital Today](https://www.digitaltoday.co.kr/en/view/113211/xrpl-expands-ai-agent-payment-network-cumulative-total-tops-13-million) | secondary |
| XRPL Foundation bounty-payout backlash | single aggregator mention | unverified — not used |
| XRP ≈ $1.40 | [FXStreet](https://www.fxstreet.com/cryptocurrencies/news/ripple-price-forecast-xrp-defends-50-day-ema-as-standard-chartered-launches-rlusd-custody-202610121230) | market snapshot |
