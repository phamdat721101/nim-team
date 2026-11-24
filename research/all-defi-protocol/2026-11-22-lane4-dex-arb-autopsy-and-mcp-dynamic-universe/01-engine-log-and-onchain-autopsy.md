# 01 — Engine log + on-chain autopsy (Nov 21 00:00Z → Nov 22 02:54Z)

**Window:** 30,903 log lines from `scripts/logs/unified-alpha-engine.log`. The engine is live as PID 3623 and restarted at 02:42:34Z on Nov 22.
**Prior grounding:** [Nov 21 cascade autopsy](../2026-11-21-live-cascade-engine-autopsy-and-zero-capital-fill-paths/README.md) and [Nov 19 forensics](../2026-11-19-engine-run-log-forensics-and-profit-path/README.md). Those sessions already called lane-4 "opps" phantom (file 09 there). This session checks that claim against real broadcasts.

## 1. Uptime

| Window (UTC) | State |
|---|---|
| Nov 21 00:09 → 12:21 | About 35 gaps of 2–72 min. The gaps fall on a ~16-minute DarkWake cadence, which means the host was asleep. |
| Nov 21 12:21 → 17:06 | Awake |
| Nov 21 17:06 → Nov 22 02:41 | **9 h 35 min gap.** The host was asleep. |
| Nov 22 02:42 → now | Awake |

Uptime is still the biggest problem, as noted in [[project-sentinel-host-sleep]].

## 2. Funnel by lane (Nov 21 → now)

| Lane | Detected | Sim result | Broadcast | Landed P&L |
|---|---|---|---|---|
| EVM liquidations (Base Morpho, Arb Aave, Arb Morpho) | 10,499 "INSOLVENCY DETECTED" lines covering 1,559 unique (target, asset) pairs | 6,461 SIM REVERT | 0 | $0 |
| Relayer / CoW | 4,143 ingested, 872 netting matches | — | 0 fills | $0 |
| UniswapX | 24 exclusive-window lines | 7 sim reverts | 0 | $0 |
| **Lane 4 DEX arb** | **7,629 OPP DETECTED** | 799 reverts (`InsufficientProfit(0,1)`), 23 passed | **18 (Arbitrum only)** | **−$0.22** |

### Liquidation SIM REVERT breakdown

| Count | Revert |
|---|---|
| 3,119 | Base Morpho cbBTC/USDC. Many are `position is healthy`: the detection comes from a trigger-price estimate and the position is not actually liquidatable on-chain. |
| 2,628 | Arb Aave WETH/USDC + wstETH/USDC with selector `0x3653732b` = **`SpecifiedCurrencyNotBorrowedByUser()`**. |
| ~300 | Arb Morpho wstUSR, xUSD and PT markets. These are zombies or bad debt, as found earlier. |

The `0x3653732b` revert is new and is not yet explained.
- The registry's `loanToken` is correct. I checked a sample of 50 Arb Aave rows against the variable-debt-token `balanceOf`, and 49 of 50 hold debt in the registered asset.
- So the cause is somewhere in how the executor builds the call, for example the debt amount or the token it repays.
- **Open item:** decode one simulation trace with `cast run`, or use an `eth_call` with state override.

## 3. Lane 4: what actually happened on-chain

All 18 broadcasts were `ArbitrumMultiSplitFlashExecutor` `0xb1aA…D60f`, flash size **15 USDC**, on WETH/USDC with Uni v3 fee-100 `0x6f38e8…` against Pancake v3 fee-100 `0x7fCDC3…`. Evidence: [`evidence/lane4-receipts.txt`](evidence/lane4-receipts.txt), produced by [`evidence/lane4-receipts-pnl.py`](evidence/lane4-receipts-pnl.py).

| Metric | Value |
|---|---|
| Success / revert | 13 / 5 |
| USDC gained (operator + executor) | +$0.0318 |
| Gas paid | 0.0001488 ETH = **$0.248**, using Chainlink ETH/USD $1,666.65 |
| **Net** | **−$0.216** (about −$0.012 per tx) |

The best winning tx made +$0.0058, against about $0.014 of gas per tx. **No trade in this lane can cover gas at a $15 size.**

## 4. Why "+3 to +8 bps net" is a phantom (exact QuoterV2 round trips at the current block)

Evidence: [`evidence/engine-pairs-roundtrip.py`](evidence/engine-pairs-roundtrip.py).

| Pair (the engine's venues) | $15 | $1,000 | $10,000 |
|---|---|---|---|
| WETH/USDC fee-100, Pcs→Uni | −4.4 bps | −305 bps | −7,339 bps |
| WETH/USDC fee-100, Uni→Pcs | −9.3 bps | −179 bps | −1,973 bps |
| ARB/USDC fee-500, Uni→Pcs | −51 bps | −1,901 bps | −7,447 bps |
| ARB/USDC fee-500, Pcs→Uni | −74 bps | −456 bps | −2,054 bps |

**Root cause:** `dex-arbitrage-scanner.ts` compares **mid ticks** of thin side pools and reads the tick gap as edge.
- Arbitrum's real WETH/USDC depth is in the Uni fee-500 pool `0xC6962004…`, not in the fee-100 pools.
- A wide tick gap between two thin pools means no arbitrageur bothered to close it, because the depth behind it cannot pay for gas.
- The fixed net threshold (`spread − feeFriction`) has no term for price impact and no term for gas. So every detection looks profitable until the exact simulation.
- The simulation then passes only at dust size (15 USDC), and the result still loses to gas.

The 7,629 "opps" are a property of the formula, not of the market.

## 5. Gaps in the code (WR-02 sweep)

- Silent `catch {}` blocks in both scan paths: `dex-arbitrage-scanner.ts:228` and `:428`, plus `unified-alpha-engine.ts` `stepDexArbitrageLane` and `stepUniswapXLane`. These are the same pattern as the 9 silent catches flagged on Nov 18.
- `minProfit: 1n` with no gas term. The executor accepts any profit of 1 wei or more, so every "success" can still lose money after gas.
- The token list is a hardcoded set of 14 pools. This is the owner's complaint, and it is addressed in [02](02-mcp-dynamic-universe-design.md).
