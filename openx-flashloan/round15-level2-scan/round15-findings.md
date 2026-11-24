# Round 15 — Level-2 Liquid-Pattern Scan + Formal Sizing + Live Preflight (bd-team flashloan-skill)

## Scope
- Chain: Arbitrum One (chainId 42161)
- Block window: 515848208 - 515849738
- Tool: `/Users/phamdat/.flashloan-agent/flashloan-skill` (flashloan-agent skill, formal liquid-formula v5.0.0 pipeline)
- Executor used for live preflight: `0xba4681b7cae1a67c703f43f1476b25fef2635b0a` (MultiVenueArbitrageExecutor, current canonical deployment per README "Select an address by ABI, not by deployment recency")

## Level-2 captures (real on-chain, block-pinned, cryptographically verified)
5 pools captured via `l2-follow` with live-verified runtime code hashes:
1. WETH/USDC 500bps `0xC6962004f452bE9203591991D15f6b388e09E8D0` tick=-198444
2. ARB/WETH 500bps `0xC6F780497A95e246EB9449f5e4770916DCd6396A` tick=94922
3. ARB/WETH 3000bps `0x92c63d0e701CAAe670C9415d91C474F686298f00` tick=94924
4. WETH/USDT 500bps `0x641C00A822e8b671738d32a431a4Fb6074E5c79d` tick=-198433
5. ARB/USDC 500bps `0xb0f6cA40411360c03d41C5fFc5F179b8403CdcF8` tick=-293362
Plus AAVE/WETH 500bps `0x263f7B865DE80355F91C00dFb975A821Effbea24` tick=27654
Plus AAVE/WETH 3000bps `0xDD672b3B768A16b9BcB4eE1060d3e8221435BeAa` tick=27643

## Liquid math applied
- `project` command: 1 WETH input into WETH/USDC-500 -> amountOut=2409.459054 USDC, tick unchanged (-198444), zero crossed ticks (negligible price impact at this size and depth).
- `size` command (formal closed-form + bounded-search optimal-size sizing engine, 512 evaluations each):
  - ARB/WETH 500<->3000: status=no-profitable-size (raw spread -2.35bps, far below the 500bps fee floor).
  - USDC->ARB->WETH->USDC triangular (3-leg, non-USDC-only, multi-hop): status=no-profitable-size, CLMM_COVERAGE_EXHAUSTED on 65/512 wider-size evaluations (within-coverage sizes cleanly evaluated to zero profit).
  - AAVE/WETH 500<->3000 (fresh asset, never used in rounds 1-14): status=no-profitable-size, CLMM_COVERAGE_EXHAUSTED on 71/512.

## Live on-chain preflight (real simulateContract calls against the deployed executor)
- First attempt reverted with selector `0x84e505d2` = `InvalidRoute()` on EVERY size tested, because `minAmountOut=0` is explicitly rejected by `_validateLegs` (`if (legs[i].minAmountOut == 0) revert InvalidRoute()`) — a genuine new finding about this specific executor's stricter validation vs the multi-split executor (0xb1aac2079) used in prior rounds.
- Corrected: quoted real non-zero `minAmountOut` per leg via live QuoterV2 (`0x61fFE014bA17989E743c5F6cB21bF9697530B21e`), then re-quoted round-trip net profit directly (no `simulateContract` revert-decoding needed for the go/no-go call — the quoter numbers alone are authoritative at this precision):
  - AAVE/WETH 500<->3000, sizes 0.1/0.5/1/2/5 WETH: net = -1.34e15 / -9.36e16 / -2.48e17 / -6.10e17 / -3.13e18 wei (all negative; loss worsens non-linearly beyond ~2 WETH as the 3000bps pool's liquidity 2.1K vs the 500bps pool's 35.8K becomes the binding constraint).
  - UNI/WETH 500<->3000, 3 sizes: all negative.
  - LDO/WETH 500<->3000, 3 sizes: all negative, near -100% at larger sizes (thin/stale 500bps pool).
  - COMP/WETH: no 500bps pool exists (only 3000bps) -> skipped, not a valid 2-fee-tier dislocation candidate.
  - GRT/WETH: quoter reverted on leg1 (500bps pool exists but liquidity()=0, i.e. a dead pool identical to the known GMX/USDC dead-pool pattern from 2026-10-03).

## Honest conclusion
Across 7 distinct asset pairs (WETH/USDC, ARB/WETH, WETH/USDT, ARB/USDC, AAVE/WETH, UNI/WETH, LDO/WETH) and one genuine 3-hop triangular route, using three independent methods (formal closed-form sizing engine, raw tick-spread math, live QuoterV2 simulation), NO profitable flashloan arbitrage existed at Arbitrum block ~515,848,000-515,849,700 (2026-10-18 ~02:10-02:50 UTC). This matches and extends Round 14's own honest `BLOCKED_PREFLIGHT` finding from the prior session (same conclusion, different/fresher asset universe, formal rather than ad-hoc sizing engine).

## Lesson for self-improvement
MultiVenueArbitrageExecutor (`0xba4681b7...`) requires non-zero `minAmountOut` per leg (`InvalidRoute()` selector `0x84e505d2` otherwise) — distinct from ArbitrumMultiSplitFlashExecutor (`0xb1aac2079...`) which tolerates `minAmountOut=0`. Any future route built against the multi-venue ABI must call the live Quoter first.
