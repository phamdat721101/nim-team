# 04 — Managing Fomo Accounts with Autonomous Agents: Complete Implementation Guide

## 1. Problem Statement & Executive Blueprint

When a user logs into **FOMO** (`fomo.family` or the mobile app) via Apple ID, Google, Email, or Web3 auth, Fomo provisions an account address (e.g. `7xK...` on Solana or `0x...` on Base / Robinhood Chain).

The objective is: **How can an autonomous AI agent or trading bot take programmatic control of this account to analyze, execute, and manage trades inside Fomo without requiring manual human clicks or FaceID verification?**

```
+-----------------------------------------------------------------------------------+
|               Four Architectures to Manage a Fomo Account via Agent               |
|                                                                                   |
|  [Path 1: Exported Key Signer]             [Path 2: Session Bearer JWT Token]     |
|  Export private key from Fomo Settings;    Extract auth token from browser;       |
|  agent signs on-chain transactions         agent calls Fomo's internal APIs;      |
|  directly (balances reflect in Fomo UI).   benefits from 100% gas sponsorship.    |
|                                                                                   |
|  [Path 3: EIP-7702 Session Delegation]     [Path 4: Copy-Trade Mirroring]         |
|  Create scoped agent sub-key with spend    Agent trades on public wallet;         |
|  limits ($100/day) & token allowlists      Fomo account automatically copy-trades |
|  (Cobo Agentic Wallet standard).           agent without giving agent any keys!   |
+-----------------------------------------------------------------------------------+
```

---

## 2. Path 1: Exported Key Signer (Direct On-Chain Autonomous Management)

Because Fomo operates a **non-custodial smart wallet model**, users maintain sovereign ownership of their keys.

### Step 1: Export Private Key from Fomo
1. Open the Fomo App (or web at `fomo.family`).
2. Go to **Profile** $\longrightarrow$ **Settings** $\longrightarrow$ **Security & Wallets**.
3. Select **Export Private Key** and authorize via FaceID / TouchID / Password.
4. You will receive:
   - **Solana:** Base58-encoded 64-byte secret key (or byte array).
   - **EVM (Base / Robinhood Chain):** 32-byte hexadecimal private key (`0x...`).

### Step 2: Configure the Agent Runtime
Save the key in your secure agent environment file (`~/.fomo-agent/.env`):
```env
FOMO_SOLANA_PRIVATE_KEY="5J3m..."
FOMO_EVM_PRIVATE_KEY="0xabcdef1234567890..."
```

### Step 3: Autonomous Execution Script
When the agent executes a swap using this key, the on-chain transactions directly modify your Fomo account's token balances. When you open the Fomo app, the new tokens and PnL **instantly reflect in your Fomo portfolio UI!**

```typescript
// scripts/lib/fomo-direct-signer.ts
import { Keypair, Connection, VersionedTransaction } from '@solana/web3.js';
import bs58 from 'bs58';
import { createWalletClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { base } from 'viem/chains';

// 1. Solana Agent Management
export function getFomoSolanaAgent(connectionUrl: string) {
  const secretKey = bs58.decode(process.env.FOMO_SOLANA_PRIVATE_KEY!);
  const keypair = Keypair.fromSecretKey(secretKey);
  const connection = new Connection(connectionUrl, 'confirmed');

  console.log(`[FOMO AGENT] Managing Solana Account: ${keypair.publicKey.toBase58()}`);

  return {
    keypair,
    connection,
    async executeSolanaSwap(transaction: VersionedTransaction) {
      transaction.sign([keypair]);
      const txid = await connection.sendTransaction(transaction, { maxRetries: 3 });
      await connection.confirmTransaction(txid, 'confirmed');
      return txid;
    }
  };
}

// 2. EVM Agent Management (Base & Robinhood Chain)
export function getFomoEvmAgent() {
  const account = privateKeyToAccount(process.env.FOMO_EVM_PRIVATE_KEY! as `0x${string}`);
  const client = createWalletClient({
    account,
    chain: base,
    transport: http()
  });

  console.log(`[FOMO AGENT] Managing EVM Account: ${account.address}`);
  return { account, client };
}
```

---

## 3. Path 2: Session Bearer JWT Token (Headless API Trading with Sponsored Gas)

If you want the agent to trade **through Fomo's native backend infrastructure**—taking advantage of **zero-gas sponsorship** via Fomo's fee payer (`AgmLJBM...` on Solana) and automated DFlow / Relay routing:

### Step 1: Extract the Session Token
1. Open Chrome / Brave and log in to `https://fomo.family`.
2. Press `F12` to open DevTools $\longrightarrow$ **Network** tab.
3. Perform any minor action (e.g. view a token profile or refresh the leaderboard).
4. Inspect request headers sent to `api.fomo.family`:
   ```http
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
5. Copy the Bearer JWT token into your agent configuration: `FOMO_SESSION_JWT`.

### Step 2: Agent Programmatic Trading Client
The agent uses this token to request quotes and execute trades directly through Fomo's endpoints:

```typescript
// scripts/lib/fomo-api-client.ts
export class FomoApiClient {
  private baseUrl = 'https://api.fomo.family/v1';
  private authToken: string;

