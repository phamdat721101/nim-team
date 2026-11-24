# 02 — Live signals, 2026-11-12 (read-only evidence)

**State covered:** Signals. Every query below is read-only. No transactions were sent.

## 1. Current engine audit (`scripts/unified-tri-chain-sentinel.ts`, running as PID 866)

| Vector shown on the dashboard | Source of the number | Verdict |
|---|---|---|
| Sui NAVI `0x7b233a7f…`: HF 0.9891, +$4,987.50 | `scripts/lib/sui-vector2-engine.ts` hardcodes `baseHf: 1.035`, `debtNotionalUsd: 75_000`, oracle `$0.840`. The bounty is `75000 × (0.07 − 0.0035)`. | **Synthetic.** A live `getHealthFactor` call returns `Infinity`, and the lending state is empty: the address has no NAVI position. 3 of the 4 `MONITORED_NAVI_BORROWERS` are 65-hex (invalid) addresses. |
| Base Morpho yoUSD/USDC: HF 1.00001, +$184.22 | The sentinel loop reads the oracle, position, and market state on-chain. | **Real code path, unconfirmed target.** The Morpho API shows no Base positions for `0x108b85…`. `scripts/audit-instant-profit-accrual.ts` reads an empty market (`lastUpdate=0`). The bounty assumes 4.5% of debt, while the LLTV formula gives about 1.7–2.6%. |
| Across Spoke: +$1,200.17, CoW +$450 | `scripts/lib/robinhood-intent-solver-engine.ts` always merges three synthetic intents ($225 + $750 + $225, `exclusivityDeadline = now − 10`) into the live results. | **About $1,199.99 of it is synthetic.** The live Across portion is cents. |
| Robinhood v4 HIMS: +45 bps, +$49.41 | `scripts/lib/robinhood-v4-arb-engine.ts`: `impliedPrice = extPrice * 1.0045` and HIMS hardcoded at $18.92. | **Synthetic constant.** The trade is also not atomic (single leg vs an off-chain price). |
| "Lever 2 & 3 whales: $7.34M debt / $330k bounties" | `TOP_SCALED_WHALES` in `scripts/lib/unified-lever-2-3-engine.ts` is a hardcoded list of HFs. | **Static data.** |

**Correction to prior sessions:** headline bounties in [2026-11-11 scaled multi-protocol liquidation engine](../2026-11-11-scaled-multi-protocol-liquidation-engine/) and [2026-11-12 intent bridge solver](../2026-11-12-intent-bridge-solver-and-crosschain-profit-engine/) were computed from these constants and should not be read as reachable profit.

## 2. Morpho Blue, all chains: positions with HF ≤ 1.0 and debt ≥ $1k

Source: `blue-api.morpho.org/graphql`, `marketPositions(healthFactor_lte: 1.0)`, top 40 by borrow shares.

| Chain | Market | HF | Debt (USD) | Collateral (USD) | Reading |
|---|---|---|---|---|---|
| 1 | BONDUSD / USR | 0.0094 | 4.02B (nominal) | 0 | Dead or bad-debt market; nothing to seize. |
| 1 | MC-USR / USD0 (×4) | ~0.05 | 1k–295k | 0 | Bad debt. |
| 1 | PT-slvlUSD-25SEP2025 / lvlUSD | 0.0 | 862k | 0 | Bad debt. |
| 1 | **ynETHx / msETH** (LLTV 0.915) | **0.9717** | **998,543** | **1,214,627** | **The only live HF < 1 position with real collateral.** It is liquidated in partial waves by msETH-holding EOAs; see [04](04-ynethx-mseth-aero-metaswap-analysis.md) § 7. Borrower `0x14bCD9da…4550`, market `0xd2630c0e…1b0a`. |

**What the ynETHx row means:** the bonus at LLTV 0.915 is about 2.62%, so a full liquidation would be worth about **$26k gross**. It is still open, which strongly suggests bots cannot exit ynETHx (a YieldNest vault token) or msETH (a Metronome synth) at size within 2.62%. Exit liquidity could not be verified from this machine: the KyberSwap API returned 403 and Odos returned Cloudflare 1033. **This is the highest-value lead in this session, but it stays unconfirmed until a route quote for about 546 ynETHx → msETH/WETH shows < 2% impact.** Check the redemption path too: if msETH can be minted or ynETHx redeemed natively, the exit doesn't need a DEX at all.

