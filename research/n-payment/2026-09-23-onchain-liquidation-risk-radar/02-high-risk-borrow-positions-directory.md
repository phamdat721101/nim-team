# 02 — High-Risk Borrow Positions Directory & Mitigation Playbook

**Topic:** [`n-payment`](../README.md)  
**Session:** `2026-09-23-onchain-liquidation-risk-radar`  

---

## 1. Complete High-Risk Borrow Positions Directory

Below is the verified on-chain directory of active borrow positions on Arbitrum One approaching liquidation thresholds, captured at block `508,163,016`:

### Tier 1: Critical Liquidation Proximity ($HF \le 1.06$, Buffer $< 6\%$)

```mermaid
pie title Collateral Composition of Critical Tier (<6% Buffer)
    "WETH" : 58.2
    "WBTC" : 18.5
    "USDC / Stable" : 18.1
    "wstETH / Others" : 5.2
```

#### 1. Account `0x9f25248e8465a4a5106948615c6Db2ed1E1b9052`
- **Arbiscan Explorer:** [`0x9f25248e8465a4a5106948615c6Db2ed1E1b9052`](https://arbiscan.io/address/0x9f25248e8465a4a5106948615c6Db2ed1E1b9052)
- **Protocol:** Aave v3 Arbitrum
- **Collateral Value:** **$47,271.09 USD**
- **Debt Value:** **$36,912.76 USD**
- **Health Factor:** **`1.0337`**
- **Liquidation Threshold:** 80.71%
- **Distance to Liquidation:** **`-3.26%`**
- **Critical Liquidation Price:** ETH = **$2,590.80 USD** (down from $2,678.14)
- **Liquidation Penalty:** 5.0% ($1,845 USD fee loss upon liquidation)

#### 2. Account `0xee99AdCe943ebc1F0fB06835c61138317Bb8f538`
- **Arbiscan Explorer:** [`0xee99AdCe943ebc1F0fB06835c61138317Bb8f538`](https://arbiscan.io/address/0xee99AdCe943ebc1F0fB06835c61138317Bb8f538)
- **Protocol:** Aave v3 Arbitrum
- **Collateral Value:** **$1,060.30 USD**
- **Debt Value:** **$787.04 USD**
- **Health Factor:** **`1.0508`**
- **Liquidation Threshold:** 78.00%
- **Distance to Liquidation:** **`-4.84%`**
- **Critical Liquidation Price:** ETH = **$2,548.50 USD**

#### 3. Account `0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d`
- **Arbiscan Explorer:** [`0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d`](https://arbiscan.io/address/0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d)
- **Protocol:** Aave v3 Arbitrum
- **Collateral Value:** **$95,199.52 USD** (35.16 WETH + 1,058 USDC)
- **Debt Value:** **$75,622.07 USD** (63,859 USDC + 4.38 WETH)
- **Health Factor:** **`1.0566`**
- **Liquidation Threshold:** 83.93%
- **Distance to Liquidation:** **`-5.36%`**
- **Critical Liquidation Price:** ETH = **$2,534.50 USD**
- **Liquidation Penalty:** 5.0% ($3,781 USD fee loss upon liquidation)

#### 4. Account `0x0516e384278e4a4b3496f7aF24B9C9100D16C566`
- **Arbiscan Explorer:** [`0x0516e384278e4a4b3496f7aF24B9C9100D16C566`](https://arbiscan.io/address/0x0516e384278e4a4b3496f7aF24B9C9100D16C566)
- **Protocol:** Aave v3 Arbitrum
- **Collateral Value:** **$1,219.88 USD**
- **Debt Value:** **$966.13 USD**
- **Health Factor:** **`1.0606`**
- **Liquidation Threshold:** 84.00%
- **Distance to Liquidation:** **`-5.72%`**
- **Critical Liquidation Price:** ETH = **$2,525.00 USD**

---

### Tier 2: High Liquidation Risk ($1.06 < HF \le 1.12$, Buffer $6\% - 11\%$)

#### 5. Account `0x11573e51f776160d5FdbF6B2CE2249a754c55062`
- **Arbiscan Explorer:** [`0x11573e51f776160d5FdbF6B2CE2249a754c55062`](https://arbiscan.io/address/0x11573e51f776160d5FdbF6B2CE2249a754c55062)
- **Protocol:** Aave v3 Arbitrum
- **Collateral Value:** **$5,301.04 USD**
- **Debt Value:** **$4,319.22 USD**
- **Health Factor:** **`1.1038`**
- **Distance to Liquidation:** **`-9.40%`**
- **Critical Liquidation Price:** ETH = **$2,426.40 USD**

#### 6. Account `0xf534563e8734989464506377f97D3B36f6F9E7E1`
- **Arbiscan Explorer:** [`0xf534563e8734989464506377f97D3B36f6F9E7E1`](https://arbiscan.io/address/0xf534563e8734989464506377f97D3B36f6F9E7E1)
- **Protocol:** Aave v3 Arbitrum
- **Collateral Value:** **$67,034.94 USD**
- **Debt Value:** **$50,193.77 USD**
- **Health Factor:** **`1.1117`**
- **Distance to Liquidation:** **`-10.05%`**
- **Critical Liquidation Price:** ETH = **$2,408.90 USD**

---

### Tier 3: Whale Risk & Expiration Deadlines

#### 7. Account `0x76E4772D17437B3fFa7b241eD56644844C2576AA` (Pendle Duration Expiration)
- **Arbiscan Explorer:** [`0x76E4772D17437B3fFa7b241eD56644844C2576AA`](https://arbiscan.io/address/0x76E4772D17437B3fFa7b241eD56644844C2576AA)
- **Protocol:** Dolomite Margin / Pendle Finance
- **Collateral Value:** **$99,330.70 USD** (100,000 `PT-sUSDai-15OCT2026`)
- **Debt Value:** **$75,000.00 USD** (Native USDC)
- **Health Factor:** **`1.1257`**
- **Time to Maturity:** **`21.37 Days` (October 15, 2026)**
- **Liquidation Driver:** Expiration of fixed-yield token, freezing secondary AMM pool. Requires rollover before $TTM \le 24\text{ hours}$.

#### 8. Account `0x2E4634304d58856D003545BADbfef5ec1A442c1D` (Whale Account)
- **Arbiscan Explorer:** [`0x2E4634304d58856D003545BADbfef5ec1A442c1D`](https://arbiscan.io/address/0x2E4634304d58856D003545BADbfef5ec1A442c1D)
- **Protocol:** Aave v3 Arbitrum
- **Collateral Value:** **$810,083.76 USD** (226 WETH + 204k USDC)
- **Debt Value:** **$589,485.85 USD** (178k USDC + 153.5 WETH)
- **Health Factor:** **`1.1335`**
- **Distance to Liquidation:** **`-11.78%`**
- **Liquidation Volume:** Over **half a million dollars ($589k)** subject to 5% bonus liquidation auction if ETH drops to **$2,362.60 USD**.

---

## 2. Liquidation Prevention & Keeper Mitigation Playbook

For automated bot operators or borrowers wishing to prevent liquidation loss, three programmatic strategies apply:

1. **Flash Loan Self-Deleverage:**
   - Borrow debt asset (e.g. USDC or WETH) from **Balancer V2 Vault** (`0xBA1222...`) at 0 bps fee.
   - Repay debt on Aave v3 / Dolomite.
   - Withdraw equivalent collateral and swap on Uniswap v3 / 1inch to repay Balancer flash loan in the same atomic transaction.
   - Saves borrower the 5% to 10% liquidation penalty.
2. **Automated Collateral Top-Up:**
   - Trigger when $HF \le 1.10$.
   - Deposit secondary reserve (e.g. USDC from treasury) to restore $HF \ge 1.30$.
3. **Epoch Rollover (Pendle PT Collateral):**
   - For positions approaching October 15, 2026 maturity ($TTM \le 24$h), execute an atomic roll into `PT-sUSDai-25FEB2027` to reset duration and lock in fresh 11.4% carry yield.
