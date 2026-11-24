# 02 — Live trust-line activity (1 hour, sampled)

**Window:** 125 validated ledgers, one in eight from ledgers 108,530,431–108,531,430 (head `C4E005E5…7110` at 108,531,468 for the reserve read), 2026-11-24 about 02:00–03:05 UTC. 0 fetch failures. Totals are per sampled ledger; multiply by 8 for an hourly estimate. Capture script: [`.nim/xrpl-trustlines-20261124-capture.py`](../../../.nim/xrpl-trustlines-20261124-capture.py), 148 s.

## Line churn

| Metric | Sampled | Estimated per hour |
|---|---|---|
| New lines | 90 | about 720 |
| …opened by `TrustSet` (empty) | 73 | |
| …opened by `OfferCreate` (funded on creation) | 16 | |
| …LP-token line from `AMMDeposit` | 1 | |
| Deleted lines | 44 (TrustSet 31, Payment 11, OfferCreate 2) | about 350 |
| **Net growth** | **+46** | **about +370** |
| Line balance modifications | 2,701 (Payment 2,326, OfferCreate 357) | |

## TrustSet

| Metric | Value |
|---|---|
| TrustSet txs | 114, 100% `tesSUCCESS` |
| Senders | 75, top-10 share 33%: organic wallet users, not a single bot |
| Limit > 0 (open or adjust) / limit = 0 (close intent) | 81 / 33 |
| Flags | `tfSetNoRipple` 64 · `tfClearFreeze` 11 · `tfClearNoRipple` 1 |

### What people open lines to

| Token | TrustSet targets | New lines |
|---|---|---|
| RIZZLE `rE99nD…` | 15 | 8 |
| P42 `rNZL38…` | 12 | 8 |
| XRPBR `rfnMuY…` | 9 | 8 |
| WIND `rnh3ki…` | 9 | 8 |
| JEZUS `r4AgGS…` | 8 | 8 |
| HODL `rnq2ge…` | 8 | 8 |
| USD `r9PfV3…` (domain xrpl-labs.com) | 7 | — |
| **RLUSD** | — | **1** |

**How to read it:** almost all trust-line demand is memecoins from the **FirstLedger** launchpad: 6 of the top 8 target issuers have `*.toml.firstledger.net` domains ([03](03-issuer-trust-models.md)). The same tokens top the deletion list (RIZZLE 5, P42 4, NVIDIA 3). Users open a line, trade, then close it to get the 0.2 XRP back. Stablecoin lines barely grow: 1 new RLUSD line in the sample.

## Failures: what is and isn't a trust-line problem

| Result | Count | What it really is |
|---|---|---|
| `Payment:tecPATH_DRY` | 2,241 | **Not missing lines.** A 25-ledger probe found 574 of these, every one a **partial-payment self-payment** selling a memecoin for XRP (`SendMax` IOU → `Amount` XRP, flag 131072). They came from 512 different accounts, at most 3 each. It is a distributed sell or arbitrage bot that finds no liquidity path. |
| `Payment:tecUNFUNDED_PAYMENT` | 109 | Not enough balance |
| `Payment:tecPATH_PARTIAL` | 4 | Path liquidity was below the minimum delivery |
| `Payment:tecNO_DST_INSUF_XRP` | 3 | The destination account doesn't exist and the payment couldn't create it |
| `tecNO_LINE`, `tecNO_AUTH`, `tecFROZEN`, line-reserve errors | **0** | Real trust-line failures are rare in practice |
| `Clawback` / `AMMClawback` | 0 | — |

The `tecPATH_DRY` storm has the same shape as the Batch storm in the [earlier session](../2026-11-24-onchain-liquidity-activity-and-flashloan-mcp/01-network-and-user-activity.md): many accounts making a few attempts each, costing almost nothing because fees are at the floor.

## Limitations

- The issuer of a new line is inferred as the side with a zero limit. This is correct for normal holder lines but can mislabel peer-to-peer IOU lines.
- `tfClearFreeze` on holder TrustSets is probably a wallet default flag combination. I did not attribute it to specific wallets.
- One RPC call returned 503 during the 25-ledger `tecPATH_DRY` probe, which may have dropped one ledger.
