# 02 — Liquidity Mobilization Beyond Swaps: Capital Velocity in Sui Move

## 1. Beyond the Passive AMM Invariant

In classical automated market makers (Uniswap v2, Sushiswap), liquidity is **passive and static**:
- Liquidity sits idle in a contract reserve $(x, y)$.
- Capital only moves when a trader submits a swap transaction that shifts reserves along the invariant curve $x \cdot y = k$.
- Capital utilization in traditional pools is notoriously inefficient ($< 5-15\%$), with out-of-range capital earning zero yield.

On the **Sui blockchain**, liquidity pools do not behave like static token vaults. Leveraging Move's object capabilities, atomic Programmable Transaction Blocks (PTBs), and Hot Potato receipts, Sui liquidity pools mobilize capital across **six continuous non-swap vectors**.

```
+-----------------------------------------------------------------------------------+
|                  Sui Liquidity Pool: Multi-Vector Capital Velocity                |
|                                                                                   |
|                         +-----------------------+                                 |
|                         |   Sui Liquidity Pool  |                                 |
|                         | (Cetus / DeepBook v3) |                                 |
|                         +-----------+-----------+                                 |
|                                     |                                             |
|        +----------------------------+----------------------------+                |
|        |                            |                            |                |
|        v                            v                            v                |
| [1. Flash Loans]           [2. Rehypothecation]         [3. ALM Range Shifting]   |
| 0% fee ecosystem           Idle reserves stream         Pyth-driven burning       |
| deployment for arbs &      into NAVI & Scallop          & reminting into active   |
| liquidations (Hot Potato)  for supply APY               ticks (Zero swaps)        |
|        |                            |                            |                |
|        v                            v                            v                |
| [4. CLOB Symbiosis]        [5. LST Staking Sweeps]      [6. POL Auto-Compounding] |
| AMM balances place         SUI reserves sweep to        LP fees dynamically       |
| limit orders on DeepBook   validator PoS for 7% APY     reinvested into ticks     |
| v3 orderbooks              via instant unstake hooks    without user intervention |
+-----------------------------------------------------------------------------------+
```

---

## 2. Vector 1: Zero-Fee Uncollateralized Flash Loans (DeepBook v3 & Cetus)

The most aggressive way liquidity moves without executing a swap is via **Uncollateralized Flash Loans**.

In traditional AMMs, extracting 50% or 100% of a pool's reserves via a swap would trigger astronomical slippage and price impact according to the constant product invariant:
$$\Delta P \approx \frac{P \cdot \Delta x}{x}$$

With Flash Loans in Move, **100% of pool reserves can be mobilized with ZERO price impact or curve disruption**:

```
Pool State Before Flashloan:  Reserve = 100,000 SUI, Spot Price = $3.25
Borrow Flashloan:             100,000 SUI extracted via Hot Potato
External Ecosystem Use:       Used for NAVI liquidations, cross-venue arbitrage
Repay Flashloan:              100,000 SUI returned via return_flashloan_base
Pool State After Flashloan:   Reserve = 100,000 SUI, Spot Price = $3.25 (UNCHANGED)
```

### DeepBook v3 Move Interface
DeepBook v3 provides **0.00% fee flash loans** for both Base and Quote assets:

```move
// Base asset flashloan
public fun borrow_flashloan_base<BaseAsset, QuoteAsset>(
    pool: &mut Pool<BaseAsset, QuoteAsset>,
    borrow_quantity: u64
): (Coin<BaseAsset>, FlashLoan)

// Repayment function consumes the Hot Potato receipt
public fun return_flashloan_base<BaseAsset, QuoteAsset>(
    pool: &mut Pool<BaseAsset, QuoteAsset>,
    coin: Coin<BaseAsset>,
    flash_loan: FlashLoan
)
```

### Cetus CLMM Flash Swap Mechanics
Cetus provides `pool::flash_swap`, which allows borrowing either token A or token B directly out of the concentrated liquidity curve, returning a `FlashSwapReceipt` Hot Potato. The borrower can deploy the capital across external DEXes (e.g. Turbos, FlowX) and return the required principal + fee in the same PTB.

**Key Difference from Swaps:** The transaction does not shift the AMM's active tick or trigger slippage for other users; it temporarily leases pool depth to maintain market efficiency.

---

## 3. Vector 2: Active Liquidity Management (ALM) & Dynamic Range Shifting

In concentrated liquidity market makers (CLMM), liquidity providers concentrate capital within a specific price range $[P_{\text{lower}}, P_{\text{upper}}]$:
$$L = \frac{\Delta y}{\sqrt{P} - \sqrt{P_{\text{lower}}}} = \frac{\Delta x}{\frac{1}{\sqrt{P}} - \frac{1}{\sqrt{P_{\text{upper}}}}}$$

When market price moves outside this band, $100\%$ of the LP position is converted to the depreciating asset and becomes **inactive (zero fees, zero yield)**.

### How ALM Protocols Shift Liquidity Without Swaps
Protocols like **Kai Finance**, **Typus Finance**, and **Cetus Auto-Vaults** operate automated position managers that shift capital dynamically:
1. **Oracle Trigger:** An off-chain keeper monitors Pyth / Switchboard oracle feeds. When the spot price breaches a threshold (e.g. $\pm 15$ bps from the active range midpoint), a PTB is dispatched.
2. **Atomic Burn:** The ALM contract calls `pool::remove_liquidity`, burning the out-of-range position NFT and extracting `Balance<CoinA>` and `Balance<CoinB>`.
3. **Dynamic Re-centering:** Using internal rebalancing math, the contract determines the optimal symmetrical range around the new oracle price $[P_{\text{new}} \cdot (1 - \delta), P_{\text{new}} \cdot (1 + \delta)]$.
4. **Atomic Remint:** The contract calls `pool::open_position` and `pool::add_liquidity`, minting fresh concentrated liquidity directly into the new active tick range.

