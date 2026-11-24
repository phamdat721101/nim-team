# Session — XRPL on-chain activity, Flare connection and ecosystem use cases (2026-11-24)

A bounded, read-only measurement of XRPL Mainnet: the last hour of ledgers (sampled), an 86-day daily trend, AMM, order-book and issuer liquidity, and a live Flashloan MCP discovery. It is extended to Flare (FXRP/FAssets, FTSO, FDC) and the XRPL EVM sidechain. The results are distilled into a lesson graph and a **12-item ecosystem use-case map**. Trading tooling is one lane in that map.

**Core filter:** the top use cases serve both Core primitives: RLUSD payments with receipts (HyperMove *pay*, OpenX *hire*), Smart Account onboarding (HyperMove), and the oracle relayer (n-payment RAIL).

## Headline takeaways

1. **Batch is 28% of XRPL traffic, and it is contract-free flash arbitrage.** AllOrNothing pairs of self-payments cost 40 drops each, and about 3% of inner transactions land. Every daily activity peak since Oct 15 was a Batch storm.
2. **Searchers cannot dry-run a Batch.** rippled 3.4.1 `simulate` returns `notImpl`. A Batch dry-run is a general developer tool for apps as well as searchers ([06](06-ecosystem-use-case-map.md) #4), with upstream hooks in rippled#7210 and #5637.
3. **Liquidity is thin, concentrated and shrinking on the stable side.** The XRP/RLUSD AMM holds about $3.8M (RLUSD side −19% since Nov 2). Book depth is about 4% of that, and the core pair is efficient.
4. **RLUSD is a treasury asset on XRPL, not a trading one.** 756.2M is outstanding (−6.88M in about 20h), about 400× its DEX liquidity, and five senders account for 98% of payment value.
5. **Most DeFi XRP lives on Flare, not XRPL.** FXRP supply is 144.8M, about 73× the XRP in XRPL's largest AMM. Only about 60 FXRP addresses are active per hour. XRPL-wallet onboarding through Smart Accounts is live in production at 2 mints/h.
6. **XRPL's on-ledger price oracle is about 4 h stale; FTSO is current every block.** n-payment reads the stale object without checking its age. An FTSO → XRPL relayer is the first contribution to make.
7. **The XRPL EVM sidechain is near dormant** (0.06 tx/block). Watch it; don't build there yet.
8. **Activity counts overstate users.** One market maker sends 60% of offers and the Batch traffic is likely one operator using about 3,000 accounts. Organic activity is about 1,200 payment senders and about 130 new accounts per hour.

## Files

| # | File | State |
|---|---|---|
| 00 | [TL;DR](00-tldr.md) | All four |
| 01 | [Network and user activity](01-network-and-user-activity.md) | Context + Signals |
| 02 | [Liquidity and product activity](02-liquidity-and-products.md) | Signals |
| 03 | [How XRPL works: lesson graph](03-how-xrpl-works-lessons.md) | Impact |
| 04 | [Flashloan MCP upgrade (trading-tool lane)](04-flashloan-mcp-upgrade.md) | Build-with-products |
| 05 | [Flare and connected chains](05-flare-and-connected-chains.md) | Signals + Impact |
| 06 | [Ecosystem use-case map](06-ecosystem-use-case-map.md) | Build-with-products |

## Sources and reproduction

- Capture: [`.nim/xrpl-onchain-activity-20261124-capture.py`](../../../.nim/xrpl-onchain-activity-20261124-capture.py), about 170 s, public JSON-RPC only. Flare/XRPL EVM: [`.nim/flare-xrpevm-20261124-capture.py`](../../../.nim/flare-xrpevm-20261124-capture.py), 63 s. Its evidence JSON sits next to it in `.nim/` (gitignored).
- Anchor ledgers: head 108,530,803 (`80793B05E117934F502A6106A95998ED37479792E233786A5B740BDA78B8DF2D`); MCP discovery at 108,530,727 (`BD63570E887BC2CFEC1BA5499320B46303E936ED401A7DE0BEDE295172F38094`).
- Upstream: [rippled#7210](https://github.com/XRPLF/rippled/issues/7210), [rippled#5637](https://github.com/XRPLF/rippled/pull/5637).
- Code: `hypermove-app@000f807` `src/lib/mcp/flashloan/{xrpl.ts,engine.ts,networks.ts}`.
- Related: [Nov 1 Batch flash-loan design](../2026-11-01-applying-adams-pattern-to-xrpl-lending-tools/09-xls-standard-proposal-native-flashloans-batch.md) · [Nov 23 lending status](../2026-11-23-native-lending-status/README.md) · [Nov 21 MCP smoke test](../2026-11-21-xrp-drawdown-and-passive-yield/07-live-mcp-smoke-test.md)

## Comms audit

No external writes. Upstream actions X1–X4 in [04](04-flashloan-mcp-upgrade.md) require owner approval.

## Locked sentence

*"XRPL's busiest new feature is mostly arbitrage noise, its price oracle is hours stale and most of its DeFi XRP already lives on Flare. The useful contributions are application rails: fresh FTSO prices on XRPL, one-payment onboarding from an XRPL wallet into Flare DeFi, and RLUSD payments that agents can verify."*
