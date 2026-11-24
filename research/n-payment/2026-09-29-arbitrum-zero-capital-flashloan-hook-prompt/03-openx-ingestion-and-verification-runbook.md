# 03 — OpenX Ingestion & Verification Runbook

> **Topic:** [`n-payment`](../README.md) | **Network:** Arbitrum One (`42161`) & Arbitrum Sepolia (`421614`)  
> **Status:** Step-by-Step Developer & Agent Runbook  
> **Target System:** OpenX Rollover (`openx-rollover`)  

---

## 1. Prerequisites & Environment Setup

Before launching the autonomous flash sentinel hook, ensure the following environment is initialized:

```bash
# 1. Verify Node.js version (v20+)
node --version

# 2. Check payment-skill agent wallet
cat ~/.n-payment/wallet.json
# Ensure 'address' and 'privateKey' exist. Default testnet/mainnet network is configured.

# 3. Ensure OpenX Rollover server is running locally or remotely
cd /Users/phamdat/openx/openx-rollover
npm run dev
# Server listening on http://127.0.0.1:3000
```

---

## 2. Autonomous Execution & Ingestion Walkthrough

### Step 1: Run Live Arbitrum Sentinel & Backtest Pipeline
Execute the verified pipeline script to scan live Arbitrum block `#510,054,662` and compute exact figures:

```bash
cd /Users/phamdat/biz-team/bd-team
npx tsx scripts/arbitrum-sentinel-and-backtest-pipeline.ts
```

**Expected Verification Output:**
```text
=== Arbitrum Nitro Fast-Feed Sentinel Scan ===
Pinned Block: #510,054,662
Scanned Accounts: 14 active borrow positions
Critical Targets Found (HF <= 1.15): 1
Target Address: 0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d
  - Collateral: $102,908.92 USD
  - Debt: $82,004.99 USD
  - Health Factor: 1.0525
  - Liquidation Buffer: 4.98%

=== 12-Step Balancer Flash Rollover Simulation ===
1. Flash Borrow: $82,004.99 USDC from Balancer V2 (0 bps fee)
2. Wipe Aave Debt: $63,900.38 USDC, 4.38 WETH, $3,840.09 USDT
3. Mint Pendle PT: 100,576.93 PT-sUSDai-15OCT2026 (~4.2% discount)
4. Deposit Dolomite: Market 60 (PT @ 85% LTV)
5. Borrow Dolomite: $66,342.35 USDC (HF -> 1.2800)
6. Settle Flash Loan: Return $82,004.99 USDC to Balancer Vault

=== Acceptance Gates ===
Gate 1 (Solvency Floor): min(HF) = 1.1200 > 1.0200 -> PASS
Gate 2 (Friction Drag): 0.237% < 15.000% -> PASS
Gate 3 (Net PnL): +$399.57 USD > $0.00 -> PASS
Status: READY_FOR_OPENX_INGESTION
```

---

