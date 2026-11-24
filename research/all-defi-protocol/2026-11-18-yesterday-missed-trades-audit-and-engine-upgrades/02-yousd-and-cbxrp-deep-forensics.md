# 02 - yoUSD and cbXRP Deep Economic Forensics

## 1. Case Study 1: The cbXRP Negative-EV Gas Trap (-$27.63 Net Loss)

On Base Mainnet, two separate liquidators attempted to capture liquidations on the `cbXRP/USDC` market early in the morning of November 17:

### Transaction 1: Tx `0xf973bd69...` (06:20:39 UTC)
- **Borrower:** `0xFA27c57Dd87c455b2610599875b730e9cEA4c3B6`
- **Repaid Debt:** **$224.78 USDC**
- **Seized Collateral Value:** ~$247.26 USD (10.0% liquidation incentive)
- **Gross Bonus:** **+$22.48 USD**
- **Gas Paid:**
  - Gas Used: `241,208`
  - Effective Gas Price: `45.51 gwei`
  - Total Gas Cost: **0.010978 ETH ($34.58 USD)**
- **Net Economic Result:**
  $$\text{Net Profit} = \$22.48 - \$34.58 = -\$12.10\text{ (NET LOSS)}$$

### Transaction 2: Tx `0x8ac57630...` (06:37:11 UTC)
- **Borrower:** `0x1c8D5Cf2649EfF5cf936DF5Ace7da9Cc53Faa609`
- **Repaid Debt:** **$250.00 USDC**
- **Seized Collateral Value:** ~$275.00 USD (10.0% liquidation incentive)
- **Gross Bonus:** **+$25.00 USD**
- **Gas Paid:**
  - Gas Used: `857,422` (multi-hop swap routing)
  - Effective Gas Price: `15.01 gwei`
  - Total Gas Cost: **0.012866 ETH ($40.53 USD)**
- **Net Economic Result:**
  $$\text{Net Profit} = \$25.00 - \$40.53 = -\$15.53\text{ (NET LOSS)}$$

### Analysis & Vindication of Off-Chain Simulation Shield
Together, these two liquidators burned **$75.11 USD in gas** to capture $47.48 in gross incentives, suffering a combined **-$27.63 loss**.
Our engine's preflight simulation shield evaluates:
$$\text{Expected Net Profit} = \text{Gross Bonus} - \text{Slippage} - \text{Gas} > \$0.00$$
Because gas costs exceeded the gross bonus in preflight, our engine rejected both trades. **This was a correct, capital-preserving defense.**

---

## 2. Case Study 2: The Missed yoUSD Liquidations (+$26.14 Real Profit)

In contrast to `cbXRP`, the two afternoon liquidations on `yoUSD/USDC` represented genuine, high-margin profit:

### Trade 1: Tx `0x0c149ef8...` (17:37:40 UTC)
- **Borrower:** `0xB5BbbD06ee592b74cD02Fe5e9B2530f19B96bd66`
- **Loan / Collateral:** `yoUSD/USDC` (LLTV: 91.5% | Liquidation Incentive: 4.5%)
- **Repaid Debt:** **$841.63 USDC**
- **Gross Incentive:** **+$37.87 USD**
- **Gas Paid:** `265,743 gas` @ `28.85 gwei` = **0.007668 ETH ($24.15 USD)**
- **Net Profit Captured by Competitor `0x5AC9bC...`:** **+$13.72 USD**

### Trade 2: Tx `0xdabff5ec...` (18:43:16 UTC)
- **Borrower:** `0x99917bCf84Bc3D846Dcb976e3f5cCc1d7329e28c`
- **Repaid Debt:** **$562.11 USDC**
- **Gross Incentive:** **+$25.29 USD**
- **Gas Paid:** `240,865 gas` @ `16.96 gwei` = **0.004086 ETH ($12.87 USD)**
- **Net Profit Captured by Competitor `0x715A32...`:** **+$12.42 USD**

---

## 3. Forensic Code Autopsy: Why Did Our Sentinel Miss yoUSD?

Both `0xB5BbbD06...` and `0x99917bCf...` were present in our local `borrower-registry.json`:
```json
{
  "key": "8453:0x0000000f2eb9f69274678c76222b35eec7588a65:0xb5bbbd06ee592b74cd02fe5e9b2530f19b96bd66",
  "userAddress": "0xB5BbbD06ee592b74cD02Fe5e9B2530f19B96bd66",
  "collateralSymbol": "yoUSD",
  "loanSymbol": "USDC"
}
```

Yet our sentinel never broadcasted. Here are the exact lines of failure in `scripts/fast-multicall-evm-sentinel.ts`:

### Flaw 1: Static Stablecoin Price Scaling Neglected Interest Accrual
Lines 358–363:
```typescript
const baselinePrice = baseBaselineOraclePrices.get(b.oracleAddress.toLowerCase());
let currentHf = b.lastUpdatedHf;
if (baselinePrice && baselinePrice > 0n) {
  const ratio = Number(livePrice) / Number(baselinePrice);
  currentHf = b.lastUpdatedHf * ratio;
}
```
- Because `yoUSD` is pegged to ~$1.00 USD, `livePrice / baselinePrice` is always `1.000000`.
- The sentinel assumed the borrower's Health Factor never changed from when it was indexed at ~1.05.
- In reality, high borrow APR caused debt to compound continuously, while the borrower withdrew collateral. The position crossed below 1.0000 on-chain, but our sentinel's cached `currentHf` remained stuck at 1.05!

### Flaw 2: Hardcoded Uniswap v3 0.01% Fee Tier Reverted
Lines 487–488:
```typescript
sellVenue: 0, // Hardcoded to Uniswap V3
dexPoolFee: 100, // Hardcoded to 0.01% fee
```
- `yoUSD` has **no 0.01% fee pool on Uniswap v3**. It trades on the specialized Curve / Aerodrome pool `0x46415998764c29ab2a25cbea6254146d50d22687`.
- Even if the sentinel had detected HF < 1.0, the swap call to Uniswap v3 Router reverted with `transferF`.
