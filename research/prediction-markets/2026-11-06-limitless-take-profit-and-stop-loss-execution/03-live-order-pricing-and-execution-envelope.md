# Artifact 03: Live Order Pricing & Execution Envelope

## Executive Summary
This document provides the exact order parameters, contract addresses, and execution envelope for executing the trade on Limitless Exchange (Base L2).

---

## 1. Target Market Telemetry
- **Venue:** Limitless Exchange (Base L2, Chain ID `8453`)
- **CTF Exchange Contract:** `0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5`
- **Fee Module Contract:** `0x7B6ffe5bA8B5ec7afB0AaBaE629D12dA5bC62565` (`COLLATERAL`)
- **Collateral Token:** Circle USDC (`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`)
- **Target Contract:** `btc-up-or-down-hourly-p-1793970309784`
- **Title:** BTC Up or Down Hourly
- **Current Odds:** UP $0.487 / DOWN $0.513
- **Order Book Depth:** 500 ask shares available at $0.510 USDC

---

## 2. Prepared Order Struct (EIP-712 Typed Data)

```typescript
const orderParams = {
  salt: 1793983200123n,
  maker: '0x8600eFb7156B8c034F69c759467c79a712e5BA03', // API Key Owner
  signer: '0x8600eFb7156B8c034F69c759467c79a712e5BA03',
  taker: '0x0000000000000000000000000000000000000000',
  tokenId: 21993499688184755230355869510227734667478244287655395395857616674460527151437n, // UP token
  makerAmount: 250000n, // 0.250000 USDC (6 decimals)
  takerAmount: 490196n, // 0.490196 Shares
  expiration: 1793986800n, // Expiration timestamp
  nonce: 0n,
  feeRateBps: 300, // 3.0%
  side: 0, // BUY
  signatureType: 0 // EOA
};
```

---

## 3. Two-Step Execution Checklist

| Step | Action | Command | Expected Outcome |
| :--- | :--- | :--- | :--- |
| **1** | Fund API Wallet | Send 0.50 USDC from `0xc75aAeBD...` to `0x8600eFb7...` | `0x8600eFb7...` has 0.50 USDC on Base L2 |
| **2** | Set Private Key | Add `0x8600eFb7...`'s private key to `.env` | Signer matches API Key account |
| **3** | Approve USDC | `node scripts/limitless-trader-daemon.mjs --approve` | CTF Exchange has 10.0 USDC allowance |
| **4** | Dispatch Live Trade | `node scripts/limitless-trader-daemon.mjs --live` | Submits 0.25 USDC order with take-profit / stop-loss |