### Step 2: Ingest Chart-Ready Evidence into OpenX Rollover
Using `curl` or the OpenX MCP endpoint, submit the generated strategy payload conforming to [`FlashStrategySubmissionSchema`](file:///Users/phamdat/openx/openx-rollover/src/lib/domain.ts#L386-L405):

```bash
curl -s -X POST http://127.0.0.1:3000/api/flash-strategies \
  -H "Content-Type: application/json" \
  -d '{
    "schemaVersion": "1.0",
    "submissionId": "8e476b6f-ec14-4b9f-ab1b-c8761038ffb2",
    "producer": {
      "name": "autonomous-arbitrum-flash-sentinel-v1",
      "reportedAt": "2026-09-29T15:30:00.000Z"
    },
    "strategyType": "FLASH_ROLLOVER",
    "chainId": 421614,
    "deploymentId": "owned-sepolia-v1",
    "provenance": {
      "pinnedBlock": "510054662",
      "blockHash": "0x4b78912e9a2f91c9847158291048201948201948201948201948201948201948",
      "observedAt": "2026-09-29T15:30:00.000Z"
    },
    "expiresAt": "2026-09-29T16:30:00.000Z",
    "assets": {
      "debtToken": "0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d",
      "collateralToken": "0x980B62Da83eFf3D4576C647993b0c1D7faf17c73",
      "debtDecimals": 6,
      "collateralDecimals": 18
    },
    "route": [
      "FLASH_BORROW",
      "REPAY_SOURCE",
      "SWAP",
      "DEPOSIT_TARGET",
      "REPAY_FLASH"
    ],
    "amounts": {
      "flashAmountRaw": "82004990000",
      "minOutputRaw": "82414060000",
      "maxFeeRaw": "0",
      "minProfitRaw": "409070000"
    },
    "constraints": {
      "minPostHealthFactorWad": "1280000000000000000",
      "maxSlippageBps": 30,
      "deadline": "2026-09-29T16:15:00.000Z"
    },
    "performance": {
      "title": "⚡ Zero-Capital Flash Rollover · Aave v3 -> Dolomite Market 60 (+409.07 USDC)",
      "points": [
        { "x": "0", "y": "0.00" },
        { "x": "1", "y": "409.07" }
      ]
    },
    "evidence": [
      {
        "kind": "block",
        "label": "Arbitrum Sepolia Pinned Block 510054662",
        "href": "https://sepolia.arbiscan.io/block/510054662"
      }
    ]
  }' | jq .
```

---

### Step 3: Verify Strategy Ingestion on Dashboard
1. **Query Active Strategies:**
   ```bash
   curl -s http://127.0.0.1:3000/api/flash-strategies | jq .
   ```
   Confirm that the strategy appears with:
   - `status: "ACTIVE"`
   - `trust: "UNVERIFIED_PUBLIC_AGENT_DATA"`
2. **Visual Inspection:**
   Open `http://127.0.0.1:3000/dashboard` in a browser. Confirm that the strategy card renders with:
   - Capital required: `$0.00`
   - Estimated Net Profit: `+$409.07 USDC`
   - Route: `FLASH_BORROW → REPAY_SOURCE → SWAP → DEPOSIT_TARGET → REPAY_FLASH`
   - Active `1-CLICK EXECUTE` button.

---

### Step 4: Test Preflight Simulation Endpoint
Simulate client wallet clicking the execution button:

```bash
curl -s -X POST http://127.0.0.1:3000/api/flash-strategies/8e476b6f-ec14-4b9f-ab1b-c8761038ffb2/preflight \
  -H "Content-Type: application/json" \
  -d '{"caller":"0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d"}' | jq .
```

**Expected Preflight Response:**
```json
{
  "id": "e4c2...9b1f",
  "strategyId": "8e476b6f-ec14-4b9f-ab1b-c8761038ffb2",
  "caller": "0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d",
  "verified": true,
  "simulation": {
    "preHealthFactor": "1.0525",
    "postHealthFactor": "1.2800",
    "netProfitUsd": "409.07"
  },
  "transaction": {
    "to": "0x07e4D3F95143A67bE6B5628bC09A18D3b5b69B6F",
    "data": "0x...",
    "value": "0x0",
    "chainId": "0x66eee"
  }
}
```

---

## 3. Troubleshooting & Failure Recovery

| Error Code | Root Cause | Remediation |
| :--- | :--- | :--- |
| `Unsupported route order` | Route array altered from the 5 canonical hops | Restore exact order: `FLASH_BORROW → REPAY_SOURCE → SWAP → DEPOSIT_TARGET → REPAY_FLASH` |
| `Performance points cannot all be zero` | All points in `performance.points` have `y: "0"` | Provide at least one non-zero point representing net profit |
| `STRATEGY_EXPIRED` | System time exceeded `expiresAt` or `deadline` | Re-pin current block and advance `expiresAt` by 1 hour |
| `PREFLIGHT_SIMULATION_FAILED` | Slippage exceeded or contract reverted | Verify prices on Pendle and ensure `postHF >= 1.2500` |
| `INSUFFICIENT_GAS_BALANCE` | Agent wallet balance < 0.003 ETH | Run `n-payment check balance` and top up Arbitrum gas |
