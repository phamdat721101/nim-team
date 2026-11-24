# ⛽ Chain & Gas Cost Comparison

## Gas Cost per Pendle Transaction

| Chain | Chain ID | Deposit/Swap Gas | Claim/Exit Gas | Round-Trip Total | Gas as % of $50 | Verdict |
|-------|----------|-----------------|----------------|------------------|-----------------|---------|
| **Ethereum** | 1 | $15.00–$40.00 | $20.00–$50.00 | **$35–$90** | **70–180%** | ❌ Suicidal for $50 |
| **Arbitrum** | 42161 | $0.05–$0.15 | $0.06–$0.18 | **$0.11–$0.33** | **0.2–0.7%** | ✅ Optimal |
| **Mantle** | 5000 | $0.005–$0.02 | $0.008–$0.025 | **$0.01–$0.05** | **0.03–0.1%** | ✅ Best (cheapest) |
| **Base** | 8453 | $0.02–$0.08 | $0.03–$0.10 | **$0.05–$0.18** | **0.1–0.4%** | ✅ Optimal |
| **BNB Chain** | 56 | $0.10–$0.30 | $0.15–$0.40 | **$0.25–$0.70** | **0.5–1.4%** | ✅ Good |
| **Monad** | 143 | Low (est.) | Low (est.) | **<$0.10** | **<0.2%** | ✅ Good |
| **Robinhood** | 4663 | Low (est.) | Low (est.) | **<$0.10** | **<0.2%** | ⚠️ New chain |

---

## Minimum Practical Deposit by Chain

| Chain | Min Viable Deposit | Reason |
|-------|-------------------|--------|
| Ethereum | **$2,500–$5,000** | Gas costs make small trades pointless |
| Arbitrum | **$20–$50** | Sub-dollar gas, deepest L2 liquidity |
| Mantle | **$10–$25** | Cheapest gas, good for micro-positions |
| Base | **$20–$50** | Low gas, growing pool variety |
| BNB Chain | **$30–$50** | Slightly higher gas, good pool variety |

---

## Best Pools per Low-Gas Chain

### Arbitrum — Best Overall for $50

| Pool | Maturity | Implied APY | LP APY | YT Leverage | TVL | Points |
|------|----------|-------------|--------|-------------|-----|--------|
| **sUSDai** | Oct 15, 2026 | **11.2%** | 8.3% | ~140× | $66M | USD.AI |
| USDai | Feb 25, 2027 | 7.3% | 10.9% | ~26× | $41M | Arbitrum native |
| wstETH | Dec 24, 2026 | 3.6% | 4.3% | ~102× | $85M | - |

**Why Arbitrum:** Largest pool variety, deepest liquidity, plus Boros margin platform.

### Mantle — Cheapest Gas

| Pool | Maturity | Implied APY | LP APY | YT Leverage | TVL | Points |
|------|----------|-------------|--------|-------------|-----|--------|
| **cmETH** | Nov 26, 2026 | **7.3%** | 10.4% | ~71× | $52M | COOK + Symbiotic |
| mETH | Dec 17, 2026 | 6.5% | 8.1% | ~61× | $64M | mETH booster |

**Why Mantle:** Gas under $0.02 — perfect for repeated small trades and compounding.

### BNB Chain — Binance Ecosystem

| Pool | Maturity | Implied APY | LP APY | YT Leverage | TVL | Points |
|------|----------|-------------|--------|-------------|-----|--------|
| **clisBNB** | Nov 26, 2026 | **11.2%** | 14.6% | ~47× | $39M | Binance Launchpool + Lista |
| SolvBTC | Dec 24, 2026 | 6.8% | 8.9% | ~55× | $72M | Babylon + Solv XP |
| XGLD | Dec 17, 2026 | 4.2% | 14.0% | NEW | $70K | - |

**Why BNB:** Binance Launchpool airdrops through YT-clisBNB = potential free alpha.

### Base — Lowest Barrier

| Pool | Maturity | Implied APY | LP APY | YT Leverage | TVL | Points |
|------|----------|-------------|--------|-------------|-----|--------|
| **apxUSD** | Nov 05, 2026 | **15.2%** | 13.4% | ~70× | $22M | APYX Pips |
| hBTC | Feb 25, 2027 | 10.0% | 11.0% | NEW | $49K | - |
| yoUSD | Sep 24, 2026 | 8.3% | 1.6% | - | $126K | - |

**Why Base:** Coinbase ecosystem, growing fast, apxUSD has strong implied APY.

---

## Bridging to L2 — How to Move $50

### Recommended Bridges

| Bridge | From | To | Cost | Speed |
|--------|------|----|------|-------|
| [Orbiter Finance](https://orbiter.finance) | Any chain | Arbitrum/Mantle/Base | $0.50–$2 | 1–5 min |
| [Stargate](https://stargate.finance) | Any chain | Any chain | $0.30–$1.50 | 1–3 min |
| [Synapse](https://synapseprotocol.com) | Any chain | Arbitrum/BNB/Base | $0.50–$2 | 2–10 min |
| [Official Bridges](https://bridge.arbitrum.io) | Ethereum | L2 | $5–$15 | 10–30 min |

**Tip:** Official bridges are cheapest from Ethereum but slowest. Third-party aggregators like Orbiter are faster and work cross-chain.

### Step-by-Step for $50

```
1. Start with $50 USDC on any chain (CEX withdrawal, existing wallet, etc.)
2. If on Ethereum → Use Orbiter to bridge to Arbitrum (~$1 cost)
3. If on BSC → Already on BNB Chain, go directly to Pendle
4. If on Base → Already on Base, go directly to Pendle
5. Navigate to app.pendle.finance → Connect wallet → Select correct chain
6. Trade YT, PT, or LP with your $48-50 remaining capital
```

---

## PENDLE Token Context (Sept 2026)

| Metric | Value |
|--------|-------|
| Price | ~$1.90–$2.35 |
| Market Cap | ~$330M–$390M |
| Circulating Supply | ~173M PENDLE |
| Inflation | 2% per year (terminal rate) |
| Staking | sPENDLE (liquid staking, 14-day unbond) |
| Revenue model | Protocol fees → buybacks → sPENDLE accrual |

### Recent Catalysts
- **Robinhood Chain integration** (tokenized stock yields — Sep 2026)
- **Curator Module** launching Q4 2026 (permissionless market creation)
- **Boros margin trading** expansion (funding rate derivatives)
- **sPENDLE migration** from vePENDLE (Jan 2026, ongoing)
