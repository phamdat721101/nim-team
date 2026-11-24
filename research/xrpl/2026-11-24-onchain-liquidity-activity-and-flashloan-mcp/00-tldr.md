# 00 — TL;DR: what XRPL is doing on chain, how Flare connects, and what to contribute

**Captured 2026-11-24, 01:06–02:16 UTC, from XRPL Mainnet validated ledgers.** The live hour uses 125 ledgers sampled one in eight. The trend uses one ledger per day for 86 days. The core pair was also checked live with Flashloan MCP.

## Context
BatchV1_1 went live on Sep 29, lending (XLS-65/66) is still disabled, and on Nov 23 RLUSD obligations stood at 763.1M ([Nov 23 daily](../2026-11-23-daily/00-tldr.md)). Flashloan MCP exposes read-only XRPL discovery, simulation and a holder report ([Nov 22 devtools](../2026-11-22-lending-devtools-contribution/README.md)).

## Signals
- **Activity is about 1.9× the 86-day mean**: 214 tx per ledger, about 190k per hour, 84.8% success. Fees remain at the 10-drop floor and the queue is empty. About 1,000 XRP a day is burned.
- **Batch is 28% of all transactions.** Almost all of it is `tfAllOrNothing` pairs of self-payments, i.e. atomic arbitrage probes. Each costs 40 drops and only about 3% of inner transactions land. About 3,000 sending accounts are involved, and one destination receives 90% of the inner payments in the probe. Batch storms produced every daily peak since Oct 15.
- **Liquidity is thin and concentrated.** XRP/RLUSD AMM: 1.99M XRP + 1.89M RLUSD (about $3.8M), with the stable side down 19% since Nov 2. Top-100 book depth is about 4% of that. XRP/USDC: about $0.27M.
- **RLUSD supply is 756.2M, down 6.88M in about 20h.** That is about 400× its DEX liquidity, and 5 senders account for 98% of RLUSD payment value.
- **Users:** 4,061 senders in the sample, but one market maker sends 60% of offers. There are about 130 new accounts per hour and zero new MPT holders. Swaps are spread over 121 AMMs, mostly memecoin pools with under 1,000 XRP of depth.
- **Flare:** FXRP supply is 144.8M (about 73× XRPL's top AMM XRP), but only about 60 addresses are active per hour, with net redemption of about 1.6k/h. Direct minting into **Smart Accounts** from an XRPL memo is live at 2/h. FTSO XRP/USD is current every block; XRPL's main Oracle object is **about 4 h stale**. FDC: 166 events/h. XRPL EVM sidechain: 0.06 tx/block.
- **Flashloan MCP:** no positive XRP↔RLUSD cycle (−0.29 XRP per 100). `chain_capabilities` still leaves out XRPL. rippled 3.4.1 `simulate` returns **`notImpl` for Batch**.

## Impact
XRPL already runs contract-free flash arbitrage at scale. Searchers have **no way to dry-run an atomic Batch**, so they test on Mainnet and fill ledgers with no-op probes. The core pair is efficient. The edge, and the issuer-rule risk, is in the long tail. Application use of XRPL is thin. XRP DeFi has moved to Flare, and the bridges between the two chains (prices, onboarding, payment proofs) are where contributions count.

## Build with products
Ecosystem map ([06](06-ecosystem-use-case-map.md)), top 5:
1. **FTSO → XRPL oracle relayer.** Start by fixing n-payment's unchecked stale oracle read.
2. **XRPL-wallet → Flare DeFi through Smart Accounts** (n-payment + HyperMove).
3. **RLUSD agent payments with receipts on XRPL** (HyperMove *pay* + OpenX *hire*).
4. **Batch recipes for apps**, plus the Batch dry-run.
5. **FDC-verified XRPL payments** for EVM apps.

Trading tooling (Flashloan MCP, [04](04-flashloan-mcp-upgrade.md)) is deprioritized to the capabilities fix and the shared dry-run.
