# TL;DR — why the engine finds no profit, and what a stock flashloan arb needs

**Window analysed:** `scripts/logs/fast-multi-sentinel.log` and `us-equity-open-sniper.log` for 2026-11-17 00:00 to 13:40 UTC, plus on-chain checks at about 13:40 UTC (Base, Robinhood 4663).

1. **The liquidation lane is not missing trades. It is retrying 7 positions that cannot be profitable.** In 2,107 log lines today there were 453 Base simulation aborts and 9 Arbitrum aborts. Every one of them came from the same 7 borrowers, retried every 10 minutes. There were 0 broadcasts.
2. **Two of the causes are engine bugs.**
   - The executor call hardcodes `sellVenue: 0, dexPoolFee: 100` (`scripts/fast-multicall-evm-sentinel.ts:476-486`). The correctly routed `liquidationParams` object is built and never used.
   - The contract's `_swap` can only do a single hop to USDC, on Uniswap v3 or Aerodrome v2 (`contracts/src/BaseFlashLoanLiquidationExecutor.sol:341`). wbCOIN, WXRWA1 and COPS have no Uniswap v3 USDC pool at all. KTA's 0.01% pool holds $0.00003 of USDC.
3. **Fixing the routing would still lose money.** The KTA and TOSHI market oracles price collateral 37–46% above DEX.
   - Repaying $1,298.53 of KTA debt seizes collateral that sells for **$937.45** via Aero KTA→WETH→USDC.
   - Repaying $199.36 of TOSHI debt seizes collateral that sells for **$156.03** via Uniswap v3 1%→0.05%.
   - "HF < 1" here is an oracle artefact. Nobody else liquidates these positions for the same reason.
4. **The stock lane has gaps, but too few, too small and too short-lived for a poller.** A replay of 2,831 SPY swaps (~8.8 h) across the four Robinhood v4 SPY pools found **21 net-of-fee windows**. The best was **+3.42 bps** (about $1 on $3k). The **median lifetime was 1 block (~0.11 s)**, and 10+ bot contracts closed them. The sniper's tick takes 16–27 s. Both scanner calls also swallow errors with an empty `catch {}`, and the "actionable" branch has no execution code.
5. **Stock-collateral liquidations are the real stock + flashloan profit, but they are event-driven.**
   - Live on-chain, the closest large Robinhood loan is NVDA, $380k debt at HF 1.205. It needs a **17% drop** to become liquidatable, for a bonus of about $48k at LIF 1.127.
   - GOOGL $7.5k needs an 11.7% drop. The 51 stock loans hold $1.79M of debt in total.
   - The profit comes from gap days (earnings, macro) and needs an executor that can sell the stock token on Robinhood v4 with enough depth.

**Verdict:** "No potential" is the correct reading of the market. The engine needs two things:
- (a) A DEX-quote profitability gate before simulation, to stop zombie retries.
- (b) A redesign of the stock-arb lane. Either react to the sequencer feed with sub-block latency, or drop atomic cross-pool arb and keep only the gap-day liquidation lane.

The +$3.21/day and +$20.76/day projections in the earlier [2026-11-17 running-jobs session](../2026-11-17-running-jobs-instant-profit-simulation/README.md) are not supported by this data.
