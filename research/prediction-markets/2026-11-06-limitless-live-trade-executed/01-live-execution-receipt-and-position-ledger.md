# Artifact 01: Live Execution Receipt and Position Ledger

## Executive Summary
This document records the exact telemetry, API response payload, and on-chain collateral deduction for the filled Limitless prediction order executed at timestamp `2026-11-06T16:55:05Z`.

---

## 1. Live Order Execution Telemetry

| Parameter | Value | Description |
| :--- | :--- | :--- |
| **Order ID** | `f5c1cfe8-bd7d-4be6-ba4b-c80025b70c75` | Limitless internal CLOB order identifier |
| **Target Market** | `eth-up-or-down-15-min-1793983500` | ETH Up or Down - 15 Min |
| **Condition ID** | `0x2c43241dd75382401941a64d0a237d6ff642a87b6be23201f6a0006417be097f` | Gnosis CTF Condition Identifier |
| **Market ID** | `456171` | Limitless numeric market index |
| **Outcome Token ID** | `60258238268434158648688740026859705175013446612365554694150370690895129788372` | ERC-1155 YES outcome position ID |
| **Order Side** | `BUY` | Acquired outcome shares |
| **Order Type** | `FOK` | Fill-Or-Kill market order |
| **Executed Stake** | `250274` (`0.250274 USDC`) | Exact collateral spent |
| **Outcome Shares** | `255869` (`0.255869 shares`) | Total shares credited to wallet |
| **Fill Price** | `0.978133 USDC` | Effective average fill price |
| **Expiration Deadline** | `2026-11-06T17:00:00.000Z` | Contract resolution epoch |
| **Order Status** | **`FILLED`** | Matched and confirmed |

---

## 2. On-Chain Collateral Ledger (Base L2)

Direct verification from the Base L2 JSON-RPC node (`https://mainnet.base.org`):

- **Collateral Token:** Native Circle USDC (`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`)
- **Trader Address:** `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`
- **Initial Balance (Prior to Order):** `4.255059 USDC`
- **Current Balance (Post Order):** `4.004785 USDC`
- **Net USDC Deducted:** **`0.250274 USDC`**
- **Liquid Reserve Remaining:** **`4.004785 USDC`** (Untouched and 100% safe)

---

## 3. Position Query Payload (Limitless Portfolio API)

```json
{
  "clob": [
    {
      "market": {
        "slug": "eth-up-or-down-15-min-1793983500",
        "status": "FUNDED",
        "title": "ETH Up or Down - 15 Min",
        "conditionId": "0x2c43241dd75382401941a64d0a237d6ff642a87b6be23201f6a0006417be097f",
        "expirationDate": "2026-11-06T17:00:00.000Z",
        "deadline": "2026-11-06T17:00:00.000Z"
      },
      "positions": {
        "yes": {
          "orderId": "f5c1cfe8-bd7d-4be6-ba4b-c80025b70c75",
          "openedAt": "2026-11-06T16:55:05.389Z",
          "cost": "250274",
          "fillPrice": "978133"
        }
      },
      "tokensBalance": {
        "no": "0",
        "yes": "255869"
      },
      "makerAddress": "0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a"
    }
  ]
}
```
