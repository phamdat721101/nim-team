# Evidence Ledger and Technical Specifications

This document catalogs verified on-chain contract addresses, cryptographic schemas, official API endpoints, and primary source citations governing Web3 prediction markets.

---

## 1. Verified Smart Contract Addresses

### 1.1 Polygon PoS (Chain ID `137` / `0x89`)

| Contract Name | Address | Function / Role |
|---|---|---|
| **`ConditionalTokens.sol` (CTF)** | [`0x4D97DCd97eC945f40cF65F87097ACe5EA0476045`](https://polygonscan.com/address/0x4D97DCd97eC945f40cF65F87097ACe5EA0476045) | ERC-1155 Conditional Token minting, splitting, merging, redemption |
| **`CTFExchange.sol`** | [`0x4bFb41d5B3570DeFd03C39a9A4D8dE6Bd8B8982E`](https://polygonscan.com/address/0x4bFb41d5B3570DeFd03C39a9A4D8dE6Bd8B8982E) | Primary settlement contract for EIP-712 binary orders |
| **`NegRiskAdapter.sol`** | [`0xd91E80cF2E7be2e162c6513ceD06f1dD0dA35296`](https://polygonscan.com/address/0xd91E80cF2E7be2e162c6513ceD06f1dD0dA35296) | Negative Risk multi-outcome market collateral coordinator |
| **`NegRiskExchange.sol`** | [`0xC5d563A36AE78145C45a50134d48A1215220f80a`](https://polygonscan.com/address/0xC5d563A36AE78145C45a50134d48A1215220f80a) | Negative Risk order matching settlement contract |
| **`USDC.e` (Bridged Collateral)** | [`0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174`](https://polygonscan.com/address/0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174) | Primary settlement token for Polymarket trading |
| **`Native USDC` (Circle)** | [`0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359`](https://polygonscan.com/address/0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359) | Native Circle USDC on Polygon |
| **UMA `OptimisticOracleV3`** | [`0x5953f2538F613E05badd832FEE7047671CEF02fa`](https://polygonscan.com/address/0x5953f2538F613E05badd832FEE7047671CEF02fa) | Optimistic oracle resolution & assertion engine |

### 1.2 Base L2 (Chain ID `8453` / `0x2105`)

| Contract Name | Address | Function / Role |
|---|---|---|
| **Limitless Exchange Core** | [`0x8b394145EeeEaBE9d3755490Ec8FecF274c10A2B`](https://basescan.org/address/0x8b394145EeeEaBE9d3755490Ec8FecF274c10A2B) | Fast-paced binary market settlement router |
| **Native USDC (Circle)** | [`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`](https://basescan.org/address/0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913) | Standard settlement currency on Base |

---

## 2. Official Network and API Endpoints

### 2.1 Polymarket Endpoints
- **CLOB REST API:** `https://clob.polymarket.com`
- **Gamma Market Metadata API:** `https://gamma-api.polymarket.com/markets`
- **Market Search Endpoint:** `https://gamma-api.polymarket.com/events`
- **WebSocket Feed:** `wss://ws-subscriptions-clob.polymarket.com/ws/market`
- **User WebSocket Feed (Private Orders/Trades):** `wss://ws-subscriptions-clob.polymarket.com/ws/user`

### 2.2 Kalshi Endpoints
- **REST API Base:** `https://api.elections.kalshi.com/trade-api/v2`
- **WebSocket Feed:** `wss://api.elections.kalshi.com/trade-api/v2/ws`

### 2.3 Limitless Endpoints
- **REST API Base:** `https://api.limitless.exchange`
- **Market Discovery:** `https://api.limitless.exchange/markets`

---

## 3. Cryptographic EIP-712 Specifications

### 3.1 ClobAuth Domain and Struct (API Authentication)
Used to derive API keys and authenticate private API requests without sending private keys over the network:

```json
{
  "types": {
    "EIP712Domain": [
      { "name": "name", "type": "string" },
      { "name": "version", "type": "string" },
      { "name": "chainId", "type": "uint256" }
    ],
    "ClobAuth": [
      { "name": "address", "type": "address" },
      { "name": "timestamp", "type": "string" },
      { "name": "nonce", "type": "uint256" },
      { "name": "message", "type": "string" }
    ]
  },
  "primaryType": "ClobAuth",
  "domain": {
    "name": "ClobAuthDomain",
    "version": "1",
    "chainId": 137
  }
}
```

### 3.2 CTFExchange Order Struct
Used to sign resting limit orders and market fills:

```json
{
  "types": {
    "EIP712Domain": [
      { "name": "name", "type": "string" },
      { "name": "version", "type": "string" },
      { "name": "chainId", "type": "uint256" },
      { "name": "verifyingContract", "type": "address" }
    ],
    "Order": [
      { "name": "salt", "type": "uint256" },
      { "name": "maker", "type": "address" },
      { "name": "signer", "type": "address" },
      { "name": "taker", "type": "address" },
      { "name": "tokenId", "type": "uint256" },
      { "name": "makerAmount", "type": "uint256" },
      { "name": "takerAmount", "type": "uint256" },
      { "name": "expiration", "type": "uint256" },
      { "name": "nonce", "type": "uint256" },
      { "name": "feeRateBps", "type": "uint256" },
      { "name": "side", "type": "uint8" },
      { "name": "signatureType", "type": "uint8" }
    ]
  },
  "primaryType": "Order",
  "domain": {
    "name": "CTFExchange",
    "version": "1",
    "chainId": 137,
    "verifyingContract": "0x4bFb41d5B3570DeFd03C39a9A4D8dE6Bd8B8982E"
  }
}
```

---

## 4. Evidence Citations and References

1. **Gnosis Conditional Tokens Framework Whitepaper:**
   - Author: Stefan George, Martin Köppelmann.
   - Core Concept: Combinatorial prediction markets with shallow state trees and independent condition IDs.
2. **UMA Optimistic Oracle v3 Technical Specification:**
   - Contract Interface: `OptimisticOracleV3Interface.sol`.
   - Economic Bond Security: $Bond \ge 2 \times \text{Transaction Gas Cost} + \text{Opportunity Cost}$.
3. **US District Court Memorandum Opinion in *KalshiEX LLC v. CFTC* (Case 1:23-cv-03283-JMC):**
   - Ruling: Event contracts based on political elections do not involve "gaming" or "unlawful activity" under CEA § 5c(c)(5)(C).
4. **Polymarket Developer Documentation & CLOB Client:**
   - Repository: `https://github.com/Polymarket/py-clob-client`
   - REST/WebSocket specifications for `CTFExchange`.
