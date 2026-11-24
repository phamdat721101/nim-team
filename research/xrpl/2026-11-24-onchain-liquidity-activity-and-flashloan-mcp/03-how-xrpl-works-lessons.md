# 03 — How XRPL works: the lesson graph

Each lesson cites the measurement it comes from in [01](01-network-and-user-activity.md) or [02](02-liquidity-and-products.md). A lesson that sets a procedure is marked **provisional**: it is queued in `.nim/lessons.jsonl` with `ownerApprovalRequiredForProcedure: true`, and nothing here becomes a rule until the owner approves it.

```text
                 ┌──────────────────────────────────────┐
                 │ L1 Protocol-native venues (no VM)    │
                 │ AMM + CLOB + Batch are ledger objects│
                 └──────┬───────────────┬───────────────┘
                        │               │
        ┌───────────────▼──┐        ┌───▼──────────────────────┐
        │ L2 Payment paths │        │ L3 AllOrNothing Batch =  │
        │ fuse AMM + book  │        │ contract-free flash arb  │
        └───────┬──────────┘        └───┬──────────────────────┘
                │                       │  (free option: 40 drops/try, ~3% land)
        ┌───────▼──────────┐        ┌───▼──────────────────────┐
        │ L4 Core pair is  │◄───────┤ L5 Edge lives in the     │
        │ efficient (~0.4% │        │ long tail (121 pools,    │
        │ fee band, ≤4 bps │        │ <1k XRP depth, 1% fees)  │
        │ AMM-vs-book gap) │        └───┬──────────────────────┘
        └───────┬──────────┘            │
                │                   ┌───▼──────────────────────┐
        ┌───────▼──────────┐        │ L6 Fee floor + no fee    │
        │ L7 RLUSD = supply│        │ pressure ⇒ spam is cheap │
        │ ≫ DEX liquidity  │        │ ⇒ simulation is the moat │
        └──────────────────┘        └──────────────────────────┘
```

| # | Lesson | Evidence | Status |
|---|---|---|---|
| L1 | XRPL's DeFi primitives are **protocol transactors, not contracts**. AMMs, order books, Batch, Oracles and Checks are ledger-object types. A searcher or agent composes them from transaction types and never deploys code. The only way to add a venue is an amendment. | 17 transaction types seen in the hour. None is a contract call. | observation |
| L2 | **Payment paths are the router.** A single cross-currency Payment executes against the AMM and the CLOB together, and the engine chooses the better venue each step. Only about 7% of payments use paths, so most of the ledger's routing capacity is unused. | 420 of 6,197 payments | observation |
| L3 | **An AllOrNothing Batch gives atomic arbitrage without smart contracts.** Searchers wrap two self-payments in a Batch and pay a fixed 40 drops. If the cycle loses money, the inner transactions do not apply. The ledger works as a free simulator: about 15,100 inner transactions were submitted in the hour and about 475 executed. | Probe: 958 of 961 are `tfAllOrNothing` with 2 inner transactions; 28% of all transactions | observation |
| L4 | **The core pair is efficient.** XRP/RLUSD AMM and book agree within 4 bps. The XRP/RLUSD vs XRP/USDC price gap (16 bps) sits inside the combined fee band (about 41 bps). Flashloan MCP found no positive cycle (−0.29 XRP per 100). | [02](02-liquidity-and-products.md) | observation |
| L5 | **The edge, and the risk, is in the long tail.** About 120 memecoin AMMs with under 1,000 XRP of depth and fees up to 1% get most swap touches. These assets carry issuer-side rules (transfer rate, freeze, clawback, no-ripple) that a quote must model. | 376 touches over 121 pools | observation |
| L6 | **Fees are at the floor and the network shows no load**, so failed attempts cost almost nothing. Competition between searchers is about simulation quality and latency, not gas bidding. Owning the AMM auction slot is the one paid edge (discounted fee). | Open-ledger fee is 10 drops, queue 0, both core auction slots owned | observation |
| L7 | **RLUSD supply is 400× its DEX liquidity.** 756M RLUSD is outstanding, but only 1.9M sits in the main AMM and about 96k is bid in the book. Transfers are lumpy, with 5 senders sending 98% of the value. Supply fell 6.88M in about 20h, and the AMM's stable side fell 19% in 22 days. RLUSD is a settlement or treasury asset on XRPL, not a trading asset yet. | gateway_balances, amm_info | observation |
| L8 | **Activity counts mislead.** One market maker sends 60% of offers, and one operator likely runs about 3,000 Batch accounts. Organic usage is closer to about 1,200 payment senders and about 130 new accounts per hour. | Sender concentration | **provisional** (attributing the Batch accounts to one operator is an inference) |
| L9 | **Lending is not live on Mainnet**: SingleAssetVault and LendingProtocol are disabled. Every "XRPL flash loan" today is the L3 pattern with self-funded inventory, not borrowed liquidity. | [Nov 23 lending status](../2026-11-23-native-lending-status/README.md) | observation |
| L10 | **For a toolmaker, the gap is simulation.** rippled 3.4.1 `simulate` returns `notImpl` for Batch. Searchers can only test an atomic Batch by submitting it, which is the storm we see. | Live call to `s2.ripple.com` returned `notImpl`. Upstream: [rippled#7210](https://github.com/XRPLF/rippled/issues/7210) (open), [rippled#5637](https://github.com/XRPLF/rippled/pull/5637) (open) | observation |

## Mistakes caught this session (reusable)

| Mistake | Correction | Generalizes to |
|---|---|---|
| Counting AMM activity from `LedgerEntryType == 'AMM'` modifications | Swaps modify the AMM's **AccountRoot** (which carries `AMMID`) and trust lines. The AMM object changes only on deposit, withdraw, vote or bid. | Any XRPL AMM analytics |
| Reading the outer Batch count as executed activity | Count inner transactions with `tfInnerBatchTxn` (0x40000000) separately. An outer `tesSUCCESS` does not mean the inner transactions applied. | Any XRPL activity dashboard after Sep 29 |
| Assuming an issued-currency `Asset` always has `currency` | MPT assets use `mpt_issuance_id`. The parser crashed on one ledger. | XRPL parsers |
| Assuming `server_info.build_version` is always present | Some public servers leave it out. Use `.get()`. | Multi-endpoint RPC readers |
| Running 10 parallel ledger fetches on public RPC | `slowDown` after about 20 s. Use 3–4 workers rotating over endpoints and count failures instead of aborting. | Public XRPL RPC |
