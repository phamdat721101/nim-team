# 01 — Fresh Tokens & Multi-Split Convex Architecture

## 1. Asset Rotation & Strict Isolation

In compliance with the mandate to rotate into fresh assets and eliminate reuse from previous rounds, Round 7 targeted two high-volume native Arbitrum ecosystem tokens:

1. **PENDLE** (`0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8`):
   - Protocol: Pendle Finance (Yield-tokenization protocol with major TVL on Arbitrum One).
   - Decimal precision: 18.
   - Primary liquidity pools: Uniswap v3 30 bps pool (`0xc6aF...165e`) and deep WETH cross-pair (`0xdbae...852c`).
2. **MAGIC** (`0x539bdE0d7Dbd336b79148AA742883198BBF60342`):
   - Protocol: Treasure DAO (Gaming and metaverse ecosystem on Arbitrum One).
   - Decimal precision: 18.
   - Primary liquidity pools: Uniswap v3 30 bps pool (`0xd8f9...6339`) and WETH cross-pair (`0x59D7...5FAE`).

### Strict Token Blacklist
The following 24 tokens from previous rounds were strictly excluded:
- Round 6: `WBTC`, `USDT`, `LINK`, `DAI`, `GMX`.
- Round 5: `WETH`, `USDC`, `ARB`, `wstETH`, `weETH`, `USDe`.
- Round 4: `bNVDA`, `bCSPX`, `bIB01`, `bCOIN`.
- Round 3: `USFR.dw`, `USDY`, `ASTEROID`, `Cashcat`.
- Round 2: `TSLAus`, `COIN.dw`, `USDM`, `CRCLs`.
- Round 1: `TSLA`, `AAPL`, `GOOGL`, `AMZN`.

---

## 2. Multi-Split Convex Topology vs Pure Triangular Routing

In pure triangular multi-hop routing (`USDC -> TokenA -> TokenB -> USDC`), slippage and fees compound multiplicatively across 3 consecutive hops:
$$\text{Compounded Fee Drag} = 1 - (1 - \phi_1)(1 - \phi_2)(1 - \phi_3) \approx \phi_1 + \phi_2 + \phi_3$$

In Round 7, a **Convex Multi-Split Topology** was deployed:
$$\text{Borrowed Flash Loan: \$105,000.00 USDC}$$
$$\swarrow \qquad \qquad \searrow$$
$$\text{Tranche 1 (\$0.025 USDC)} \qquad \qquad \text{Tranche 2 (\$0.025 USDC)}$$
$$\downarrow \qquad \qquad \qquad \qquad \downarrow$$
$$\text{USDC } \leftrightarrow \text{ PENDLE (Uni v3)} \qquad \qquad \text{USDC } \leftrightarrow \text{ MAGIC (Uni v3)}$$

### Advantages of Multi-Split Routing
1. **Independent Liquidity Consumption**: Capital is deployed into independent liquidity pools simultaneously, halving the marginal price impact ($P_{\text{impact}} \propto \frac{\Delta x}{L}$).
2. **Isolated Execution Risk**: A slippage spike or low tick density in one pool does not poison the pricing of subsequent hops.
3. **Dynamic Balance Unwinding**: Each leg dynamically unwinds 100% of the acquired token balance (`IERC20(leg.targetToken).balanceOf(address(this))`), completely eliminating 1-wei rounding mismatches.
