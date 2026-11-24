# 02 — Level-2 Tick Map & Concentrated Liquidity Physics

## Level-2 On-Chain Tick Map Ingestion

At Arbitrum Sequencer Block `#515308621` (Base Fee: `0.02 Gwei`), pool reserves and tick positions were polled on-chain:

1. **WBTC / USDC Pool (Uniswap v3 - 5 bps fee)**:
   - Contract: `0x0E4831319A50228B9e450861297aB92dee15B44F`
   - Active Tick: `67095`
   - Liquidity ($L$): `2,293,106,808,352`
2. **WBTC / USDT Pool (Uniswap v3 - 5 bps fee, Non-USDC Cross-Pair)**:
   - Contract: `0x5969EFddE3cF5C0D9a88aE51E47d721096A97203`
   - Active Tick: `67107`
   - Liquidity ($L$): `1,065,206,276,485`
3. **USDT / USDC Pool (Uniswap v3 - 1 bps fee)**:
   - Contract: `0xbE3aD6a5669Dc0B8b12FeBC03608860C31E2eef6`
   - Active Tick: `12`
   - Liquidity ($L$): `3,181,921,661,905,022`

## Liquid Math Dynamic Sizing & Hurdle Physics

The concentrated liquidity price impact is governed by:
$$\text{Price Impact (bps)} = \left( \frac{\Delta x}{L \cdot \sqrt{P}} \right) \times 10,000$$

Optimal dynamic position sizing is derived from:
$$S^* = \min\left( \Delta x_{\max}, \frac{L \cdot \text{MaxAllowedSlippage}}{\sqrt{P}} \right)$$

### Hurdle Equation for Net Profit > $1.00 USD

$$\text{Net Profit} = \Delta x \cdot (\Delta_{\text{spread}} - \text{Fee}_{\text{total}}) - \text{GasCost} > \$1.00 \text{ USD}$$

For the 3-hop route:
- $\text{Fee}_{\text{total}} = 5 \text{ bps (USDC}\to\text{WBTC)} + 5 \text{ bps (WBTC}\to\text{USDT)} + 1 \text{ bps (USDT}\to\text{USDC)} = 11 \text{ bps}$.
- At dynamic trade size $S^* = \$1,000$:
  $$\frac{\$1.00}{\$1000} = 10.0 \text{ bps}, \quad \text{Slippage} \approx 0.8 \text{ bps}$$
  $$\Delta_{\text{required}} \ge 10.0 \text{ bps} + 11.0 \text{ bps} + 0.8 \text{ bps} = 21.80 \text{ bps}$$
- At $105,000 borrow: Required dislocation $\Delta_{\text{spread}} \ge +10.95 \text{ bps}$.
- At 2.00 WBTC borrow (~$134,000): Required dislocation $\Delta_{\text{spread}} \ge +0.75 \text{ bps}$.

Without an external market trade shifting ticks by $\ge 21.8 \text{ bps}$, resting pools produce an 11.8 bps deficit.
