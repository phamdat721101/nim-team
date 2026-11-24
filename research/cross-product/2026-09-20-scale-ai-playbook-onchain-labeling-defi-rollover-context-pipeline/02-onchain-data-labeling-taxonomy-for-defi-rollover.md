# 02 — On-Chain Data Labeling Taxonomy for DeFi Rollover & Capital Allocation

> **Module:** Data Engineering & Financial Ontologies · **Subject:** Transforming Raw EVM Hex into Structured Semantic Labels · **Target Protocol Focus:** Morpho Blue, Pendle Finance, Aave v3, Euler v2

---

## 1. The Raw Data Dilemma in Decentralized Finance

On-chain financial ledgers are paradoxically **100% transparent yet 99% incomprehensible** to autonomous agents. A raw Ethereum or Arbitrum block consists of:
- 32-byte hex storage slots (`0x000000000000000000000000...`)
- Cryptographic event topics and unindexed calldata
- Multi-call contract traces and internal value transfers
- Mempool transaction ordering and MEV bundle dependencies

```
RAW EVM LOG (Meaningless Hex Bloat):
Topic 0: 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef
Data: 0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc20000000000000000000000000000000000000000000000000de0b6b3a7640000
Token Tax: ~800 tokens per transaction trace | Semantic Meaning: Unknown | Risk Context: Zero

LABELED SEMANTIC VECTOR (High-Density Agent Intelligence):
{
  "event": "COLLATERAL_DEPOSIT",
  "actor_type": "INSTITUTIONAL_ARBITRAGEUR",
  "market": "Morpho-PT-sUSDe-USDC-86",
  "health_post": 1.142,
  "market_regime": "UTILIZATION_KINK_BREACH",
  "rollover_risk": "HIGH_URGENCY",
  "oracle_confidence": "NORMAL"
}
Token Tax: ~45 tokens | Semantic Meaning: Exact | Risk Context: Deterministic & Actionable
```

If an autonomous AI agent is fed raw transaction hex, it consumes tens of thousands of prompt tokens per evaluation, hallucinates mathematical calculations (such as floating-point LTV or compound interest), and fails to identify critical liquidation thresholds before front-running bots drain the position.

---

## 2. Why DeFi Rollover is the "Autonomous Vehicle" Equivalent of Web3

To build a high-margin data business modeled after Alexandr Wang's playbook, one must identify a high-stakes, capital-dense problem where data errors cause catastrophic losses. **DeFi loan rollovers in isolated lending markets are the autonomous vehicles of Web3**.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE ISOLATED VAULT "DEBT-LOCK" PARADOX                                                 │
│                                                                                        │
│ 1. In modern isolated lending (Morpho Blue, Euler v2, Silo v2), assets are not pooled. │
│ 2. A borrower deposits $10M of Pendle Principal Tokens (PT-sUSDe) maturing Dec 26      │
│    and borrows $8.5M USDC.                                                             │
│ 3. As Dec 26 approaches, the borrow pool utilization hits 96% (past the 90% kink).    │
│ 4. The borrow rate spikes instantly from 5.5% to 85% APY!                             │
│ 5. THE TRAP: The borrower cannot withdraw the PT collateral to roll to March 27       │
│    without repaying the $8.5M USDC debt first!                                         │
│ 6. THE LIQUIDATION: If unaddressed, accrued interest pushes LTV over 86%, triggering   │
│    an atomic liquidation penalty ($425k lost to MEV liquidators).                     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### The Solution: Atomic Flashloan Rollover
To escape the debt lock, an agent must execute an atomic multi-step maneuver within a single transaction:
1. Borrow $8.5M USDC via zero-fee flashloan (Balancer v2 or Uniswap v3 flash swap).
2. Repay the debt in the maturing Morpho vault.
3. Withdraw the $10M PT-sUSDe collateral.
4. Redeem maturing PT for underlying sUSDe, and buy next-maturity PT (e.g. March 27).
5. Deposit new PT collateral into the new Morpho pool.
6. Borrow $8.5M USDC from the new pool.
7. Repay the $8.5M USDC flashloan.

**The Failure Modes**: If the target pool lacks borrow liquidity, if secondary DEX slippage exceeds 0.15%, or if gas spikes, the entire transaction reverts—or worse, gets partially executed and sandwiched by MEV searchers. **High-accuracy, labeled on-chain data is life-or-death for this operation.**

