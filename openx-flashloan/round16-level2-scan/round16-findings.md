# Round 16 — Fresh-Asset Level-2 Scan + Formal Sizing + Live On-Chain Preflight (bd-team flashloan-skill)

## Scope
- Chain: Arbitrum One (chainId 42161)
- Block window: 515851984 - 515853172
- Tool: /Users/phamdat/.flashloan-agent/flashloan-skill
- Executor: 0xba4681b7cae1a67c703f43f1476b25fef2635b0a (MultiVenueArbitrageExecutor)
- Assets explicitly excluded (used in rounds 1-15): ARB, ASTEROID, BAL, bCOIN, bCSPX, bIB01, bNVDA, Cashcat, cbBTC, CRV, DAI, FRAX, GMX, GRT, JONES, LINK, MAGIC, PENDLE, rAAPL, rCRCL, RDNT, RDPX, rHOOD, rSPCX, SUSHI, UNI, USDY, USFR, WBTC(as sole subject, but reusable as quote leg), weETH, wstETH, AAVE, LDO, COMP

## Fresh assets discovered and used this round
- TBTC (0x6c84a8f1c29108F47a79964b5Fe888D4f4D0dE40) -- never used in rounds 1-15
- GNS (0x18c11FD286C5EC11c3b683Caa813B77f5163A122) -- checked, 500bps side near-dead (0.0000382 WETH)
- STG (0x6694340fc020c5E6B96567843da2df01b2CE1eb6) -- checked, near-total-loss on round-trip

## Level-2 captures (real on-chain)
TBTC/WETH-500 (0xCb198a55e2a88841E855bE4EAcaad99422416b33) tick=35226, liquidity=63111746297846132948
TBTC/WETH-3000 (0x8Edc542B6dAbB7e01704a9fed5B40A3F6638b689) tick=35244, liquidity=3781132450845403304
l2-follow: {"frames":2,"records":2,"rejected":0} -- clean first-attempt capture, correctly applying round15's word-range lesson.

## Liquid math + formal sizing (closed-form + 512-eval bounded search)
- TBTC/WETH 500<->3000: status=no-profitable-size, CLMM_COVERAGE_EXHAUSTED on 315/512 (confirmed irrelevant: raw spread -17.52bps vs 3500bps fee hurdle, 200x hopeless, no widening needed).

## Genuinely new routes tested (multi-asset, multi-pool, not USDC-only, multi-hop)
1. Reverse WETH->TBTC(3000)->WETH(500): net -0.76% at 0.1 WETH, worsening with size (all negative).
2. WETH->STG(3000)->WETH(500): near -98.6% loss (STG 500bps pool effectively dead).
3. TBTC/WBTC direct pools discovered: 100bps (0.389 WBTC depth, ~$43K), 500bps (1.924 WBTC depth, ~$212K), 3000bps (dead, 0.00000002 WBTC).
4. TBTC/WBTC round-trip 500<->100bps, dense sampled 100K-20M sat: monotonically negative, -0.078% to -0.086%, raw spread only 1.42bps vs 600bps fee hurdle.
5. TBTC/WBTC 50/50 split across both directions simultaneously (genuine multi-pool split route): still negative (-0.070% to -0.095%), marginal improvement over single-direction but does not close the gap.
6. Triangular WBTC->TBTC(500)->WETH(500)->WBTC(500): negative and worse than 2-hop (-0.24% to -1.07%), 1500bps combined fee hurdle vs 1.4bps raw spread.

## Live on-chain preflight (real simulateContract against deployed executor, dynamic sizes, >$100k attempted)
- Correct struct discovered via ABI introspection: route={aaveProvider, flashAsset, flashAmount, legs[], minProfit, deadline}; leg={venueVersion, root, pool, tokenIn, tokenOut, minAmountOut, fee, sqrtPriceLimitX96, tickSpacing, hooks, hookData}.
- venueVersion constants: V2=2, V3=3, V4=4, ALGEBRA=5 (corrects a wrong guess of V3=2 from an earlier draft).
- aaveProvider=0xa97684ead0e402dC232d5A977953DF7ECBaB3CDb (Aave V3 Arbitrum PoolAddressesProvider) confirmed trusted on this executor (non-zero trustedAaveProviderCodeHash).
- root=0x1F98431c8aD98523631AE4a59f267346ea31F984 (Uniswap V3 Factory) confirmed trusted (non-zero trustedV3FactoryCodeHash).
- NEW LESSON: sqrtPriceLimitX96 must be set to the directional Uniswap V3 sentinel (MIN_SQRT_RATIO+1=4295128740 for zeroForOne swaps, MAX_SQRT_RATIO-1 otherwise), NOT 0 -- else the underlying pool-level swap() reverts with the built-in "SPL" string before the executor's own checks ever run.
- After fixing sqrtPriceLimitX96, every attempted size (12M, 15M, 20M, 130M sat WBTC, spanning ~$9.8K to ~$106K, dynamic not fixed) on both route directions reverted with the contract's own custom error Unprofitable() (selector 0x0b4cb199, decoded via brute-force toFunctionSelector against the contract's declared error list) -- correctly matching the off-chain QuoterV2's honest negative-profit prediction.
- Zero capital lost. Zero broadcasts sent. Preflight shield worked correctly on a second, independent revert class (Unprofitable, distinct from round 15's InvalidRoute/minAmountOut class).

## Honest conclusion
Across 3 fresh assets (TBTC, GNS, STG) never used in rounds 1-15, 6 distinct route types (2-hop single both directions, 2-hop multi-pool split, 3-hop triangular, direct cross-fee-tier, and WETH-denominated reverse), and both off-chain (QuoterV2 dense sampling) and on-chain (live simulateContract against the real deployed executor at dynamic sizes spanning $9.8K-$106K) verification methods, NO profitable flashloan trade existed at Arbitrum block ~515,851,984-515,853,172 (2026-10-18 ~02:55-03:00 UTC). This extends rounds 14 and 15's own honest negative findings with a third independent session, now also confirming the executor's Unprofitable() guard works correctly as a second distinct safety-net revert class beyond InvalidRoute().

## New reusable lesson for self-improvement
MultiVenueArbitrageExecutor.executeArbitrage requires sqrtPriceLimitX96 set to the correct directional Uniswap V3 sentinel per leg (MIN_SQRT_RATIO+1 / MAX_SQRT_RATIO-1 depending on zeroForOne), not 0 -- a calldata-construction prerequisite distinct from, and in addition to, round 15's minAmountOut!=0 requirement. Once both are satisfied, Unprofitable() (0x0b4cb199) is the contract's own authoritative go/no-go signal and matches QuoterV2 predictions exactly.