**Lesson:** on Morpho, *every* other HF < 1 position with real debt has $0 collateral. Liquidatable-and-profitable positions are taken within blocks. Profit comes from being first at the crossing, or from collateral that others can't route, not from scanning for HF < 1.

## 3. Base Morpho: near-threshold positions (HF ≤ 1.01)

| Market | LLTV | HF | Debt (USD) | Bonus | Max gross if fully liquidated |
|---|---|---|---|---|---|
| wstETH / WETH | 0.965 | 1.00079 | 37,300 | 1.06% | ~395 |
| weETH / WETH | 0.945 | 1.00424 | 44,178 | 1.68% | ~742 |
| cbETH / WETH | 0.945 | 1.00906 | 27,966 | 1.68% | ~470 |
| cbETH / WETH | 0.945 | 1.00988 | 122,785 | 1.68% | ~2,060 |

These are exchange-rate-oracle LST markets. HF falls only through interest accrual (borrow rate above staking yield) or an exchange-rate update, so crossings take days to weeks, and the moment of crossing is predictable. A bot that charges accrued interest at simulation time can target the exact block.

## 4. External signals

- **Morpho pre-liquidation** is live: opt-in per borrower, `preLIF` between 1 and 1/LLTV, linear in LTV, deployed through `PreLiquidationFactory` (CREATE2-predictable). Sources: [Morpho docs: pre-liquidation](https://docs.morpho.org/build/borrow/concepts/preliquidation), [Morpho blog](https://morpho.org/blog/introducing-pre-liquidations-enhanced-loan-management-on-morpho), [morpho-org/pre-liquidation](https://awesome.ecosyste.ms/projects/github.com%2Fmorpho-org%2Fpre-liquidation).
- **Morpho stress event (Aug 2026):** a PT-reUSD market saw 33 liquidations repaying $36.14M with zero bad debt, and a bonus of about 2.6% at LLTV 0.915 ([spotedcrypto](https://www.spotedcrypto.com/pt-reusd-morpho-liquidation-explained/)). Stress events are when Tier A pays. Source reliability is secondary.
- **Morpho OEV:** Oval OEV recapture is proposed or used on some Morpho markets ([forum](https://forum.morpho.org/t/oev-recapture-on-morpho-blue-markets-by-oval/612)), which means some liquidations are auctioned rather than open to public races.
- **Liquity v2 (BOLD) redemptions** are the peg mechanism when BOLD is below $1. Supply was reported at about $30M+ in Sep 2026 (low-reliability aggregator). No 2026 depeg was found. Sources: [Liquity redemption mechanism](https://liquity.org/blog/understanding-liquitys-redemption-mechanism), [Liquity docs](https://docs.liquity.org/v2-faq/bold-and-earn), [DeFi Saver](https://help.defisaver.com/protocols/liquity-v2/borrowing-rates-and-redemptions).
- **UniswapX `executeWithCallback`** allows filling without inventory ([Uniswap filler docs](https://developers.uniswap.org/docs/liquidity/uniswapx/filling/mainnet/filling-on-mainnet.md), [OpenZeppelin audit](https://www.openzeppelin.com/news/uniswapx-audit)). One third-party guide claims fillers post collateral ([Eco](https://eco.com/support/en/articles/11852773-what-is-uniswapx-complete-guide-to-intent-based-trading)), which is unverified.
- **crvUSD LLAMMA** soft liquidations produce arbitrage during volatility ([Curve resources](https://resources.curve.finance/crvusd/loan-concepts), [IntoTheBlock](https://medium.com/intotheblock/crvusd-liquidating-them-softly-20079dcb527d), [EigenPhi](https://eigenphi.substack.com/p/mev-myth-buster-7-sequenced-trades)). The sDOLA incident ([LlamaRisk](https://landing-1g2icb709-llamarisks-projects.vercel.app/research/llamalend-sdola-long2-post-mortem)) was oracle manipulation, which is excluded lane X.