---

## 3. The 5-Dimensional On-Chain Labeling Taxonomy

Just as Scale AI established standard ontologies for autonomous driving (3D cuboids, velocity vectors, occlusions), we define the **Canonical On-Chain Labeling Taxonomy** for autonomous DeFi loan rollovers and capital allocation.

```
                    THE 5-DIMENSIONAL DEFI ON-CHAIN TAXONOMY
                                       │
         ┌───────────────────┬─────────┴─────────┬───────────────────┐
         ▼                   ▼                   ▼                   ▼
   1. MARKET REGIME    2. HEALTH VELOCITY  3. ROLLOVER TIMER   4. ROUTE ARCHETYPE
   • EQUILIBRIUM       • STATIC HEALTH     • HORIZON: T-72H    • ATOMIC FLASH-MIGRATE
   • KINK_BREACH       • VELOCITY (dH/dt)  • HORIZON: T-24H    • ROLL-FORWARD PT
   • LIQUIDITY_RUN     • ORACLE_DRIFT      • HORIZON: T-2H     • COLLATERAL_SWAP
   • ORACLE_DESYNC     • BAD_DEBT_RISK     • EXPIRED_DECAY     • DELEVERAGE_UNWIND
                             │
                             ▼
                    5. ACTOR BEHAVIOR
                    • SMART_MONEY_CARRY
                    • INSTITUTIONAL_TREASURY
                    • TOXIC_MEV_BOT
                    • DISTRESSED_BORROWER
```

---

### Dimension 1: Market & Pool Risk Regime Labels

Lending pools exhibit non-linear state transitions. We classify every isolated market into one of four deterministic regimes:

| Regime Tag | Detection Condition | Operational Implication for Agent |
|---|---|---|
| `STABLE_EQUILIBRIUM` | $U \le U_{\text{kink}} \land \sigma_{\text{price}} < 1.5\% \land \Delta_{\text{oracle}} < 0.1\%$ | Safe to maintain or increase borrow size; carry yields are predictable. |
| `UTILIZATION_KINK_BREACH` | $U > U_{\text{kink}}$ (typically $> 90\%$ in Morpho/Aave) | **Immediate Rollover Trigger**: Borrow APY enters exponential slope; interest accrues at 40–120% APY. |
| `LIQUIDITY_RUN` | $\Delta \text{Deposits}_{1\text{h}} < -25\% \lor \text{Available Liquidity} < \$500\text{k}$ | **Withdrawal Freeze Hazard**: Urgent priority to refinance out before pool hits 100% utilization. |
| `ORACLE_DESYNC` | $\lvert P_{\text{Chainlink}} - P_{\text{Pyth}} \rvert > 0.75\% \lor \text{Oracle Heartbeat} > 3600\text{s}$ | **Execution Freeze**: High risk of false liquidation or revert; agent pauses atomic swaps. |

---

### Dimension 2: Position Health & Risk Velocity ($dH/dt$)

Traditional dashboards report static Health Factor ($H$). However, static metrics are deceptive: an $H = 1.08$ in a stablecoin pool is completely safe, whereas an $H = 1.25$ with high borrow APY and volatile collateral is hours away from liquidation.

We label positions with **Health Factor Gradient ($dH/dt$)**:

$$H = \frac{\text{Collateral Value} \times \text{LLTV}}{\text{Debt Value}}$$

$$\frac{dH}{dt} = \frac{\text{LLTV}}{\text{Debt}} \left( \frac{d\text{Collateral}}{dt} - H \cdot \frac{d\text{Debt}}{dt} \right)$$

#### Labeled States:
- `HEALTH_STABLE`: $dH/dt \ge 0$. Collateral appreciation outpaces interest accrual.
- `HEALTH_SLOW_BLEED`: $-0.01/\text{day} \le dH/dt < 0$. Steady borrow interest accrual. Action required within 7 days.
- `HEALTH_CRITICAL_ACCELERATION`: $dH/dt < -0.05/\text{day}$. Rate kink breached or collateral depreciating. Automated rollover must execute within the current block epoch.
- `BAD_DEBT_INSOLVENT`: $H < 1.00$. Position is underwater; liquidators will seize remaining assets.

---

### Dimension 3: Rollover Urgency & Maturity Timers

