# 03 — Intraday delta (14:00 UTC) + the `PolicyEngine` enforcement-order gap

> Evening extension of this session. It reports only what changed after the 07:00 UTC run ([`00-tldr.md`](./00-tldr.md)). Everything below was fetched 13:55–14:05 UTC on Oct 15.

## 1. Signals (new since morning)

| # | Signal | Class | Source |
|---|---|---|---|
| D1 | **`xrpl` npm `latest` = 5.3.0** (Sep 16). The 5.x line adds `LendingProtocolV1_1` (5.3.0), support for the **`fixCleanup3_4_0` signing prefixes** (5.2.0), and a BREAKING change: `Wallet.fromEntropy` now requires exactly 16 bytes (5.2.0). `4.7.0` (Oct 2) is only an entropy backport. n-payment pins `^4.6.0`, so it cannot pick any of this up. | primary-current | `npm view xrpl dist-tags`; `XRPLF/xrpl.js` `packages/xrpl/HISTORY.md` |
| D2 | **rippled #8557**: `DeliverMax` is not applied to Payments inside a Batch's `RawTransactions` on xrpld 3.4.1. Inner Payments show `Amount` in API v2, and inner `DeliverMax` is rejected on input. A fix PR is open: #8558 (dangell7). | primary-current | github.com/XRPLF/rippled/issues/8557 |
| D3 | rippled `develop` merged a large batch of **FixedPrecision Vault/Loan accounting** PRs on Oct 13–14 (#8257, #8258, #8260, #8460, #8461), plus #8574, which adds a freeze on large changes 2 weeks before the first RC. Read: a release-candidate cycle that reshapes lending/vault math is close. | primary-current | rippled merged PRs Oct 13–14 |
| D4 | Evernorth (XRPN) will start deploying part of its ~473M XRP treasury in Q4 via Ripple, Kraken, Coinbase and BitGo. Later phases depend on XRPL lending going live. | secondary | Coinspeaker, Bitcoin.com (Oct 14) |
| D5 | Garlinghouse names native credit plus on-chain yield as the next XRPL phase, "Q4", with Evernorth, Doppler, Clearpool and Cicada as day-one lenders. | secondary, one outlet | U.Today (Oct 15) |
| D6 | "13M AI-agent payments ≈ 25% of XRPL activity" (Ripple, alongside the Privy news) | **unverified**: no dashboard and no denominator, fails v4.64 metric-denominator lock | KuCoin flash (Oct 14) |
| D7 | Ripple's UNL validator votes yes on Sponsor (XLS-68) | secondary, **conflicting** (article says 11/35; XRPScan API shows 9/32) | CoinGape |

**Unchanged:** `fixCleanup3_4_0` is at 26/32 with ETA **Oct 23 09:34:30 UTC**, cross-checked against the on-node majority timestamp from xrplcluster `feature` RPC (build 3.4.1, ledger 107,674,100). LendingProtocolV1_1 is 17/32, SingleAssetVault 19/32, ConfidentialTransfer 19/32, DynamicMPT 15/32, Sponsor 9/32. No new amendment has appeared and no xrpld version after 3.4.1. RLUSD `chain=xrpl` is **$1.0599B** (flat); `chain=all` is **$2.4169B** (DefiLlama, 14:02 UTC).

## 2. Impact

1. **The Q4 lending narrative (D4, D5) is ahead of the chain.** LendingProtocolV1_1 is at 17/32 with no majority. Activation needs 25/32 held for 14 days, so the **earliest possible date is about 2 weeks after a majority that hasn't happened yet**. D3 (FixedPrecision math landing just before an RC) points to more lending changes, not activation. openx-rollover should keep XRPL lending simulation-only (Rule #65).
2. **D1 changes this morning's "zero code drift" verdict.** The verdict was correct for the *installed* 4.6.0, but n-payment is one major version behind `latest`. The item that matters is the **`fixCleanup3_4_0` signing-prefix** change. That amendment activates Oct 23 and is the same one this session's delegation-hazard rule depends on. I haven't yet verified whether 4.x signs correctly after activation, so treat that as **unknown** and resolve it before Oct 23. The `fromEntropy` break doesn't affect n-payment: grep finds no `fromEntropy` or `generateSeed` in `src/`.
3. **D2 hits any Batch-aware parser.** If n-payment or openx-rollover read inner Payments from `RawTransactions`, they must read `Amount` there, even under API v2, until #8558 ships.

## 3. The `PolicyEngine` enforcement-order gap (the bigger finding)

This morning's locked sentence says n-payment's `PolicyEngine` should be the policy layer that fills the XLS-75 spend-limit gap. **Read-only grep of n-payment `0.31.0` (`03021c0`) shows that cap enforcement currently happens after the money moves:**

- `src/client.ts:418-423`: the only **pre-payment** `guard.check()` call passes `amount: 0n` ("amount unknown yet — uses 0n for rate/region checks only"). It therefore cannot enforce `maxPerTransaction`, `maxPerHour` or `maxPerDay`.
- `src/client.ts:496`: `await adapter.pay(url, init, response, opts)` signs and settles.
- `src/client.ts:498-507`: **after** `pay()` returns, the code extracts `challengeAmount`, compares it with `maxPerTransaction`, and throws `AMOUNT_CAP_EXCEEDED`. The payment has already been made at that point. Hourly and daily caps are only *recorded* (`recordPayment`), never checked against the real amount before signing.
- The cap is measured on the 402 **challenge amount** (the deliver side). For XRPL cross-currency paths (`src/xrpl/swap.ts`, where `SendMax` is the drops cap), the amount actually debited is `SendMax`. This is the same flaw class as xrpl-dev-portal **#4000** (see [`04`](./04-oss-contribution-scan.md)).

**Consequence:** "XLS-75 grant + `PolicyEngine` cap" as designed in [`01`](./01-build-with-all-products.md) §3 does **not** bound spend today. The `delegate.ts` build move must be preceded by moving cap checks before signing.

## 4. Build-with-products (delta only)

| # | Product | Move | Size | Gate |
|---|---|---|---|---|
| B1 | **n-payment** | Move the cap check before `adapter.pay()`: parse the challenge, compute the **debit-side** amount (`SendMax` when present), run `guard.check({amount})` with hourly/daily accumulation, and only then sign. Add a regression test that an over-cap challenge never reaches `pay()`. | S–M | **Must ship before** the `delegate.ts` move in `01` §3 |
| B2 | **n-payment** | Bump `xrpl` `^4.6.0` → `^5.3.0` on a branch. Run the XRPL suite on testnet; specifically sign a `DelegateSet` and a `Batch` before and after Oct 23 to settle the signing-prefix unknown. | S | Done by **Oct 22** |
| B3 | **n-payment / openx-rollover** | In Batch inner-tx parsers, read inner Payment `Amount` (not `DeliverMax`), with a TODO linking rippled #8558. | S | — |
| B4 | **payment-skill** | Inherits B1 automatically (it wraps n-payment `PolicyEngine`, `src/handlers.ts:880–890`). Add one skill-doc line: "caps bind the debit side (`SendMax`)". | S | after B1 |
| B5 | **openx-rollover** | Keep XRPL lending in simulation; when the RC lands, add a FixedPrecision rounding note to the rollover math. | S | watch the rippled RC |
| B6 | **OpenX / HyperMove** | No change today. HyperMove pins `xrpl` `5.0.0` as a dev-only demo dependency, so it is unaffected by B2. | — | — |

Signals → [`02-evidence-ledger.md`](./02-evidence-ledger.md) holds the morning pulls; the evening pulls are cited inline above.
