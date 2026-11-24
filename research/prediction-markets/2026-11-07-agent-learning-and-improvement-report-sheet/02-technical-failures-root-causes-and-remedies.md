# Artifact 02: Technical Failures, Root Causes & Engineered Remedies

## Executive Summary
This document provides an in-depth engineering post-mortem of the five technical obstacles encountered during the live trading execution on Limitless Exchange (Base L2). Documenting these failure modes ensures future AI agents avoid repeating them.

---

## Failure Mode 1: Static API Key Deprecation vs. HMAC Token Signing
- **Observed Error:** `HTTP 401 Unauthorized: {"message": "Invalid or revoked API key"}`
- **Trigger:** Calling private endpoints (`/profiles/me`, `/orders`) passing a static 16-character string in `X-API-Key` or `Authorization: Bearer`.
- **Root Cause:** Limitless Exchange deprecated legacy static API keys. The new architecture uses scoped API tokens authenticated via **HMAC-SHA256 request signing**. The 16-character string (`iiZX0...`) was solely the public **Token ID** (`LMTS_TOKEN_ID`); every request requires an HMAC signature generated with the cryptographic **Secret Key** (`LMTS_TOKEN_SECRET`):
  $$\text{Signature} = \text{HMAC-SHA256}\left(\text{Secret}, \text{Timestamp} + \text{Method} + \text{Path} + \text{Body}\right)$$
- **Engineered Remedy:**
  1. Updated `.env` schema to require both `LMTS_TOKEN_ID` and `LMTS_TOKEN_SECRET`.
  2. Implemented `computeHMACSignature` in `scripts/limitless-trader-daemon.mjs` matching the official `@limitless-exchange/sdk` specification:
     ```typescript
     headers['lmts-api-key'] = tokenId;
     headers['lmts-timestamp'] = timestamp;
     headers['lmts-signature'] = signature;
     ```

---

## Failure Mode 2: Maker Address & API Token Owner Divergence
- **Observed Error:** `HTTP 401 / 403: {"message": "Cannot access other user's private profile. Use profiles/public/:address endpoint"}`
- **Trigger:** Initializing `OrderClient` with `OPERATOR_PRIVATE_KEY` (`0xc75aAeBD...`) while the API token was generated under browser wallet `0x8600eFb7...`.
- **Root Cause:** In the Limitless Order Matching Engine (OME), orders submitted via `POST /orders` require an `ownerId` parameter matching the API token caller. The engine cross-references `order.maker` against the authorized accounts for that `ownerId`. When the signer address does not match the token's registered account, the request is rejected as an unauthorized impersonation attempt.
- **Engineered Remedy:**
  1. Identified the dual-address topology on Base L2.
  2. Guided the operator to log in directly with `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` to generate credentials registered to user `1446394` (`nim2589`), aligning signer, maker, and API token owner.

---

## Failure Mode 3: Default Smart Wallet vs. External EOA Signatures
- **Observed Error:** `[ORDER SUBMISSION ERROR]: Signer does not match - you should use embedded address for smart wallet`
- **Trigger:** Submitting an order signed by the operator's native EOA private key.
- **Root Cause:** When an account logs into the Limitless web portal, Limitless automatically provisions an ERC-4337 smart wallet (Etherspot contract). The user profile defaults to `tradeWalletOption: "smartWallet"`. In smart wallet mode, the OME expects orders where `maker` is the smart wallet contract and `signer` is the Privy embedded key. External EOA signatures fail validation.
- **Engineered Remedy:**
  Dispatched an authenticated HMAC HTTP `PUT /profiles` request updating the profile mode:
  ```javascript
  await client.http.client.put('/profiles', {
    tradeWalletOption: 'eoa'
  });
  ```
  This updated the account to `client: "eoa"` and `tradeWalletOption: "eoa"`, enabling native EIP-712 EOA order matching.

---

## Failure Mode 4: Dual Allowance Requirement (CTF Exchange + Fee Module)
- **Observed Error:** `[ORDER SUBMISSION ERROR]: Insufficient collateral allowance for the order fee.`
- **Trigger:** Submitting a Fill-or-Kill (FOK) market buy order after having only approved the `CTFExchange` contract (`0x05c748E2...`).
- **Root Cause:** Unlike spot AMMs where fees are deducted directly from the swap pool, Limitless Base venues decouple token settlement from protocol fee collection:
  - Collateral settlement is executed by `CTFExchange.sol` (`0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5`).
  - Protocol fees (3.0% / 300 bps) are collected by `FeeModule.sol` (`0x7B6ffe5bA8B5ec7afB0AaBaE629D12dA5bC62565`).
  Both contracts pull collateral USDC independently via `transferFrom`. Without an allowance to `FeeModule.sol`, the order is rejected pre-match.
- **Engineered Remedy:**
  Broadcasted `approve(FeeModule, 10.0 USDC)` on Base L2:
  - Transaction Hash: `0x4a796f6953100692194a6a0477ebccde61f809b5c3624c13d273cd37407de8e9` (Block: `53968510`).
  - Enhanced `checkAndApproveUsdc()` in `scripts/limitless-trader-daemon.mjs` to verify and approve *both* contracts atomically.

---

## Failure Mode 5: API-Level vs. On-Chain Payout Redemption
- **Observed Error:** `REDEEM_ERROR: No server wallet found for this profile. Only server-managed wallets can use this endpoint.`
- **Trigger:** Calling `POST /portfolio/redeem` or `client.serverWallets.redeemPositions()` for an account in EOA mode after market resolution.
- **Root Cause:** Limitless's HTTP `/portfolio/redeem` endpoint is a custodial/sponsored service designed exclusively for server-managed child wallets. For native EOA accounts, the outcome tokens reside directly in the user's ERC-1155 balance on the Gnosis Conditional Tokens Framework (CTF) contract on Base L2. The API cannot execute transactions on behalf of an external EOA.
- **Engineered Remedy:**
  Executed direct on-chain redemption via ethers.js calling the canonical Gnosis CTF contract (`0xC9c98965297Bc527861c898329Ee280632B76e18`):
  ```solidity
  function redeemPositions(
      address collateralToken,      // 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913 (USDC)
      bytes32 parentCollectionId,   // 0x0000000000000000000000000000000000000000
      bytes32 conditionId,          // 0x2c43241dd75382401941a64d0a237d6ff642a87b6be23201f6a0006417be097f
      uint256[] indexSets           // [1, 2] (YES = 0b01, NO = 0b10)
  ) external;
  ```
  Confirmed in Block `53971264` (Tx: `0x2a25e089...`), instantly burning the 255,869 YES outcome tokens and crediting **`0.255869 USDC`** directly to the wallet.
