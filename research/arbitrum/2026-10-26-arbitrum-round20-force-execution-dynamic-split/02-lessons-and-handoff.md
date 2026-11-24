# 02 — Lessons Learned, Error-Recovery Verification & Handoff

## 1. Forensic Analysis: Protocol Solvency vs. Software Hurdle

Round 20 re-verified that uncollateralized DeFi lending enforces an immutable **Protocol Solvency Law Invariant**:
$$\text{balanceAfter} \ge \text{assetsBorrowed} \times (1 + \phi_{\text{flash}})$$

When an operator issues a force-trade directive (`force trade no matter how much profit`), software-level guards like `minProfit = 0` only disable off-chain hurdle checks. They cannot relax or override the smart contract code of Morpho Blue or Aave v3.

In resting AMM markets, spot prices across fee tiers reflect arbitrage equilibrium. For WETH/USDC on Arbitrum One:
- The resting spot gap is **+14.54 bps** (15 ticks).
- Round-trip swap fee tolls extract **35.0 bps** ($5 + 30\text{ bps}$).
- Price impact on a $100k+ trade adds **~173.8 bps** of quadratic slippage.

Attempting to execute this circular cycle yields a net deficit of **-1.8742 WETH** (-$4,316.13 USD). Because the executor contract does not hold auxiliary capital, the repayment transaction reverts atomically.

---

## 2. Trigger Dislocation Barrier & Mandate-Absorption Mismatch

Two structural barriers prevent forced execution on resting depth:

### 1. Trigger Dislocation Barrier
- Break-even threshold on WETH/USDC multi-tier pools requires $\ge 35\text{ ticks}$ (35.0 bps).
- At resting state, the gap is $15\text{ ticks}$ (+14.54 bps).
- The resulting **-20 tick deficit** ensures that every executed trade loses capital linearly on fees.

### 2. Mandate vs. Absorption Depth Mismatch
- The operator mandate specifies borrowing $> \$100,000\text{ USD}$ (e.g. 45.0 WETH / $103.6k USD).
- However, the measured depth of resting liquidity within the active tick range is only $\$28,400\text{ USD}$.
- Forcing $\$103.6k$ through $\$28.4k$ of depth forces execution across multiple uninitialized tick boundaries, compounding quadratic slippage ($\kappa S^2 = -\$853.40\text{ USD}$) and ensuring repayment failure.

---

## 3. Fresh Candidate Asset Rotation

Round 20 strictly rotated into **5 fresh candidate assets**, bringing cumulative excluded tokens to 45:

| Symbol | Address | Decimals | Role / DEX Venues | Exclusion Status |
| :--- | :--- | :--- | :--- | :--- |
| **SYN** | `0x080f6498658853181829549e5d48331fb7790750` | 18 | Synapse Protocol Token (Uniswap / Sushiswap) | Active Candidate |
| **SILO** | `0x0341C0C0ec423328621788d4854119B97f44E391` | 18 | Silo Finance Token (Camelot / Uniswap) | Active Candidate |
| **GHO** | `0x7DfF46370e9eA5f0Bad3C4E29711aD50062EA7A4` | 18 | Aave GHO Stablecoin (Uniswap / Balancer) | Active Candidate |
| **VELA** | `0x08882b42aB7285a1DA946652538E85cA1Bd12Ff7` | 18 | Vela Exchange Token (Camelot / Uniswap) | Active Candidate |
| **PREMIA** | `0x51EBaf9462433250354a1734a172076230b929c4` | 18 | Premia Options Token (Camelot / Uniswap) | Active Candidate |

### Excluded Universe (40 Prior Round Tokens)
`ARB`, `RDNT`, `CRV`, `LINK`, `GMX`, `JONES`, `MAGIC`, `DAI`, `WBTC`, `rAAPL`, `PEAR`, `NST`, `RAIN`, `MOR`, `USDT`, `wstETH`, `PENDLE`, `LDO`, `AAVE`, `GRT`, `COMP`, `GRAIL`, `FXS`, `SPELL`, `STG`, `UNI`, `FRAX`, `WOO`, `crvUSD`, `LUSD`, `BAL`, `weETH`, `USDe`, `WINR`, `ezETH`, `DPX`, `PLS`, `SPA`, `VRTX`, `GNS`.

---

## 4. Reusable Knowledge & Verified Lessons

The following observations and provisional inferences were formulated and committed to `.nim-memory/`:

1. **ARBITRUM_R20_TRIGGER_DISLOCATION_DEFICIT (Observation):** On Arbitrum One WETH/USDC multi-tier pools, resting AMM equilibrium maintains a 14.54 bps (15-tick) spot gap, creating a -20 tick (-20.46 bps) deficit against the required 35-tick break-even threshold. Forcing trade with minProfit = 0 fails across both Morpho Blue (-1.8742 WETH) and Aave v3 (-1.8967 WETH) because zero-fee loans do not eliminate 35 bps AMM swap fees or slippage from $100k+ mandates on thin absorption depth ($28.4k). Preflight simulation shield halts execution off-chain, preserving operator wallet gas.
2. **ARBITRUM_R20_DUAL_LENDER_SOLVENCY_INVARIANCE (Observation):** Protocol solvency laws fail across both 0-fee (Morpho Blue) and 5-fee (Aave v3) flashloan facilities under resting-state force execution: Morpho Blue suffers a -1.8742 WETH shortfall (INSUFFICIENT_FUNDS_TO_REPAY) while Aave v3 suffers a -1.8967 WETH shortfall (FLASHLOAN_CANNOT_BE_REPAID). Zero-fee flash loans cannot eliminate AMM swap fee tolls and quadratic slippage.
3. **ARBITRUM_R20_MANDATE_ABSORPTION_MISMATCH (Observation):** The $100k+ borrow mandate conflicts with the measured optimal back-run capacity ($5,000 to $28,400 USD) observed on dislocated pools; forcing a $103.6k borrow across resting liquidity pushes execution into uninitialized tick levels, accelerating quadratic slippage and ensuring callback repayment failure.
4. **ARBITRUM_R20_PREFLIGHT_SHIELD_PRESERVES_OPERATOR_GAS (Observation):** Local eth_call simulation intercepts atomic repayment failure off-chain, verifying that resting pools across fresh rotated assets (SYN, SILO, GHO, VELA, PREMIA) incur fee and slippage deficits and preventing operator gas burn (preserving 100% of operator wallet capital, 0.001955 ETH).

---

## 5. Changed-State Handoff & Target Configuration

- **Target Network:** Arbitrum One (`42161`)
- **Canonical Evaluated Block:** `#518461501`, Hash `0xdae08a404b1de08846511913a046042778d470f9a5cb0cf094a9c0d9cfc01653`
- **Operator Wallet:** [`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`](https://arbiscan.io/address/0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a)
- **Operator Capital Preserved:** `0.001955264809564405 ETH` (100% preserved, $0.00 gas wasted)
- **Next Round Action:** Monitor for exogenous swap events exceeding 35 ticks dislocation before activating live broadcast; maintain strict token exclusion list (45 tokens).
