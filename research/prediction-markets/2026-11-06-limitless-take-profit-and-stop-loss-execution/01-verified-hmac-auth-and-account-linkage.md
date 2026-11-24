# Artifact 01: Verified HMAC Authentication and Account Linkage

## Executive Summary
This document provides empirical verification that the HMAC-SHA256 credentials configured by the user are active and authorized on Limitless Exchange, while documenting the exact cryptographic relationship between the API key account and the local funding wallet.

---

## 1. Live Cryptographic Verification Results

Authentication query to `https://api.limitless.exchange` executed via `@limitless-exchange/sdk`:

```javascript
const client = new Client({
  baseURL: 'https://api.limitless.exchange',
  hmacCredentials: {
    tokenId: 'iiZX0AdlpkXpbHml',
    secret: 'rRJd6...'
  }
});
const profile = await client.portfolio.getProfile();
const tokens = await client.apiTokens.listTokens();
```

### Verified Platform Records
- **HTTP Status:** `200 OK`
- **User Account (EOA):** `0x8600eFb7156B8c034F69c759467c79a712e5BA03`
- **Internal User ID:** `1446392`
- **Platform Username:** `nim25`
- **Smart Wallet Contract:** `0x2f6Ac4FdF3fEEdbFf80C247f7AfcA67850B6A9d4`
- **Client Architecture:** `etherspot` (ERC-4337 Account Abstraction)
- **Rank:** Bronze (Effective Taker Fee: 300 bps / 3.0%)
- **Active Scopes:** `['trading']`

---

## 2. The Dual-Address Topology on Base L2

A live scan across both Ethereum addresses on Base L2 (`https://mainnet.base.org`) demonstrates the current asset distribution:

| Address Identity | Role | Native ETH | Circle USDC | CTF Allowance |
| :--- | :--- | :--- | :--- | :--- |
| **`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`** | Local `.env` Operator | `0.002295 ETH` (~$6.00) | **`5.255059 USDC`** | `0.00 USDC` |
| **`0x8600eFb7156B8c034F69c759467c79a712e5BA03`** | Limitless API Key Owner | `0.000000 ETH` | **`0.000000 USDC`** | `0.00 USDC` |

---

## 3. Order Placement Cryptographic Invariant

Every order submitted to the Limitless Central Limit Order Book (`POST /orders`) contains an EIP-712 typed signature struct:
```typescript
interface SignedOrderPayload {
  order: {
    salt: bigint;
    maker: string; // Must match the signing address
    signer: string;
    taker: string;
    tokenId: bigint;
    makerAmount: bigint;
    takerAmount: bigint;
    expiration: bigint;
    nonce: bigint;
    feeRateBps: number;
    side: number;
    signatureType: number;
    signature: string; // EIP-712 signature
  };
  ownerId: number; // Must match user ID from API token (1446392)
}
```

The Limitless Order Matching Engine (OME) enforces two security invariants:
1. `ecrecover(orderHash, signature) === order.maker`
2. `order.maker` must belong to `ownerId` (1446392).

Because `ownerId 1446392` belongs to `0x8600eFb7156B8c034F69c759467c79a712e5BA03`, submitting an order where `maker = 0xc75aAeBD...` returns `Cannot access other user's private profile`.

---

## 4. Operational Resolution Paths

### Path A: Trade with `0x8600eFb7...` (Fastest)
1. Transfer 0.50 USDC + 0.0005 ETH from `0xc75aAeBD...` to `0x8600eFb7...` on Base L2.
2. Add the private key of `0x8600eFb7...` to `~/.flashloan-agent/flashloan-skill/.env` as `OPERATOR_PRIVATE_KEY`.
3. Approve USDC to CTF Exchange (`0x05c748E2...`).
4. Run daemon.

### Path B: Trade with `0xc75aAeBD...`
1. Connect `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` to [limitless.exchange](https://limitless.exchange).
2. Generate a new API Key for this wallet under **Profile → API Keys**.
3. Update `LMTS_TOKEN_ID` and `LMTS_TOKEN_SECRET` in `.env`.
4. Approve USDC and run daemon.