For fixed-maturity collateral (e.g. Pendle Principal Tokens, Ethena sUSDe tranches, or term loans), positions have a hard temporal lifecycle:

```
T - 14 Days               T - 72 Hours              T - 24 Hours             T = Maturity (Expiry)
    │                         │                         │                         │
    ▼                         ▼                         ▼                         ▼
`WINDOW_OPEN`          `REBALANCE_OPTIMAL`        `CRITICAL_ROLLOVER`      `EXPIRED_CARRY_REVERSAL`
Yield curves liquid;    Secondary AMM depth       Spreads widening;        PT converts 1:1 to underlying;
lowest slippage to roll optimal; lowest basis.    flashloan mandatory.     borrow interest eats principal.
```

- `HORIZON_NORMAL` ($> 72\text{h}$): Orderly rebalancing; agent searches for optimal secondary pool liquidity.
- `HORIZON_URGENT` ($24\text{h}–72\text{h}$): Secondary liquidity drying up; execute atomic roll to next quarterly tranche.
- `HORIZON_EMERGENCY` ($< 24\text{h}$): Immediate flashloan refinance to prevent maturity conversion slippage.
- `POST_MATURITY_DECAY`: Position has expired; zero yield generated while debt continues to compound.

---

### Dimension 4: Rollover Route & Execution Archetypes

Every candidate rollover path is tagged with an execution archetype:

1. `ATOMIC_FLASH_MIGRATE`:
   - Refinancing across different isolated lending protocols (e.g., Morpho Blue $\rightarrow$ Euler v2).
   - Requires flashloan, complete debt payoff, collateral transfer, and re-borrowing.
2. `ROLL_FORWARD_PT`:
   - Same-protocol maturity extension (e.g., Pendle PT-USDe Sep26 $\rightarrow$ PT-USDe Dec26 on Morpho).
   - Requires PT swap via Pendle Router / Curve pool and loan adjustment.
3. `COLLATERAL_SWAP`:
   - Upgrading risky collateral to blue-chip collateral (e.g., swap weETH to wstETH) without closing the debt position.
4. `DELEVERAGE_UNWIND`:
   - Selling a portion of collateral via flashloan swap to pay down debt and restore $H > 1.30$.

---

### Dimension 5: Entity Behavioral Labels

By analyzing wallet clustering, transaction frequency, and gas-tip bidding behavior, our engine tags market participants:
- `SMART_MONEY_CARRY`: High-volume institutional wallets capturing net carry spreads; safe to co-locate liquidity alongside.
- `TOXIC_MEV_SEARCHER`: Specialized liquidator/sandwich bots; signals high probability of front-running if slippage tolerance is loose.
- `DISTRESSED_WHALE`: Large position with $H < 1.05$; creates cascading liquidation risk if the position is liquidated all at once.

---

## 4. The Web3 Superpower: Deterministic Ground-Truth Sandboxes

Scale AI's greatest operational bottleneck was **human subjectivity and error** in Remotasks annotators. In contrast, Web3 data labeling possesses an unbeatable structural advantage: **Ground truth is mathematically verifiable in real time**.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE EVM SIMULATION GROUND-TRUTH PIPELINE                                               │
│                                                                                        │
│   Candidate Rollover Route ──> [Rust State Engine] ──> Proposes `ATOMIC_FLASH_MIGRATE` │
│                                                                  │                     │
│                                                                  ▼                     │
│   Ground-Truth Label Generated <── [Verification Result] <── [EVM Sandbox (`revm`)]    │
│   • "EXECUTION_VERIFIED_ZERO_SLIPPAGE"   • Gas: 342,110      • Forks Live State        │
│   • "NET_APR_DELTA: +4.85%"              • Post H: 1.22      • Zero Capital at Risk    │
│   • "MAX_PRICE_IMPACT: 0.04%"            • Succeeded: TRUE   • Sub-10ms Simulation     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

Using lightweight in-memory EVM execution engines (such as **`revm`** or Foundry **`cast call --trace`**), our labeling engine forks the exact state of the latest block, simulates the multi-step flashloan rollover, and measures the exact post-execution balances, health factors, and gas costs.

If the simulation reverts or suffers $> 0.15\%$ slippage, the label is tagged `ROUTE_INVALID_SLIPPAGE_EXCEEDED` and discarded. **No human annotator is needed to verify mathematical truth.**
