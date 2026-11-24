# 00 — TL;DR: Arbitrum Round 11 Screenshot Tokens, Root Cause Loss Analysis, Dynamic Borrow & Preflight Simulation Shield

> *Arbitrum Round 11 operational flash loan research & audit: provides a transparent mathematical proof answering "why it got lost in last trade", evaluates fresh candidate tokens from `/Users/phamdat/Desktop/token.png` (`rAAPL`, `GMX`, `PEAR`, `NST`) with zero reuse of prior assets, formulates a 5-tier dynamic borrow spectrum ($\ge 90\%$ allocation, $\ge \$50$ swap size), ingests Level-2 CLMM tick maps and approval events, eliminates operator buffer subsidies, and engages the Preflight Simulation Shield to prevent capital drain on resting AMM pools.*

---

### Key Execution & Research Highlights

1. **Root Cause Analysis: Why Round 10 Suffered a Loss**:
   - **The User's Inquiry**: *"why it got lost in last trade ?"*
   - **The Mathematical Reality**: In Round 10, the executor borrowed $55.000000 USDC and traded $50.000000 USDC across 6 sequential hops on Uniswap v3 (`USDC -> WETH -> RAIN -> WETH -> MOR -> WETH -> USDC`).
   - **The AMM Fee Toll**: The cumulative pool LP fees across the 6 hops were $0.05\% + 0.01\% + 0.01\% + 0.30\% + 0.30\% + 0.05\% = 0.72\%$.
   - **The Loss**: On a $50 swap, 0.72% fees + price impact amounted to **-$0.359150 USD**. The swaps returned only $49.640850 USDC.
   - **The Buffer Drain**: To repay the $55.000000 USDC flash loan to Morpho Blue, the contract absorbed $0.359150 USDC from the operator's $0.50 prefunded buffer.
   - **The Wallet Impact**: The contract swept the remaining $0.140850 USDC back to the operator wallet. Net effect: the operator wallet dropped from **1.162333 USDC** down to **0.803183 USDC** (net loss: -$0.359150 USDC).
   - **The Erroneous Labeling**: The Round 10 script mistakenly reported the operator's remaining wallet balance as "Profit Swept to Treasury". Round 11 unmasks this mechanism and establishes strict capital preservation invariants.

2. **Fresh Screenshot Tokens (`/Users/phamdat/Desktop/token.png`)**:
   - Strictly excluded all previously traded tokens: `RAIN` (Round 10), `MOR` (Round 10), `USDT` (Round 9), `ARB` (Round 9), `wstETH` (Round 8), `PENDLE` (Round 7), `MAGIC` (Round 7), `WBTC` (Round 6), `LINK`, `DAI`.
   - Ingested fresh candidates from the DexScreener trending screenshot:
     - **`rAAPL`** (Tokenized Apple Equity, Row 14, 5 bps fee pool `0x70A6...`, 18 dec)
     - **`GMX`** (Arbitrum Governance Token, Rows 6/13/16, 30 bps pool `0x135E...`, 18 dec)
     - **`PEAR`** (Pear Protocol, Rows 5/8, 30 bps pool `0x68EB...`, 18 dec)
     - **`NST`** (Nutrition Solution Token, Row 12, 30 bps pool `0x53D3...`, 18 dec)

3. **Level-2 Telemetry & Liquid Math Fee Toll Audit**:
   - Ingested live CLMM tick maps, liquidity depth, and base gas prices (0.020024 Gwei at block `#515427663`).
   - Captured 7 ERC-20 approval events over the last 50 blocks, detecting an active whale approval (max uint256 allowance to `0x777777777777AeC03fd955926DbF81597e66834C`).
   - Quoted exact round-trip returns for $50.000000 USDC on Arbitrum One RPC:
     - `rAAPL / USDC (5 bps)`: 50.00 USDC in $\to$ 49.901102 USDC out (net diff: **-$0.098898 USDC**, -0.20% fee toll)
     - `GMX / USDC (30 bps)`: 50.00 USDC in $\to$ 49.680015 USDC out (net diff: **-$0.319985 USDC**, -0.64% fee toll)
     - `PEAR via WETH (30 bps cross-pair)`: 50.00 USDC in $\to$ 49.611743 USDC out (net diff: **-$0.388257 USDC**, -0.78% fee toll)
     - `NST via WETH (30 bps cross-pair)`: 50.00 USDC in $\to$ 49.608283 USDC out (net diff: **-$0.391717 USDC**, -0.78% fee toll)

4. **Zero Buffer Subsidy & Preflight Simulation Shield**:
   - Under `nim-skill` (`nim-enforcer` verify-gate + `nim-guard`), operator prefunding was strictly set to **0 USDC**.
   - The contract required `minProfit = 1 wei` (strictly $> \$0$ real net profit).
   - In simulation on Arbitrum One RPC, `executeTriangularArbitrage` reverted with `InsufficientProfit` due to the resting AMM fee deficit.
   - The **Preflight Simulation Shield intercepted the transaction off-chain**, blocking broadcast and preventing the burning of operator funds.
   - **100% of operator capital preserved**: The operator wallet retained its full **0.803203 USDC** balance without losing a single wei!

---

### Core Comparative Metrics: Round 10 vs Round 11

| Metric | Round 10 (Screenshot Multi-Hop) | Round 11 (Real-Profit & Shield Audit) | Upgrade / Rationale |
|---|---|---|---|
| **Tokens Profiled** | RAIN, MOR (Row 3, 11) | **rAAPL, GMX, PEAR, NST** | 100% fresh rotation from `token.png` |
| **Borrow Funding** | $55.000000 USDC | **$55.000000 USDC** (Spectrum $55 - $105k) | Dynamic non-fixed funding spectrum |
| **Active Trade Volume** | $50.000000 USDC | **$50.000000 USDC** (90.91% allocation) | Strictly $\ge 90\%$ allocation enforced |
| **Minimum Swap Value** | $50.000000 USDC | **$50.000000 USDC** | Strictly $\ge \$50.00$ mandate satisfied |
| **Operator Buffer Subsidy** | 0.500000 USDC | **0.000000 USDC (Eliminated)** | Prevents masking of AMM LP fee losses |
| **AMM LP Fee Incurred** | -$0.359150 USDC (0.72%) | **$0.000000 (Shield Intercepted)** | Preflight Shield prevented capital drain |
| **Preflight Shield Status** | Broadcast with buffer | **INTERCEPTED_AVOIDED_LOSS** | Off-chain intercept on fee deficit |
| **Execution Status** | SUCCESS_ONCHAIN (with loss) | **PREFLIGHT_SHIELD_CAPITAL_PRESERVED** | Zero capital loss, 100% invariant pass |
| **Final Operator USDC** | 0.803183 USDC (decreased) | **0.803203 USDC (preserved)** | Zero wei burned, capital preserved |
| **Net Profit Invariant** | Erroneously labeled buffer | **Real Net Profit Invariant Enforced** | Honest math: only broadcast if net $> 0$ |
