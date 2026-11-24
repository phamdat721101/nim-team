# TL;DR — Morpho Daily Research, 2026-10-25

**Date:** 2026-10-25 (Sun — in-cadence weekly catch-up; first Morpho daily, new topic)
**Prompt:** [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md) v1.00 bootstrap → **v1.01** ([patch](./PROMPT-UPGRADE-2026-10-25.md))
**Method:**
- 14 AutoResearch queries plus primary fetches (Morpho blog index, *The Morpho Effect: September 2026*, *The Next Phase of Vaults*, TokenPost originals).
- **Live `api.morpho.org/graphql`** queries: `chains`, `morphoBlues`, top markets by borrow on Base / Arbitrum / Robinhood Chain / Arc, and the `listed` flag.
- **Live RPC**: `eth_getCode` on Arbitrum / OP / Base, and `balanceOf(singleton)` on Arbitrum.
- Repo greps across 8 product repos.

Prior Morpho coverage lived in other topics (see [topic README](../README.md#cross-references)).

---

## 1. Context

- Morpho Blue is our default **0-fee flashloan lender** (rollover-skill on Base / Arbitrum / Robinhood Chain, many rounds in `.nim/lessons.jsonl`) and a read target for n-payment's `MorphoBlueAdapter` (v0.31, read-only: market/position + liquidation logs).
- Morpho Midnight (fixed-rate, offer book) launched **2026-07-21** on Base ([The Block](https://theblock.co/news/defi/2026-07-21-morpho-midnight-fixed-rate-lending-protocol-base-onchain-credit-markets-409062)). Morpho says it is a complement to Blue, not "V2".

## 2. Signals — 3 KILLER

### 🚨🚨 1. Morpho is now the embedded credit backend for fintech, and the API shows where the size really is
- **Primary (Morpho Effect Sept 2026):**
  - deposits >$15B mid-September, **>$17B** at writing;
  - Coinbase Lend >$500M; Robinhood Earn >$500M; **Robinhood Chain $1B deposits in 3 months**;
  - **Arc** $220M on day one → >$500M; Digital Asset Borrow via Circle Mint ~$200M borrowed in under 2 weeks;
  - Coinbase tokenized-stock loans live on Blue + Midnight; Turnkey embedded-earn API; OUSD lending coming on Tempo;
  - >30 curators and >$11B in curated vaults (Steakhouse >$2.3B, Sentora >$1B, Bitwise's first vault). ([blog](https://morpho.org/blog/the-morpho-effect-september-2026))
- **Oct 7–8:** Ledger Crypto Loan routes wrapped-BTC → USDC/USDT loans through Morpho markets ([CMC](https://coinmarketcap.com/top-stories/6ac7952ddd67e817b90f64ba/)).
- **Oct 22:** Robinhood Stock Tokens (NVDA, SPCX, SPY) became collateral for USDG loans on Robinhood Chain. LLTVs are 62.5% (NVDA/SPCX) and 77% (SPY). Non-US only, with curator-set controls ([The Defiant](https://thedefiant.io/news/defi/morpho-opens-robinhood-stock-tokens-to-stablecoin-borrowing), [TokenPost](https://www.tokenpost.com/news/investing/38651)).
- **Live API check (Rule #04):**
  - The largest **listed NVDA/USDG market holds ~$50.4K borrowed** against ~$97.5K collateral.
  - Robinhood Chain's top listed markets are **USDe/USDG $322.4M** and **syrupUSDG/USDG $119.5M**, so the "$484M loans on Robinhood Chain" headline is stablecoin carry, not stock-backed credit.
  - Arc's top market is cirBTC/USDC at **$178.4M borrowed** (93.8% util, 3.71% APY), matching the Circle Mint borrow figure.
- **Oct 23:** Morpho says Midnight deposits topped **$100M** ([TokenPost](https://tokenpost.com/news/technology/39529), Morpho-sourced, not independently verified; ~$30M in September). Morpho also took **$3.0B of the $4.8B (62.5%)** 90-day rise in DeFi stablecoin TVL ([TokenPost](https://tokenpost.com/news/investing/39389), data source unnamed).

### 🚨 2. The live API exposes two traps that break naive Morpho tooling, and one hits our code
- **Per-chain singleton addresses.** `morphoBlues` returns 14 deployments. `0xBBBB…EFFCb` is the singleton only on **Ethereum and Base**; Arbitrum is `0x6c24…8F5e`, Robinhood `0x9D53…1010`, Arc `0x34CD…7fCD`, OP `0xce95…F92`, and so on. `eth_getCode(0xBBBB…)` returns **0 bytes on Arbitrum and OP** (15,623 bytes on Base).
  - **Our-code impact (verified):** n-payment `src/research/adapters/morpho.ts` hardcodes `MORPHO_BLUE_ADDRESS = 0xBBBB…` for every chain, yet `RESEARCH_SUPPORTED_CHAINS` includes `arbitrum-one` and `optimism-mainnet`. Position reads there fail closed (`LiveRpcCallFailedError`). `fetchRecentLiquidationEvents` → `getLogs` on a codeless address **returns `[]` with no error**, so it **silently reports "no liquidations"** on Arbitrum/OP.
  - rollover-skill is correct per chain (Base `0xBBBB`, Arbitrum `0x6c24`, Robinhood `0x9D53`, chain-switched in `EvmRealLender.t.sol`).
  - openx-rollover's `scripts/local-graph-node.ts` mock fixture labels `morpho-blue-arbitrum` with the Ethereum/Base address and a wstETH/USDC market at 91.5% LLTV / $55.5M debt. Live Arbitrum wstETH/USDC is **86% LLTV, ~$1.0M borrowed** (fixture drift; mock only).
- **Unlisted markets pollute rankings.** Base top-5 by borrow includes **≥3 `listed:false` HERMES/USDC markets** (98% LLTV, 100% util, ~298,000% APY), together **≥$537M** of "borrow". Filtered to `listed:true`, Base's top 3 are cbBTC/USDC **$1,609.8M** (89.9% util, 5.04% APY), USDe/USDC $339.6M, WETH $96.5M.
- **Schema drift:** `Market.uniqueKey` is gone and the field is now `marketId`. New fields: `badDebt`, `realizedBadDebt`, `preLiquidations`, `supplyingVaultV2s`. No product repo uses `uniqueKey` (grep verified), so nothing broke.

### 🚨 3. Zero-fee flashloan caps on Arbitrum are small. That matters for every rollover/flashloan route
- `balanceOf(0x6c24…8F5e)` on Arbitrum (live): **181.50 WETH · 746,661 USDC · 231,769 USDT0 · 72.18 WBTC**. Morpho's `flashLoan` can lend the singleton's whole token balance (collateral included), so these are the **hard per-token caps** for 0-fee Arbitrum flashloans today.
- Arbitrum listed markets are thin: syrupUSDG/USDG $74.7M is the only large one; WBTC/USDC is $1.7M and wstETH/USDC $1.0M.
- *Implication:* USDC routes above ~$747K on Arbitrum must fall back to Aave V3 (5 bps; see [Aave daily](../../aave/2026-10-25-daily/00-tldr.md)) or Balancer. The 45–60 WETH tiers in recent rounds fit comfortably under the 181.5 WETH cap.

## 3. Sustained / awareness
- 🟡 **Fee switch still off.** `fee = 0` on every sampled market across 4 chains (live). DefiLlama shows 30d fees $21.55M and protocol revenue $0. Proposal threshold is 500k MORPHO; no 2026 activation proposal was found.
- 🟡 **Curator/collateral risk baseline:** Resolv exploit (March, 15 of ~500 vaults exposed, long-tail collateral) and AlphaUSDC Delta V2 (June, ~$18M after the msY −85% collapse; the curator had dropped collateral verification) ([KuCoin](https://www.kucoin.com/news/flash/morpho-blue-vault-loses-18m-as-msy-token-collapses-85)). Neither was a core-contract bug.
- 🟡 **Vaults V2:** the Sept recap frames noncustodial vaults (timelocks, Sentinel/Guardian cancel, in-kind redemptions, immutable) against discretionary vaults ([The Next Phase of Vaults](https://morpho.org/blog/the-next-phase-of-vaults)). Deployment chains are unconfirmed.
- 🟢 Standard Chartered set a $60 long-term MORPHO target (Oct 4). Apollo is buying up to 90M MORPHO over 48 months (announced Feb 13).
- 🟢 Featherlend vaults on Polygon (tokenized Brazilian bonds, Oct 3). Zama is launching 16 confidential vaults. Morpho hired Brian Foster (ex-Coinbase institutional) to lead global growth.
- 🟢 No official Morpho MCP/agent server was found. mcp.so lists third-party "Morpho API MCP" servers.

## 4. Metrics (baseline)

| Metric | Today | Scope / tier |
|---|---|---|
| Morpho deposits | >$17B | self-reported (Sept recap) |
| DefiLlama morpho-v1 TVL | ~$11.04B (+13.2% 30d); Oct 5: $11.48B TVL / $5.61B active loans | DefiLlama, excludes borrows |
| 30d fees / protocol revenue | $21.55M / $0 | DefiLlama |
| Base cbBTC/USDC (listed) | $1,609.8M borrow · 89.9% util · 5.04% APY · 86% LLTV | **live API** |
| Arc cirBTC/USDC | $178.4M borrow · 93.8% util | **live API** |
| Robinhood NVDA/USDG (largest listed) | ~$50.4K borrow | **live API** |
| Robinhood USDe/USDG | $322.4M borrow | **live API** |
| Arbitrum flashloan caps | 181.50 WETH / 746,661 USDC / 231,769 USDT0 / 72.18 WBTC | **live RPC** |
| Midnight deposits | >$100M | Morpho-said (Oct 23) |
| Chains served by API | 14 | **live API** |
| Unlisted borrow in Base top-5 | ≥$537M (HERMES) | **live API** |

## 5. Latest tech stack

| Layer | Component | State |
|---|---|---|
| Core | **Morpho Blue**: immutable singleton, isolated markets (loan, collateral, oracle, IRM, LLTV), 0-fee `flashLoan`, pre-liquidations | 14 chains |
| Fixed-rate | **Morpho Midnight**: offer book (intents, capital drawn only when an offer is taken), fixed rate + maturity; **P2P Orders** | Base, Ethereum; P2P also Arc + Robinhood Chain |
| Allocation | **Vaults V1 (MetaMorpho) / V2**: curator + Sentinel/Guardian roles, timelocks, in-kind redemptions | >$11B curated, >30 curators |
| Distribution | Coinbase Lend/Borrow, Robinhood Earn, Ledger Crypto Loan, Circle Mint borrow, Turnkey earn API, Markets App | live |
| Data / dev | GraphQL `api.morpho.org` (`marketId`, `listed`, `badDebt`, `preLiquidations`, `supplyingVaultV2s`), SDKs on GitHub | live |
| Privacy | Zama confidential vaults | rolling out |

## 6. Trending use cases
1. **Fintech-embedded BTC/ETH-backed loans** (Coinbase, Ledger), variable on Blue and now fixed on Midnight.
2. **Stablecoin yield accounts** funded by stablecoin-carry borrowers (Robinhood Earn, Coinbase Lend, Turnkey).
3. **Tokenized-equity collateral** (Coinbase stocks on Base; Robinhood NVDA/SPCX/SPY). Headline-heavy, still tiny on-chain.
4. **Institutional credit on Arc** (Circle Mint Digital Asset Borrow).
5. **0-fee flashloan-funded refinancing and arbitrage**, capped by per-chain singleton balances.

## 7. Feature highlights for builders
- `listed`, `badDebt`, `realizedBadDebt`, and `warnings` on `Market` make an agent-side risk filter trivial. Use them.
- `preLiquidations` exists per market, giving a softer liquidation path that agents can surface to borrowers.
- Midnight's offer book lets an agent quote and lock a fixed rate and maturity, which is a natural "rollover" target.

## Locked sentence

*"Morpho has become the invisible credit engine behind Coinbase, Robinhood, Ledger and Circle — >$17B in deposits, a fixed-rate Midnight book past $100M — but its own live API shows the headlines need checking: Robinhood's stock-token markets hold about $50K of loans inside a '$484M' chain figure, unlisted 98%-LLTV markets crowd Base's top-five, and the famous 0xBBBB singleton exists only on Ethereum and Base, a fact our own n-payment adapter gets wrong on Arbitrum, where 0-fee flashloans are capped at about $747K USDC and 181 WETH."*
