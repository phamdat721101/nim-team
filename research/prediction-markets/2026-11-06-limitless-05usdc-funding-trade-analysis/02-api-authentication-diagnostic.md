# Artifact 02: Limitless API Authentication Diagnostic & HMAC Architecture

## Executive Summary
This document analyzes the API authentication requirements of Limitless Exchange, diagnoses the `401 Unauthorized: Invalid or revoked API key` response encountered with the configured key, and details the developer specification for HMAC-SHA256 authenticated API tokens.

---

## 1. Authentication Test Results

When testing the configured key from `~/.flashloan-agent/flashloan-skill/.env` (`LIMITLESS_API_KEY`, 16 characters, prefix `iiZX0...`), multiple HTTP authentication permutations were evaluated:

| Endpoint | Header Sent | Response Code | Response Body |
| :--- | :--- | :--- | :--- |
| `GET /profiles/me` | `X-API-Key: iiZX0...` | `401 Unauthorized` | `{"message":"Invalid or revoked API key","error":"Unauthorized","statusCode":401}` |
| `GET /profiles/0xc75...` | `X-API-Key: iiZX0...` | `401 Unauthorized` | `{"message":"Invalid or revoked API key","error":"Unauthorized","statusCode":401}` |
| `GET /auth/api-tokens` | `X-API-Key: iiZX0...` | `401 Unauthorized` | `{"message":"Invalid or revoked API key","error":"Unauthorized","statusCode":401}` |
| `GET /profiles/0xc75...` | `Authorization: Bearer iiZX0...` | `401 Unauthorized` | `{"message":"Authentication required - provide X-API-Key header, HMAC headers, Identity header, or cookie","error":"Unauthorized","statusCode":401}` |

---

## 2. Root Cause Analysis: The HMAC-SHA256 Transition

According to the official Limitless Exchange documentation and `@limitless-exchange/sdk` (v0.3.16+):
1. **Deprecation of Static Keys:**
   > *"Legacy static API keys (`apiKey`) are deprecated and no longer issued to new users. AMM operations and order creation require HMAC-scoped API token auth or an explicit Privy identity token."*
2. **Two-Component Token Model:**
   When a developer creates an API key in the Limitless Web App (**Profile → API Keys / Developer Settings**), the platform outputs two distinct values:
   - **`Token ID` (`LMTS_TOKEN_ID`):** A public identifier, typically ~16 alphanumeric characters (matching the `iiZX0...` string provided).
   - **`Secret Key` (`LMTS_TOKEN_SECRET`):** A cryptographic secret key (base64 string) that is **shown only once** upon generation.

---

## 3. Cryptographic Signature Generation (SDK Implementation)

Every private request sent to Limitless requires three distinct headers calculated using HMAC-SHA256:

```typescript
function buildHMACMessage(timestamp: string, method: string, path: string, body: string): string {
  return `${timestamp}\n${method.toUpperCase()}\n${path}\n${body}`;
}

function computeHMACSignature(secret: string, timestamp: string, method: string, path: string, body: string): string {
  const key = Buffer.from(secret, 'base64');
  return crypto.createHmac('sha256', key)
               .update(buildHMACMessage(timestamp, method, path, body))
               .digest('base64');
}
```

The resulting HTTP request headers are:
```http
lmts-api-key: <LMTS_TOKEN_ID>
lmts-timestamp: 2026-11-06T16:30:00.000Z
lmts-signature: <base64 HMAC signature>
```

---

## 4. Resolution Steps for the Trader

To enable autonomous order submission:
1. Open [limitless.exchange](https://limitless.exchange) and log in with the operator wallet (`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`).
2. Navigate to **Profile → API Keys**.
3. If an existing token is displayed, note whether the Secret is accessible. If not, click **Create API Key / New Token**.
4. Copy both values:
   - **Token ID** (e.g. `iiZX0...`)
   - **Secret Key** (e.g. `44-character base64 secret`)
5. Update `~/.flashloan-agent/flashloan-skill/.env`:
   ```bash
   LMTS_TOKEN_ID=your_token_id_here
   LMTS_TOKEN_SECRET=your_secret_key_here
   ```
6. The trading daemon automatically detects both credentials and constructs signed HMAC requests.