  constructor(jwtToken: string) {
    this.authToken = jwtToken;
  }

  private get headers() {
    return {
      'Authorization': `Bearer ${this.authToken}`,
      'Content-Type': 'application/json',
      'User-Agent': 'FomoAgent/1.0.0'
    };
  }

  /**
   * Fetches an optimal swap quote through Fomo's routing engine
   */
  public async getQuote(params: {
    chain: 'solana' | 'base' | 'robinhood';
    inputToken: string;
    outputToken: string;
    amountIn: string;
  }) {
    const res = await fetch(`${this.baseUrl}/trade/quote`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(params)
    });
    return await res.json();
  }

  /**
   * Dispatches the trade for gas-sponsored backend execution
   */
  public async executeTrade(quoteId: string, slippageBps = 100) {
    const res = await fetch(`${this.baseUrl}/trade/execute`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({
        quoteId,
        slippageBps,
        timestamp: Date.now()
      })
    });
    return await res.json();
  }
}
```

---

## 4. Path 3: EIP-7702 / ERC-4337 Session Key Delegation (The Safe Agentic Wallet Standard)

For users who want maximum security, the **Session Key Delegation** pattern ensures the agent **never holds your master private key**.

### How It Works
1. **Delegation Contract:** The master Fomo smart account signs a time-bound delegation policy authorizing an **Agent Sub-Key**:
   - **Allowed Actions:** Only `swapExactTokensForTokens` or `DFlowSwap`.
   - **Spending Limit:** Maximum $100 USD equivalent per 24 hours.
   - **Validity:** Auto-expires in 7 days.
   - **Emergency Kill Switch:** Master account can revoke the sub-key instantly in the Fomo UI.
2. **Execution:** The agent signs transactions with its ephemeral sub-key. Paymasters and bundlers verify the delegation signature and execute the trade on behalf of the user's Fomo account.

```
+-----------------------------------------------------------------------------------+
|                     Session Key Delegated Agent Execution                         |
|                                                                                   |
|  [User Master Fomo Account]                                                       |
|         |                                                                         |
|         v Signs EIP-7702 Delegation Pact (Max $100/day, Exp: 7 days)             |
|  [Agent Ephemeral Sub-Key (0xAgent...)]                                           |
|         |                                                                         |
|         v Agent Autonomous Decision (e.g. Buy $25 of Tokenized Stock)             |
|  [Bundler / Paymaster]                                                            |
|         |                                                                         |
|         v Verifies Pact & Sponsors Gas                                            |
|  [On-Chain Execution under User's Fomo Address]                                   |
+-----------------------------------------------------------------------------------+
```

---

## 5. Path 4: Copy-Trade Mirroring (Zero-Key Exposure)

If you prefer **zero cryptographic exposure** (neither private keys nor session tokens shared with the agent):

1. **Deploy the Agent on an Independent Public Wallet:**
   - The agent operates independently on a separate public address (`0xAgentWhale...` or Solana `AgentPubkey...`).
   - The agent runs its quantitative signals, arbitrage sentinels, or pre-pump detectors.
2. **Follow the Agent in Fomo:**
   - Open Fomo App $\longrightarrow$ Search your agent's public wallet address.
   - Tap **"Copy Trade"**.
   - Set parameters: e.g., Copy size: $50 USD per trade, Max open positions: 5.
3. **Automated Synchronization:**
   - Whenever the agent's external wallet buys or sells a token, **Fomo's backend automatically replicates the trade in your Fomo account!**
   - **Advantage:** 100% security isolation. If the agent server is compromised, attacker has zero access to your Fomo account or funds.

---

## 6. Implementation Summary & Recommendation Matrix

| Integration Path | Setup Effort | Security Level | Gas Cost | Best Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **Path 1: Exported Key** | 5 minutes | Medium (Key stored in server `.env`) | Paid by Agent or sponsored | High-frequency trading, custom DEX aggregators, low-latency execution |
| **Path 2: Session Bearer JWT** | 2 minutes | Medium (Token expires in 7–30d) | **100% FREE (Sponsored by Fomo)** | Zero-gas trading, native Fomo app balance utilization |
| **Path 3: Session Key Delegation** | Moderate | **Maximum (Institutional grade)** | Sponsored by Bundler | Managed agentic accounts with daily loss caps |
| **Path 4: Copy-Trade Mirroring** | 1 minute | **Absolute (Zero key sharing)** | Sponsored / App rate | Retail users wanting hands-off automation with 0 code risk |

**Recommendation:** For standard automated bot trading, **Path 1 (Exported Key)** provides the lowest execution latency and highest flexibility, while **Path 4 (Copy-Trade Mirroring)** provides the ultimate safety shield against smart contract or server compromise.
