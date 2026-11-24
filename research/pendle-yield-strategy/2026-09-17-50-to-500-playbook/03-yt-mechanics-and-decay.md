# ⏰ YT Mechanics, Leverage & Theta Decay

## How YT Leverage Works

### The Split Formula

```
1 Yield-Bearing Token (e.g., stETH) = 1 PT + 1 YT

PT Price + YT Price = Underlying Asset Price

Example:
  stETH = $2,500
  PT-stETH = $2,380 (95.2%)
  YT-stETH = $120   (4.8%)
```

### Leverage Factor

```
Leverage = Underlying Price / YT Price

$2,500 / $120 = 20.8× leverage

$50 of YT controls the yield of:
  $50 × 20.8 = $1,040 worth of stETH
```

### Implied APY ↔ YT Price Relationship

```
Implied APY = ((1 + YT_Price/PT_Price) ^ (365/Days_to_Maturity)) - 1

Key insight: YT price moves DIRECTLY with implied APY
  - If implied APY doubles → YT price roughly doubles
  - If implied APY halves → YT price roughly halves
```

### Leverage by Pool Type (Current)

| Pool | YT Price (% of underlying) | Leverage | Why |
|------|---------------------------|----------|-----|
| sUSDe (Oct 2026) | ~0.53% | **~189×** | Very short maturity, low implied APY |
| sUSDS (Nov 2026) | ~1.18% | **~85×** | Medium maturity |
| cmETH (Nov 2026) | ~1.41% | **~71×** | Mantle restaking |
| clisBNB (Nov 2026) | ~2.15% | **~47×** | BNB staking |
| USDai (Feb 2027) | ~3.85% | **~26×** | Long maturity |
| wstETH (Dec 2027) | ~4.30% | **~23×** | Very long maturity |

**Rule of thumb:** Shorter maturity + lower implied APY = higher leverage = cheaper YT.

---

## YT Theta Decay — The Silent Killer

### Theoretical Decay (Constant Implied APY)

If implied APY stays unchanged, YT decays **linearly** over time:

```
YT Price ≈ Underlying Price × Implied APY × (Days to Maturity / 365)

Example: stETH YT at 5% implied APY

Day 365: YT = $2,500 × 5% × (365/365) = $125.00
Day 180: YT = $2,500 × 5% × (180/365) = $61.64
Day 120: YT = $2,500 × 5% × (120/365) = $41.10  (full value for 2-month hold)
Day 90:  YT = $2,500 × 5% × (90/365)  = $30.82
Day 60:  YT = $2,500 × 5% × (60/365)  = $20.55  (50% of Day 120)
Day 30:  YT = $2,500 × 5% × (30/365)  = $10.27  (25% of Day 120)
Day 7:   YT = $2,500 × 5% × (7/365)   = $2.40   (~6% of Day 120)
Day 0:   YT = $0.00                               EXPIRED
```

### Market Reality: Non-Linear Decay

In practice, decay is NOT smooth:

```
Phase 1 — Far from maturity (>90 days):
  ▸ High "Vega" (duration sensitivity)
  ▸ Small implied APY changes → BIG YT price swings
  ▸ Theta decay per day is tiny relative to price
  ▸ BEST TIME TO HOLD YT — catalysts matter most here

Phase 2 — Mid-life (30–90 days):
  ▸ Moderate Vega
  ▸ Theta accelerates noticeably
  ▸ Must have clear catalyst or exit

Phase 3 — Near maturity (<30 days):
  ▸ Low Vega
  ▸ Implied APY changes barely move YT price
  ▸ Theta EXPONENTIAL relative to remaining price
  ▸ DANGER ZONE — exit before this phase
```

### The Airdrop Cliff

```
Before snapshot:  YT has utility (earns points) → price supported
Snapshot taken:   Points utility drops to zero instantly
After snapshot:   YT collapses 60-90% in hours, even weeks before maturity

    YT Price
    ▲
    │ ████████████████▌
    │                 ▌
    │                 ▌
    │                 ▌ ← Snapshot day: -70% crash
    │                 █▄▄▄▄▄▄
    │                         ▄▄▄▄▄ → maturity: $0
    └──────────────────────────────► Time
```

---

## Timing Rules for $50 Capital

### ✅ DO

| Rule | Why |
|------|-----|
| Buy YT with **60–120 days** to maturity | Sweet spot: enough time for catalysts, manageable decay |
| Exit within **2–4 weeks** if implied APY spikes | Lock in profits before decay eats gains |
| Sell **immediately after airdrop snapshot** | YT crashes 60–90% post-snapshot |
| Set price alerts on Pendle | Don't check manually — use alerts |
| Monitor underlying protocol yield weekly | If yield drops, exit early |

### ❌ DON'T

| Rule | Why |
|------|-----|
| Buy YT with **<45 days** to maturity | Theta is brutal, catalysts unlikely to save you |
| Hold YT to maturity | It goes to $0 — always sell before expiry |
| Average down on losing YT | If yield is dropping, the thesis is broken |
| Ignore gas costs | $15 gas on a $50 trade = 30% loss on entry |
| Buy YT in low-liquidity pools (<$50K TVL) | Slippage will eat 3–10% of your capital |

---

## Profit/Loss Scenarios for $50 YT Investment

### sUSDat YT (72% underlying, 10.6% implied, Jan 2027 maturity)

| Scenario | Implied APY Change | YT Price Change | Your $50 Becomes |
|----------|-------------------|-----------------|-------------------|
| 🚀 Yield reprices to 50% | +374% | ~4× | **$200** |
| 🚀 Yield reprices to 72% (matches actual) | +579% | ~5–7× | **$250–350** |
| ✅ Yield reprices to 30% | +183% | ~2.5× | **$125** |
| 😐 Yield stays at 10.6%, 2-month decay | 0% | -33% decay | **$33** |
| ❌ Yield drops to 5% | -53% | ~0.5× + decay | **$12** |
| 💀 Yield drops to 0% or exploit | -100% | → $0 | **$0** |

### Key Takeaway

> YT is like buying a **call option** on yield. You pay a small premium ($50) for leveraged exposure. If the underlying move happens (yield spike / repricing), you win big. If it doesn't, you lose most or all of your premium. **Time decay is your enemy — catalysts are your friend.**
