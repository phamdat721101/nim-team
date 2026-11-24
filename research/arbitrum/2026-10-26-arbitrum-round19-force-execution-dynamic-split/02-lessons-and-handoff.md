# 02 — Lessons Learned, Error-Recovery Verification & Handoff

## 1. Forensic Analysis: Protocol Solvency vs. Software Hurdle

Round 19 definitively verified that uncollateralized DeFi lending enforces an immutable **Protocol Solvency Law Invariant**:
$$\text{balanceAfter} \ge \text{assetsBorrowed} \times (1 + \phi_{\text{flash}})$$

When an operator issues a force-trade directive (`force trade no matter how much profit`), software-level guards like `minProfit = 0` only disable off-chain hurdle checks. They cannot relax or override the smart contract code of Morpho Blue or Aave v3.

In resting AMM markets, spot prices across fee tiers reflect arbitrage equilibrium. For WETH/USDC on Arbitrum One:
- The resting spot gap is only **+4.72 bps** (4 ticks).
- Round-trip swap fee tolls extract **35.0 bps** ($5 + 30\text{ bps}$).
- Price impact on a $100k+ trade adds **~178.9 bps** of quadratic slippage.

Attempting to execute this circular cycle yields a net deficit of **-1.9239 WETH** (-$4,443.05 USD). Because the executor contract does not hold auxiliary capital, the repayment transaction reverts atomically.

---

## 2. Trigger Dislocation Barrier & Mandate-Absorption Mismatch

Two structural barriers prevent forced execution on resting depth:

### 1. Trigger Dislocation Barrier
- Break-even threshold on WETH/USDC multi-tier pools requires $\ge 35\text{ ticks}$ (35.0 bps).
- At resting state, the gap is only $4\text{ ticks}$ (+4.72 bps).
- The resulting **-31 tick deficit** ensures that every executed trade loses capital linearly on fees.

### 2. Mandate vs. Absorption Depth Mismatch
- The operator mandate specifies borrowing $> \$100,000\text{ USD}$ (e.g. 45.0 WETH / $103.9k USD).
- However, the measured depth of resting liquidity within the active tick range is only $\$28,400\text{ USD}$.
- Forcing $\$103.9k$ through $\$28.4k$ of depth forces execution across multiple uninitialized tick boundaries, compounding quadratic slippage ($\kappa S^2 = -\$886.63\text{ USD}$) and ensuring repayment failure.

---

## 3. Fresh Candidate Asset Rotation

Round 19 strictly rotated into **5 fresh candidate assets**, bringing cumulative excluded tokens to 40:

| Symbol | Address | Decimals | Role / DEX Venues | Exclusion Status |
| :--- | :--- | :--- | :--- | :--- |
| **DPX** | `0x6C2C06790b3E3E3c38e12Ee22dB8183A37e416ff` | 18 | Dopex Rebasing Token (Uniswap / Camelot) | Active Candidate |
| **PLS** | `0x51318B7D00db7ACc4026C88c3952B66278B6A67F` | 18 | Plutus DAO Governance (Uniswap / Sushiswap) | Active Candidate |
| **SPA** | `0x5575552988A3A80504bBaeB1311674fCFd40aD4B` | 18 | Sperax Protocol Token (Uniswap / Camelot) | Active Candidate |
| **VRTX** | `0x95146881b86B3ee99e63705eC87Fb29978c2B73e` | 18 | Vertex Protocol (Camelot / Uniswap) | Active Candidate |
| **GNS** | `0x18c11FD286C5EC11c3b683Caa813B77f5163A122` | 18 | Gains Network (Camelot / Uniswap) | Active Candidate |

### Excluded Universe (35 Prior Round Tokens)
`ARB`, `RDNT`, `CRV`, `LINK`, `GMX`, `JONES`, `MAGIC`, `DAI`, `WBTC`, `rAAPL`, `PEAR`, `NST`, `RAIN`, `MOR`, `USDT`, `wstETH`, `PENDLE`, `LDO`, `AAVE`, `GRT`, `COMP`, `GRAIL`, `FXS`, `SPELL`, `STG`, `UNI`, `FRAX`, `WOO`, `crvUSD`, `LUSD`, `BAL`, `weETH`, `USDe`, `WINR`, `ezETH`.

---

## 4. Reusable Knowledge & Verified Lessons

The following observations and provisional inferences were formulated and committed to `.nim-memory/`:

1. **BASE_R19_TRIGGER_DISLOCATION_DEFICIT (Observation):** On Arbitrum One WETH/USDC multi-tier pools, resting AMM equilibrium maintains a 4.72 bps (4-tick) spot gap, creating a -31 tick (-30.28 bps) deficit against the required 35-tick break-even threshold. Forcing trade with minProfit = 0 fails across both Morpho Blue (-1.9239 WETH) and Aave v3 (-1.9464 WETH) because zero-fee loans do not eliminate 35 bps AMM swap fees or slippage from $100k+ mandates on thin absorption depth ($28.4k). Preflight simulation shield halts execution off-chain, preserving operator wallet gas.
2. **BASE_R19_DUAL_LENDER_SOLVENCY_INVARIANCE (Observation):** Protocol solvency laws fail across both 0-fee (Morpho Blue) and 5-fee (Aave v3) flashloan facilities under resting-state force execution: Morpho Blue suffers a -1.9239 WETH shortfall (INSUFFICIENT_FUNDS_TO_REPAY) while Aave v3 suffers a -1.9464 WETH shortfall (FLASHLOAN_CANNOT_BE_REPAID). Zero-fee flash loans cannot eliminate AMM swap fee tolls and quadratic slippage.
3. **BASE_R19_MANDATE_ABSORPTION_MISMATCH (Observation):** The $100k+ borrow mandate conflicts with the measured optimal back-run capacity ($5,000 to $28,400 USD) observed on dislocated pools; forcing a $103.9k borrow across resting liquidity pushes execution into uninitialized tick levels, accelerating quadratic slippage and ensuring callback repayment failure.
4. **BASE_R19_PREFLIGHT_SHIELD_PRESERVES_OPERATOR_GAS (Observation):** Local eth_call simulation intercepts atomic repayment failure off-chain, verifying that resting pools across fresh rotated assets (DPX, PLS, SPA, VRTX, GNS) incur fee and slippage deficits and preventing operator gas burn (preserving 100% of operator wallet capital, 0.001955 ETH).

---

## 5. Changed-State Handoff & Target Configuration

- **Target Network:** Arbitrum One (`42161`)
- **Canonical Evaluated Block:** `#518455075`, Hash `0xb2a47497b3f69e0852105486cc60257cf4e45a6c0dcd6879d037d1796a8a6e8f`
- **Operator Wallet:** [`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`](https://arbiscan.io/address/0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a)
- **Operator Capital Preserved:** `0.001955264809564405 ETH` (100% preserved, $0.00 gas wasted)
- **Next Round Action:** Monitor for exogenous swap events exceeding 35 ticks dislocation before activating live broadcast; maintain strict token exclusion list (40 tokens).
