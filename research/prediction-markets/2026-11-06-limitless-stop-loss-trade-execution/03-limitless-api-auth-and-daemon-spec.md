# Limitless API Authentication & Daemon Specification

## 1. The Limitless API Authentication Requirement

While on-chain transactions (such as USDC approval and CTF token redemptions) execute directly via Base RPC nodes, **order placement and matching on Limitless occur off-chain** via the Limitless Order Matching Engine (OME).

To submit orders via `@limitless-exchange/sdk`, the HTTP client requires a valid API key:

```typescript
const httpClient = new HttpClient({
  baseURL: 'https://api.limitless.exchange',
  apiKey: process.env.LIMITLESS_API_KEY // Must start with 'lmts_'
});

const orderClient = new OrderClient({
  httpClient,
  wallet // ethers.Wallet instance
});
```

---

## 2. Generating the API Key (30-Second Guide)

Because API keys are tied to user profiles and cryptographic signatures, generate the key directly from the official web application:

1. **Navigate to Platform:** Open [https://limitless.exchange](https://limitless.exchange) in a browser.
2. **Connect Wallet:** Connect the operator wallet (`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`) via MetaMask, Coinbase Wallet, or WalletConnect.
3. **Open Settings:** Click the profile icon in the top right corner $\to$ select **Profile** $\to$ navigate to **API Keys**.
4. **Generate Key:** Click **"Create API Key"** $\to$ label as `Flashloan-Agent-Trader` $\to$ copy the generated string (`lmts_xxxxxxxxxxxxxxxxx`).
5. **Add to Configuration:** Append the key to `~/.flashloan-agent/flashloan-skill/.env`:
   ```bash
   LIMITLESS_API_KEY=lmts_xxxxxxxxxxxxxxxxxxxxxxxx
   ```

---

## 3. Autonomous Execution Daemon Logic

Once `LIMITLESS_API_KEY` is present, running `scripts/limitless-trader-daemon.mjs --live` executes the full trading and risk cycle:

```mermaid
flowchart TD
    A["Daemon Startup: node limitless-trader-daemon.mjs --live"] --> B["Verify Base USDC Balance (5.255 USDC)"]
    B --> C["Check On-Chain Allowance to 0x05c748E2..."]
    C -->|Allowance < 0.25| D["Broadcast On-Chain approve() Transaction"]
    C -->|Allowance >= 0.25| E["Poll Active 5m/15m Markets"]
    D --> E
    E --> F["Wait for 4-Minute Strike Window (sec 210 - 250)"]
    F --> G["Evaluate CVD & Spot Momentum vs Price to Beat"]
    G --> H["Submit EIP-712 Order via OrderClient (Sized at $0.25)"]
    H --> I["Monitor Outcome Settlement"]
    I --> J["Strict Loss Cap Respected: Max Loss <= $0.25 USDC"]
```
