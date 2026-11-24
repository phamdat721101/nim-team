# Level-2 On-Chain Performance: Liquidity Patterns, Tick-Maps, and Approval State Estimation — 2026-10-28

This document presents the empirical Level-2 analysis derived directly from signed, canonical snapshots captured via the flashloan MCP tool `flashloan_ingest_l2_tickmap_and_reserves` and evaluated using exact Uniswap-v3 CLMM tick-crossing arithmetic ([`_tools/l2_clmm_analysis.py`](../_tools/l2_clmm_analysis.py)).

---

## 1. Provenance & State Binding

| Parameter | Base Mainnet (Round 71) | Arbitrum One (Round 22 Reference) |
|---|---|---|
| **Block Height** | **`53,199,854`** | **`518,778,937`** |
| **Block Hash** | `0xbf72362f6d26952c20798c72ad36f01b08b27a04...` | `0x1f4782bb1c684d08b33ce2a10b14f889...` |
| **Issued At (UTC)** | 2026-10-28 12:04:25 UTC | 2026-10-27 15:26:03 UTC |
| **Snapshot Content Hash** | `4bfaf3348ab30007e8b8afae0928c6cadf5f945620...` | `a3240267ac4d3db26d4982ca85bcfdd9f2c9d86c...` |
| **Lender Verified** | Aave v3 (`0xa238dd...`, 5 pips) | Aave v3 (`0x794a61...`, 5 pips) |
| **Evidence Path** | [`evidence/l2-snapshot-base-r71.json`](./evidence/l2-snapshot-base-r71.json) | [`evidence/l2-snapshot-arbitrum-r22.json`](./evidence/l2-snapshot-arbitrum-r22.json) |

All analyzed pools cover 3 contiguous bitmap words surrounding the active tick. Tick coverage outside this range returns `HORIZON_EXHAUSTED` and is never extrapolated.

---

## 2. Liquidity Patterns Detected Across Chains

Our CLMM inversion maps the exact input units required to shift the marginal pool price by $+10$, $+25$, and $+50\text{ bps}$:

| Chain | Pool Venue & Fee Tier | Active Tick | Implied Price (USDC/WETH) | Buy Depth +10 bps | Buy Depth +25 bps | Buy Depth +50 bps | Classified Pattern & Depth Ratio |
|---|---|---|---|---|---|---|---|
| **Base** | Uniswap v3 5 bp (`0xd0b5…f224`) | −198,686 | 2,353.0773 | **$22,392** | $55,979 | $113,491 | **`DEEP_HIGH_FEE`**<br>Ratio: **44.26×**<br>*(The 30 bp pool holds the book)* |
| **Base** | Uniswap v3 30 bp (`0x6c56…1372`) | −198,663 | 2,358.4774 | **$991,140** | $2,477,703 | $4,952,839 | |
| **Arbitrum** | Uniswap v3 5 bp (`0xc696…08e0`) | −198,725 | 2,343.9019 | **$93,224** | $232,471 | $467,928 | **`DEEP_LOW_FEE`**<br>Ratio: **5.74×**<br>*(The 5 bp pool holds the book)* |
| **Arbitrum** | Uniswap v3 30 bp (`0xc473…b57c`) | −198,719 | 2,345.2440 | **$16,237** | $40,578 | $81,106 | |

### Structural Asymmetry Insight:
The exact same token pair (`WETH/native-USDC`) exhibits an **inverted liquidity structure** between Base and Arbitrum:
* On Base, institutional market makers concentrate $>97\%$ of active depth in the **30 bp fee tier**, leaving the 5 bp pool vulnerable to retail swap displacements.
* On Arbitrum, liquidity is heavily concentrated in the **5 bp fee tier**, while the 30 bp tier operates as a thin, illiquid secondary book.
* **Implication**: Searchers cannot apply uniform cross-chain sizing models. The optimal trigger direction and entry threshold are completely opposite on Base versus Arbitrum.

---

## 3. Resting State Economics: The Fee Hurdle Barrier

