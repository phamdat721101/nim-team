# TL;DR — Morpho Daily Research, 2026-10-27

**Date:** 2026-10-27 (Tue — off-cadence ad-hoc, user-requested "research all latest things about defi lending")
**Prompt:** [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md) v1.01 → **v1.02** ([patch](./PROMPT-UPGRADE-2026-10-27.md))
**Method:** 6 AutoResearch web queries + 2 primary-source fetches (CryptoBriefing, Phemex/ZachXBT coverage) since the [2026-10-25 session](../2026-10-25-daily/00-tldr.md). No live `api.morpho.org`/RPC probe this session (read-only news sweep only).

---

## 1. Context (unchanged from Oct 25)

Morpho Blue is our 0-fee flashloan lender and read target. See [`2026-10-25-daily/00-tldr.md`](../2026-10-25-daily/00-tldr.md) for the full baseline, including the n-payment Arbitrum/OP singleton-address bug.

## 2. Signals — 3 new since Oct 25

### 🚨🚨 1. Midnight deposits roughly doubled in ~4 days: >$100M (Oct 23) → >$200M (Oct 27)
Secondary reporting ([coinfomania](https://coinfomania.com/es/midnight-surpasses-200m-in-deposits-fueling-defi-growth-es/)) puts Morpho Midnight (fixed-rate) total deposits past **$200M**, up from the Oct 25 session's >$100M figure (itself up from ~$30M in September). This is the fastest sequential growth rate tracked for this product line so far. Separately, **USDG lending on Arbitrum via Morpho reached $115M in TVL within 18 days** of launch (coinfomania). Morpho Blue overall TVL is now **$11.32B across 35 chains, ranked #2 of 110 lending protocols** behind Aave V3's $16.36B ([insidebitcoins](https://insidebitcoins.com/crypto/defi/morpho-blue)) — up from the Oct 25 baseline of ~$11.04–11.48B.
- *Caveat:* neither figure was confirmed against the live GraphQL API this session (read-only news sweep). Treat as Morpho-sourced / secondary until the next live-probe session re-verifies via `api.morpho.org`.

### 🚨🚨 2. 973,000 MORPHO ($2.3M) stolen from an institutional wallet via an EIP-7702 delegation exploit — not a protocol-contract bug
On-chain investigator ZachXBT reported two institutional addresses lost 973K MORPHO tokens through malicious EIP-7702 account-delegation transactions; funds moved to Tornado Cash ([Phemex](https://phemex.com/news/article/973000-morpho-tokens-stolen-from-institutional-wallet-via-eip7702-exploit-funds-sent-to-tornado-cash-100485)). One victim address had a prior $3.5M theft (Oct 9) laundered via NEAR Intents → Zcash → the Ironwood privacy pool, with a suspected link to Nima Capital.
- **Classification (this session, applying the new Rule #05 — see §7):** this is a **wallet/delegation-layer theft of a governance token the victim held**, not a Morpho Blue / Midnight / Vaults contract exploit. No Morpho contract was involved. Secondary coverage sometimes compresses this to "MORPHO hack," which would mis-attribute the failure to the protocol.
- *Why it matters:* this is exactly the attack surface HyperMove's policy layer and payment-skill's dispatcher need to defend against — an agent wallet that holds protocol governance tokens (not just stablecoins) is a target for EIP-7702 delegation abuse, independent of any DeFi-protocol-specific risk.

### 🚨 3. Robinhood stock-token collateral live for 5 days; chain TVL context confirmed, market-level size still needs a live re-check
NVDA/SPCX (62.5% liquidation LTV) and SPY (77% LTV) launched as Morpho collateral on Robinhood Chain Oct 22, non-US only ([CryptoBriefing](https://cryptobriefing.com/robinhood-stock-tokens-morpho-collateral/)). Robinhood Chain overall TVL is confirmed at **$1.14B** ($1.079B stablecoin capital + $331.64M RWA, per [KuCoin](https://www.kucoin.com/news/flash/robinhood-chain-tvl-surpasses-1-14b-as-stock-tokens-enable-collateral-on-morpho)). Robinhood Earn (the stablecoin-deposit product, separate from the new stock-collateral markets) has drawn >$1B in deposits.
- Per Rule #04 discipline (established Oct 25), the stock-token *markets themselves* were last measured at ~$50K borrowed (NVDA/USDG) against the $1.14B chain-wide figure — this session did not re-pull the live API to confirm whether that market-level number has grown since launch. Carrying forward as an open item rather than re-asserting a stale figure.

## 3. Sustained / awareness signals
- 🟡 Fee switch still off (unchanged, not re-verified live this session).
- 🟢 DeFi-wide: total TVL ~$87.8B (Oct 26), down ~1.8% 24h; Morpho gained ~$304M over 7 days to ~$11.4B while Lido lost ~$790M — Morpho is one of the few protocols still growing in a flat-to-down week ([econotimes](https://econotimes.com/DeFi-TVL-Drops-1-8-as-Weekly-Changes-Split-Across-Major-Protocols-1763868)).
- 🟢 Stablecoin deposits across all of DeFi hit $24B (Token Terminal, Oct 25), part of the broader 90-day $4.8B TVL rise that Morpho captured 60% of per the Oct 25 session's figure.

## 4. Metrics (delta vs 2026-10-25)

| Metric | Oct 25 | Oct 27 | Evidence tier |
|---|---|---|---|
| Morpho Blue TVL (DefiLlama-style) | ~$11.04–11.48B | $11.32B (35 chains, #2 lending protocol) | secondary |
| Morpho Midnight deposits | >$100M (Oct 23) | >$200M | secondary (Morpho-sourced via press) |
| Arbitrum USDG lending (Morpho) | not tracked | $115M TVL in 18 days | secondary |
| Robinhood Chain TVL | not directly tracked | $1.14B ($1.079B stablecoin + $331.64M RWA) | secondary |
| MORPHO governance-token security incident | none tracked | 973K MORPHO ($2.3M) stolen via EIP-7702, wallet-layer, not protocol | primary (on-chain, ZachXBT) |

## 5. Trending use cases (updated)
1. Fintech-embedded BTC/ETH-backed loans — unchanged.
2. **Accelerating: fixed-rate Midnight deposits**, now the fastest-growing line item tracked this topic (2x in 4 days).
3. Tokenized-equity collateral (Robinhood) — unchanged, still needs a live market-level re-check.
4. Institutional credit on Arc — unchanged.
5. **NEW watch item: governance-token custody risk for agent wallets** — not a Morpho product trend, but a security pattern this topic should now track every session (see Rule #05).

## 6. Feature highlights for builders
- Midnight's 2x-in-4-days growth makes it worth a dedicated metric line (added below) rather than folding into the general deposits figure.
- The EIP-7702/MORPHO theft is a concrete, dated case study for any "why does payment-skill's policy need to gate EIP-7702 delegations, not just token transfers" argument.

## 7. New rule applied this session

**Rule #05 (Governance-Token-Custody vs Protocol-Exploit Classification) — NEW, see [`PROMPT-UPGRADE-2026-10-27.md`](./PROMPT-UPGRADE-2026-10-27.md).** Triggered by the 973K MORPHO theft: a loss of MORPHO (or any protocol governance token) from a wallet via a delegation/signing exploit must be classified as a **wallet-layer custody incident**, never folded into "Morpho exploit" headline language, since no Morpho Blue/Midnight/Vaults contract was touched.

## Locked sentence

*"Morpho's Midnight product roughly doubled its deposits in four days (>$100M → >$200M) while Blue's TVL closed to $11.32B (#2 lending protocol, behind only Aave V3) — genuine growth in a week DeFi's total TVL fell — but the session's sharpest finding is a $2.3M MORPHO theft from an institutional wallet via EIP-7702 delegation abuse that has nothing to do with any Morpho contract, a classification distinction now codified as Rule #05 so 'MORPHO stolen' never silently reads as 'Morpho hacked.'"*
