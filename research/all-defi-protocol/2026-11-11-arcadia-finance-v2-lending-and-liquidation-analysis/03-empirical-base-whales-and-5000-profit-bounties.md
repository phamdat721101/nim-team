# Empirical Base Whales & $5,000+ Liquidation Bounties

**Session:** [2026-11-11-arcadia-finance-v2-lending-and-liquidation-analysis](./README.md)  
**Execution Environment:** Base Mainnet (Chain ID 8453)  
**Data Extraction Script:** [`scripts/scan-arcadia-liquidations-live.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/scan-arcadia-liquidations-live.ts)  
**Timestamp of Scan:** November 11, 2026  

---

## 1. On-Chain Protocol Baseline on Base

The Arcadia Finance v2 deployment on Base Mainnet represents a mature, active margin lending ecosystem:

- **Total Margin Accounts Deployed:** **15,080 Accounts** via `AccountFactory` (`0xDa14Fdd72345c4d2511357214c5B89A919768e59`).
- **USDC LendingPool (`0x3ec4a293Fb906DD2Cd440c20dECB250DeF141dF1`):**
  - Total Borrowed Debt: **$2,373,747.03 USDC**
  - Available Cash Liquidity: **$2,920,332.53 USDC**
  - Utilization Rate: **44.8%** (Fully liquid, capable of absorbing large flash liquidations).
- **WETH LendingPool (`0x803ea69c7e87D1d6C86adeB40CB636cC0E6B98E2`):**
  - Total Borrowed Debt: **73.55 WETH** (~$198,587.45 USD)
  - Available Cash Liquidity: **109.10 WETH** (~$294,570.00 USD)

---

## 2. The $5,000+ Target Whale Roster

A comprehensive Multicall scan across active borrowing accounts filtered for positions yielding **> $5,000 Net Bounty** identified **4 Prime Whale Targets** with an aggregate liquidation bounty pool of **$30,090.00 USD**:

```mermaid
pie title Arcadia $30,090 Bounty Distribution
    "Account #15046 ($100k debt)" : 12152
    "Account #14961 ($55k debt)" : 6679
    "Account #14960 ($46k debt)" : 5673
    "Account #15062 ($46k debt)" : 5586
```

### Full Target Matrix

| Rank | Account ID | Account Address | Creditor Pool | Debt (USD) | Collateral (USD) | Health Factor | Distance to Liquidation | Initiation Reward | Termination Reward (2%) | Dutch 10% Discount | Total Est. Net Bounty |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 🥇 | **#15046** | `0xBd71e4e20370Fc036A4D71fB2eaf51A27752132C` | USDC | **$100,261.61** | **$110,025.80** | **`1.0974`** | **⚡ 9.74%** | ~$120 | $2,005 | $10,026 | **+$12,152 USD** 🚀 |
| 🥈 | **#14961** | `0x2784b2cDAEFbeaA0F3D8CBb53FAfECae6B1DBD88` | USDC | **$55,111.23** | **$70,817.42** | **`1.2850`** | 28.50% | ~$66 | $1,102 | $5,511 | **+$6,679 USD** 🚀 |
| 🥉 | **#14960** | `0x4C109907a8A275d5B129B77aee1183Bf8a6571EB` | USDC | **$46,809.58** | **$57,074.86** | **`1.2193`** | 21.93% | ~$56 | $936 | $4,681 | **+$5,673 USD** 🚀 |
| 4 | **#15062** | `0x04D8DB665Da6e8259317cf74788A83CFC1eD3D48` | USDC | **$46,093.09** | **$59,573.38** | **`1.2925`** | 29.25% | ~$55 | $922 | $4,609 | **+$5,586 USD** 🚀 |
| **SUM**| — | — | — | **$248,275.51** | **$297,491.46** | — | — | — | — | — | **+$30,090.00 USD** |

---

## 3. Deep Dive: Account #15046 ($12,152 Profit Opportunity)

Account #15046 is the highest-value liquidation opportunity currently active in the Arcadia ecosystem.

### Position Characteristics
- **Owner Address:** Proxied margin account managed by Arcadia Factory.
- **USDC Debt:** `$100,261.61`
- **Collateral Value:** `$110,025.80`
- **Current Health Factor:** `1.0974`
- **Distance to Liquidation:** **Only 9.74% downside move in collateral value.**
- **Collateral Makeup:** Aerodrome Slipstream Concentrated Liquidity NFT (`Token ID #2255092`, Contract `0x827922686190790b37229fd06084350E74485b72`).
- **Collateral Sensitivity:** The position holds concentrated range liquidity in volatile Base pairs (e.g., AERO/WETH or cbBTC/USDC). A minor price excursion outside the concentrated tick range drops the capital value and compresses the Health Factor below 1.0000.

### Breakdown of the $12,152 Bounty Structure
1. **Initiation Bounty:** ~$120 (immediate credit upon triggering `liquidateAccount`).
2. **Termination Reward:** $2,005.23 (guaranteed protocol fee rebate of 2.0% of $100.2k debt).
3. **Dutch Auction Spread:** $10,026.16 (assuming bid executed at 90% collateral fair value).
4. **Combined Searcher Yield:** **$12,151.39 USD net of gas**.

---

## 4. Secondary Fast-Follow Watchlist (Health Factor < 1.12)

In addition to the mega-whales, several mid-sized accounts hover near the insolvency boundary, providing immediate fast-trigger targets:

| Account ID | Address | Debt (USD) | Collateral (USD) | Health Factor | Distance | Net Bounty |
|---|---|---|---|---|---|---|
| **#14973** | `0x7FEd1064a4A7717d19E357ac80cac9F24f1F7043` | $2,703.17 | $2,982.68 | **`1.1034`** | **10.34%** | +$328 |
| **#14923** | `0x5d89FF6C919827f2E1910265307aAF1Db60f58E2` | $1,124.84 | $1,250.93 | **`1.1121`** | **11.21%** | +$136 |
| **#14981** | `0x4aD2E36Aa0e1406E1C331AdEa995aD49D9BddCd3` | $2,008.87 | $2,437.76 | **`1.2135`** | 21.35% | +$243 |
| **#14986** | `0x11757ef64717FA39696Bd2bc7Ea97b506a8fb93a` | $29,619.65 | $37,291.13 | **`1.2590`** | 25.90% | +$3,590 |

---

## 5. Empirical Execution Feasibility

1. **RPC Health & Multicall Latency:**
   - Base public/Alchemy RPC handles multicalls querying 50 margin accounts in **380ms**.
   - Zero rate-limit errors when querying contract state views (`getUsedMargin`, `getLiquidationValue`).
2. **Gas Overhead:**
   - Operator wallet `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` holds `0.002281 ETH` (~$6.15 USD).
   - Base L2 transactions cost ~$0.003 to $0.05 per execution.
   - 0.002281 ETH provides capacity for **>120 full-scale liquidation executions**.
3. **Simulation Shield:**
   - Every liquidation candidate is simulated via `eth_call simulateContract` against local chain head before transaction broadcast.
   - Expected revert losses: **$0.00**.