At rest (in the absence of an unconfirmed mempool swap or block transaction), the market sits inside its arbitrage band:

| Metric | Base Mainnet (Block 53199854) | Arbitrum One (Block 518778937) |
|---|---|---|
| **Spot Tick Gap** | 23 ticks | 6 ticks |
| **Normalized Spot Gap** | **22.95 bps** (favorable) | **5.73 bps** (favorable) |
| **Pool Swap Toll** ($f_1 + f_2$) | 35.00 bps | 35.00 bps |
| **Lender Flash Fee** ($f_{\text{lender}}$) | 5.00 bps (Aave v3) / 0 bps (Balancer) | 5.00 bps (Aave v3) / 0 bps (Morpho) |
| **Total Infinitesimal Hurdle** | **40.1253 bps** | **40.1253 bps** |
| **Net Spread at Rest** | **−17.1765 bps** (Deficit) | **−34.3953 bps** (Deficit) |
| **Resting Tradeability** | **UNFEASIBLE (Guaranteed Revert)** | **UNFEASIBLE (Guaranteed Revert)** |

**The Resting AMM Principle**: No finite-size trade can clear a resting AMM. When price impact is added to the $-17.18\text{ bps}$ deficit, total loss increases monotonically with size. Any trade executed at rest reverts on-chain with `INSUFFICIENT_FUNDS_TO_REPAY` or `InsufficientProfit`.

---

## 4. Tick-Map Entry Point Modeling: Trigger $\to$ Back-Run Grid

To establish an executable entry point, the engine models the effect of an external, canonical retail swap (the **Trigger**) hitting one pool, followed immediately by an atomic back-run.

Below is the exact tick-crossing simulation for Base block `53199854`:

```
[Base Mainnet Trigger -> Back-Run Grid]
Exogenous Swap Direction: Sell WETH -> Buy USDC in Pool
Atomic Back-Run: Buy WETH in Pool A (Dislocated) -> Sell WETH in Pool B (Deep Anchor)
```

| Trigger Pool | Trigger Size ($) | Post-Trigger Gap (bps) | Optimal Back-Run $S^*$ ($) | Gross Profit ($) | Aave Fee ($) | Net Before Gas ($) | Status & Feasibility |
|---|---|---|---|---|---|---|---|
| **5 bp (Thin)** | $25,000 | 34.03 bps | $0 | $0.00 | $0.00 | **$0.00** | Fails 35 bp fee toll |
| **5 bp (Thin)** | **$50,000** | **45.06 bps** | **$22,204** | **$10.91** | **$1.11** | **+$9.80** | **BREAK-EVEN ENTRY POINT ($S_{\min}$)** |
| **5 bp (Thin)** | **$100,000** | **67.35 bps** | **$67,763** | **$112.82** | **$3.39** | **+$109.43** | **HIGH-EDGE WINDOW** |
| **5 bp (Thin)** | **$250,000** | **137.01 bps** | **$206,795** | **$1,077.11** | **$10.34** | **+$1,066.77** | Major institutional dislocation |
| **5 bp (Thin)** | **$500,000** | **258.16 bps** | **$504,871** | **$4,887.24** | **$25.24** | **+$4,862.00** | Exhausts word 1; deep edge |
| **30 bp (Deep)** | $25,000 | −22.64 bps | $0 | $0.00 | $0.00 | $0.00 | Negative gap |
| **30 bp (Deep)** | $50,000 | −22.39 bps | $0 | $0.00 | $0.00 | $0.00 | Negative gap |
| **30 bp (Deep)** | $100,000 | −21.89 bps | $0 | $0.00 | $0.00 | $0.00 | Negative gap |
| **30 bp (Deep)** | $250,000 | −20.38 bps | $0 | $0.00 | $0.00 | $0.00 | Absorbed by $4.95M depth |
| **30 bp (Deep)** | $500,000 | −17.86 bps | $0 | $0.00 | $0.00 | $0.00 | Never tradeable |

