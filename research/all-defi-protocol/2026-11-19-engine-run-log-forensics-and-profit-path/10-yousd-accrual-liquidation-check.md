# 10 — yoUSD/USDC interest-driven liquidation: checked on-chain

**When:** 2026-11-19 ≈15:30Z, Base block ≈59,558,600. Follows [09](09-backrun-and-peg-arb-live-verification.md).
**Evidence:** [`evidence/yousd-probe/`](evidence/yousd-probe/) (read-only; `eth_call` incl. archive, Morpho API, ParaSwap prices API):
- `yousd.mts`: oracle wiring, redeem simulation, and 7-day health-factor history.
- `yousd-2.mts`: health factor including unbooked interest, and the instant-redeem ceiling.
- `yousd-3.mts`: rate and utilization history.

## 1. Context

The market is Morpho Base `0x1a3e69d0…9137`: yoUSD collateral, USDC loan, LLTV 0.915, so the liquidation bonus (LIF − 1) is **2.62%**.
- About $294k supplied and $270k borrowed (92% utilization), at a borrow APR of 20.6%.
- The lead from the pattern catalogue was one $244k position at health factor 1.0004, estimated at "≈0.8 days to liquidation".

## 2. Signals

| Check | Result |
|---|---|
| Oracle | `ChainlinkOracleV2` with `BASE_VAULT` = yoUSD and no price feeds. **Price = vault `convertToAssets`** (1.071955). It rises only ≈0.45%/yr (1.071863 → 1.071955 over 7 days). |
| Big position `0x5C2A…b0b8` | 248,797.7 yoUSD collateral against $243,927.73 debt (with unbooked interest). **HF 1.000421**. |
| Naive clock at 20.6% APR | HF < 1 in **≈17.9 h** |
| Observed 7-day path | HF 1.00085 → 1.00060 → 1.00046 → 1.00043. Debt +$122 in 7 days, where the 19–34% APR should have added ≈$1,170. **The borrower repays most of the interest and holds the position just above the line.** At the observed drift, HF < 1 is ≈7–10 days away, if the borrower ever lets it happen. |
| Instant exit (vault redeem) | `redeem` simulated as Morpho works for 1k and 10k yoUSD and returns 0 above the vault's USDC buffer. **Ceiling ≈ 94,900 yoUSD ≈ $101.7k** (vault holds $101,756 USDC). |
| DEX exit beyond the buffer | 100k yoUSD → $102,960 via ParaSwap, against $107,194 redeem value: **−3.95%, worse than the 2.62% bonus** |
| Competition, last 14 days | **42 liquidations** in this market ($5,956 repaid), all on the *small* positions, down to $0.0008. At least 5 liquidators: `0x8441…` (17), `0x5AC9…` (11), `0xB0Cd…` (6), `0x715A…` (3), `0x17ED…` (2). Most recent: 13:40Z today, $108.64 repaid for ≈$2.84 profit. |

## 3. Impact

- **It isn't instant.** The "0.8 days" estimate assumed nobody repays. The borrower actively manages the loan, so a crossing may never come. If it does, the first block below HF 1 is the only window.
- **Best-case payout if it crosses:** only the redeemable slice pays. Repay ≈ $99k, seize ≈ $101.7k of yoUSD, redeem instantly, for **≈ $2.6k gross**. The remaining ≈ $145k costs more to exit (−3.95% on DEX) than the bonus pays, or else ties up capital in an async redeem.
- **The payout is contested.** Five bots already watch this market closely enough to liquidate fractions of a cent. On Base the winner is decided by the priority-fee auction, so a $2.6k prize gets bid down.
- **The engine can't take it today, for two reasons:**
  - The radar skips non-ETH/BTC collateral (`benchmarkAsset 'OTHER'`).
  - The executor's callback only does a single DEX swap; it has no ERC-4626 `redeem` step.

## 4. Build-with-products

**Expected value is low but not zero, and the work is reusable.** Collateral priced by a vault exchange rate (`BASE_VAULT` oracles) is a whole class of Morpho markets. For all of them, the price is `convertToAssets` and the exit is instant `redeem` up to the vault buffer.

If built, it takes two changes:
1. **Radar:** price `BASE_VAULT` collateral at `convertToAssets` and re-check on each block's `AccrueInterest`.
2. **Executor:** a callback that redeems the seized vault shares, with repay capped by `min(position, vault USDC buffer / LIF)` so the exit never touches the DEX.

**Gate:** none before the next crossing. Until a vault-collateral position actually drops below HF 1 and is liquidated profitably by someone, this stays a watch item. The 42 small liquidations show the mechanics work; the payout so far is cents.

## Locked sentence

*"The $244k yoUSD position is not an 18-hour clock. The borrower repays most of a 20% interest rate to keep health factor at 1.0004, and if it ever slips, only ≈$2.6k of bonus is instantly exitable through the vault's $101.7k USDC buffer, contested by five bots that already liquidate this market down to fractions of a cent."*