**Result:** Hundreds of thousands of dollars in liquidity physically move across the price curve without a single counterparty executing a swap against the pool.

---

## 4. Vector 3: Idle Reserve Rehypothecation (Money Market Streaming)

In concentrated liquidity pools, only capital residing in the immediate active tick $[\text{tick}_{\text{current}}, \text{tick}_{\text{current}} + 1]$ is actively facilitating swaps at any millisecond. Reserves placed in deep out-of-range ticks sit idle.

### The Rehypothecation Pipeline
Modern Move architectures integrate AMM pools directly with lending money markets (**NAVI Protocol**, **Scallop**, **Suilend**):

```
+---------------------------------------------------------------------------------+
|               Idle Liquidity Rehypothecation Pipeline (AMM <-> Lending)         |
|                                                                                 |
|   1. AMM Inactive Reserves (e.g. 5,000,000 USDC in outer ticks)                 |
|               |                                                                 |
|               v                                                                 |
|   2. Deposit into NAVI Protocol via navi::lending::deposit(...)                 |
|               |                                                                 |
|               v                                                                 |
|   3. AMM Pool holds nUSDC (Interest-Bearing Receipt Coin earning 6-12% APY)     |
|               |                                                                 |
|               +-----------------------+                                         |
|               | When Large Swap Enters |                                         |
|               v                       v                                         |
|   4. Atomic PTB Execution:                                                      |
|      - Step A: navi::lending::withdraw(pool, nUSDC) -> returns exact USDC       |
|      - Step B: cetus::pool::swap(...) executes with deep liquidity              |
|      - Step C: Unused USDC immediately re-deposited into NAVI                   |
+---------------------------------------------------------------------------------+
```

### Capital Efficiency Formula
$$\text{Total Pool Yield} = \text{Fee APY}_{\text{swaps}} + \left(1 - \text{Utilization}_{\text{active}}\right) \cdot \text{Lending APY}_{\text{NAVI}}$$

By rehypothecating idle capital into lending markets, Sui AMMs eliminate the opportunity cost of concentrated liquidity, achieving up to $100\%$ capital efficiency.

---

## 5. Vector 4: CLOB-CLAMM Orderbook Symbiosis (DeepBook v3 + Cetus / Turbos)

Sui has a unique architectural feature: **DeepBook v3**, an ultra-low latency, native on-chain Central Limit Order Book (CLOB).

Instead of treating CLOBs and AMMs as competing silos, Sui liquidity pools establish an **orderbook-CLAMM symbiosis**:
1. **AMM as Market Maker:** An AMM pool or an LP vault deposits base and quote assets onto DeepBook v3, placing limit orders at tick boundaries:
   $$\text{Bid} = P_{\text{oracle}} \cdot (1 - \text{spread}), \quad \text{Ask} = P_{\text{oracle}} \cdot (1 + \text{spread})$$
2. **Capturing Maker Rebates:** DeepBook v3 rewards maker orders with protocol fee rebates. The AMM pool earns these rebates on top of swap fees.
3. **JIT Orderbook Arbitrage:** When a market order moves DeepBook's order book price away from Cetus's CLMM spot price, arbitrageurs execute atomic PTBs that pull liquidity from Cetus and fill the DeepBook book in the exact same millisecond, equalizing liquidity across both venues.

---

## 6. Vector 5: Liquid Staking Token (LST) Validator Staking Sweeps

In trading pairs involving SUI (e.g. `SUI / afSUI`, `SUI / haSUI`, `SUI / vSUI` on Aftermath or Cetus):
- Holding raw `SUI` in reserve forfeits Sui's native ~7% Proof-of-Stake validator staking yield.
- Modern Sui AMMs implement **Dynamic Staking Sweeps**:
  1. At regular epoch boundaries (approx. every 24 hours on Sui), an automated module sweeps excess raw SUI reserves into the liquid staking contract (`aftermath::staked_sui_vault::request_stake`).
  2. The pool receives `afSUI`, which appreciates continuously against SUI based on validator rewards.
  3. When a trader swaps `afSUI -> SUI`, the pool satisfies the withdrawal using an instant-unstake liquidity buffer or redemptions from the staking pool.

This ensures that reserves backing AMM trading pairs continuously participate in Sui network consensus and earn PoS inflation rewards without requiring LP management.

---

## 7. Vector 6: Protocol-Owned Liquidity (POL) Reinvestment & Auto-Compounding

In legacy AMMs, swap fees accumulate as raw token balances inside the pool contract. To reinvest them, LPs must manually claim fees, swap 50% to balance ratios, and add liquidity.

On Sui, smart vault pools automate this cycle via PTBs:
1. **Continuous Fee Harvesting:** In every transaction touching the pool, accrued fee balances are decoupled from the main reserve.
2. **Auto-Compounding Logic:** If $\text{Fees}_A$ and $\text{Fees}_B$ match the current price ratio $\frac{P_A}{P_B}$, they are immediately injected into the active tick range as newly minted liquidity.
3. **Asymmetric Compounding:** If fees are asymmetric (e.g. 90% in token A due to one-way directional flow), the vault utilizes a flash swap to rebalance into token B before minting liquidity, compounding LP yields automatically without counterparty interaction.