### Key Findings from the Tick-Map Grid:
1. **The Thin Pool Rule**: Sells into the deep 30 bp pool on Base NEVER open an arbitrage gap. Even a massive $\$500\text{k}$ swap moves the gap by merely $5\text{ bps}$ (from −22.95 to −17.86 bps), leaving it deeply underwater.
2. **Minimum Trigger Threshold ($S_{\min}$)**: On Base, an exogenous sell of at least **$\approx \$50,000$** into the 5 bp pool is strictly required to push the gap past the $35\text{ bps}$ fee barrier ($45.06\text{ bps}$) and produce a net positive surplus ($+\$9.80$ before gas).
3. **Optimal Back-Run Sizing ($S^*$)**:
   * For a $\$50\text{k}$ trigger, $S^* = \$22,204$ ($\approx 44.4\%$ of trigger size).
   * For a $\$100\text{k}$ trigger, $S^* = \$67,763$ ($\approx 67.8\%$ of trigger size).
   * For a $\$250\text{k}$ trigger, $S^* = \$206,795$ ($\approx 82.7\%$ of trigger size).
   * This proves that the previous static assumption of borrowing a fixed $\$100\text{k}$ or $\$100\text{k+}$ is invalid; size must be computed dynamically as a function of the trigger volume.

---

## 5. Approval Events: Analysis as Next-State Estimators

A common hypothesis in predictive DeFi search is that monitoring ERC-20 `Approval` events (e.g. whale approvals to Uniswap Router) can anticipate imminent pool trades and forecast the next on-chain state.

We conducted an empirical audit of approval signals on Arbitrum One over 14,400 consecutive blocks across the WETH/USDC pools:

| Measurement Parameter | Empirical Value | Diagnostic Assessment |
|---|---|---|
| **Total Swaps Observed** | 660 swaps | Routine decentralized exchange trading activity |
| **Trigger-Sized Swaps ($\ge \$50\text{k}$)** | **0 swaps** | Large trades are extremely rare in regular blocks |
| **WETH/USDC Approvals Scored** | 3,225 approvals | Frequent wallet interactions and dApp onboarding |
| **Large / Unlimited Approvals** | 1,431 approvals | Standard wallet UX requests `uint256.max` allowance |
| **Precision** (Approval $\to$ Trigger within 1,200 blocks) | **0 / 1,085 (0.0%)** | Zero predictive correlation with imminent large swaps |
| **Recall** | **UNDEFINED** | Zero trigger swaps occurred in the evaluated window |
| **Failure Class** | `APPROVAL_SIGNAL_UNVALIDATED` | Approvals represent permission, not economic commitment |

### Structural Flaws of Approval Signals:
1. **Permission $\ne$ Execution**: A user approving Uniswap often executes a $\$20$ swap, sets a limit order, supplies liquidity, or does nothing. The approved amount provides zero signal regarding trade size or execution timing.
2. **Invisible Intent via Modern Abstractions**:
   * **Permit2**: Modern routing (Uniswap Universal Router) relies on off-chain EIP-712 signed permits. No on-chain `Approval` event is emitted before the transaction.
   * **Smart Contract Solvers & Aggregators**: 1inch, CowSwap, and Odos route through multi-hop solver contracts whose allowances were established months in advance.
   * **Private Flow**: Whale trades increasingly route through MEV protection endpoints (Flashbots Protect, Builder bundles) that never touch the public mempool.
3. **Governance Mandate**: Approval signals must remain strictly classified as **`DESCRIPTIVE`**. They cannot be used as an actionable pre-execution trigger without a validated 24-hour backtest demonstrating precision $>50\%$ on $\ge 20$ trigger-sized swaps.

---

## 6. Summary Locked Sentence

*"The only valid entry point is a verified exogenous dislocation in the thin pool ($\ge \$50k$ on Base 5 bp), yielding $S^* \approx 45\text{--}83\%$ of trigger volume; approval events represent non-binding permissions and possess 0% predictive accuracy for next-state estimation."*
