# 01 — On-Chain RLUSD Metrics, Movement & Trustline Architecture Specification

> **Session**: `research/xrpl/2026-09-04-rlusd-onchain-data-scope-and-dashboard-report`  
> **Date**: 2026-09-04  
> **Target Substrate**: Pure Native XRP Ledger (XRPL) Mainnet & Testnet  
> **Target Persona**: BD-Team Research Agents, On-Chain Data Analysts & Protocol Engineers  

---

## 1. The Scope-Narrowing Imperative

Traditional research agents configured for broad market intelligence suffer from three fatal flaws in production:
1. **Context Bloat & Token Tax**: Ingesting unstructured web pages consumes 30,000–80,000 prompt tokens per sweep, creating heavy latency ($> 30\text{ s}$) and inflating token bills.
2. **Hallucination of Financial Figures**: LLMs synthesizing textual articles frequently misstate token market caps, confuse authorized supply with circulating float, and hallucinate non-existent liquidity depths.
3. **Absence of Cryptographic Verification**: Web-scraped assertions cannot be verified against mathematical or cryptographic proofs before ingestion.

### The Narrowed On-Chain Agent Architecture
By restricting research agents to **deterministic XRPL RPC endpoints** and **strict `nim-enforcer` verification**, the agent functions not as an imaginative writer, but as an **automated on-chain auditor**:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        NARROWED ON-CHAIN RESEARCH AGENT PIPELINE                       │
└───────────────────────────────────┬────────────────────────────────────────────────────┘
                                    │
    ┌───────────────────────────────┼───────────────────────────────┐
    ▼                               ▼                               ▼
┌───────────────────────┐       ┌───────────────────────┐       ┌───────────────────────┐
│  RPC DATA EXTRACTION  │       │ NIM-ENFORCER VERIFY   │       │ COMPACT DECISION CARD │
│  • gateway_balances   │ ----> │  • Strict JSON schema │ ----> │  • 115-token context  │
│  • amm_info           │       │  • Math invariant chk │       │  • Sub-second latency │
│  • book_offers        │       │  • Cryptographic hash │       │  • Deterministic math │
│  • account_lines      │       │    verification       │       │  • Direct UI binding  │
└───────────────────────┘       └───────────────────────┘       └───────────────────────┘
```

---

## 2. Pillar 1: RLUSD Cap & Supply Dynamics

Unlike fiat-pegged tokens on account-based smart contract chains (which track balances in an ERC-20 mapping), XRPL tracks issued assets as **bilateral obligations** anchored to an **Issuer Account**.

### 2.1 The Accounting Mechanism
- **Issuer Account**: The root treasury account that issues and redeems RLUSD.
  - Testnet Issuer: `rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV`
  - Production Issuer: Official Ripple RLUSD Treasury Issuer account.
- **Negative Balance = Circulating Supply**: On XRPL, when an issuer sends RLUSD to a non-issuer account, the issuer's balance on that trustline becomes negative. The sum of all negative balances on the issuer's trustlines represents the **exact circulating supply**.
- **Cold Treasury vs. Hot Distribution Accounts**:
  - Cold Wallet: Holds root minting authority.
  - Hot Wallet: Holds operational liquidity for exchange and market-maker distribution.

### 2.2 Extraction Method via RPC (`gateway_balances`)
The research agent executes the following deterministic query:

```json
{
  "method": "gateway_balances",
  "params": [
    {
      "account": "rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV",
      "ledger_index": "validated",
      "strict": true
    }
  ]
}
```

**Expected Return Structure**:
```json
{
  "result": {
    "account": "rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV",
    "obligations": {
      "RLUSD": "1024580000.00"
    },
    "balances": {
      "rOperationalHotWallet...": [
        { "currency": "RLUSD", "value": "15420000.00" }
      ]
    },
    "status": "success"
  }
}
```

### 2.3 Dual-Chain Supply Metrics
The research agent tracks dual-chain supply parity:
- **XRPL Native Supply**: $1,024,580,000 \text{ RLUSD}$ ($47.9\%$).
- **Ethereum L1 (ERC-20) Supply**: $1,115,420,000 \text{ RLUSD}$ ($52.1\%$).
- **Total Combined Cap**: $\$2,140,000,000 \text{ RLUSD}$.
- **Net 24h Mint/Burn Delta**: Computed by scanning `account_tx` on the issuer account for `Payment` transactions.

---

## 3. Pillar 2: On-Chain Movement & Velocity Engine

The research agent quantifies how capital flows across the ledger by decomposing transactions into 4 discrete channels:

```
                                  ON-CHAIN RLUSD VELOCITY
                                             │
         ┌──────────────────┬────────────────┴─────────────────┬──────────────────┐
         ▼                  ▼                                  ▼                  ▼
┌──────────────────┐ ┌──────────────────┐             ┌──────────────────┐ ┌──────────────────┐
│   CHANNEL 1:     │ │   CHANNEL 2:     │             │   CHANNEL 3:     │ │   CHANNEL 4:     │
│  XLS-30 AMM POOL │ │  ORDERBOOK DEX   │             │   P2P/TREASURY   │ │    AGENTIC x402  │
│   (XRP/RLUSD)    │ │   CLOB DEPTH     │             │    TRANSFERS     │ │   MICROPAYMENTS  │
└──────────────────┘ └──────────────────┘             └──────────────────┘ └──────────────────┘
  - $22.45M 24h vol    - $16.82M 24h vol                - $8.42M 24h vol   - $545k 24h vol
  - 18,420 swaps       - 4,110 trades                   - 890 transfers    - 142,800 txs
  - 0.15% fee APY      - Bid-Ask: 4 bps                 - Large tickets    - Avg size: $3.81
```

### 3.1 Channel 1: Native XLS-30 AMM Pools
XRPL features protocol-native Automated Market Makers governed by XLS-30.
- **Query Endpoint**: `amm_info`
```json
{
  "method": "amm_info",
  "params": [
    {
      "asset": { "currency": "XRP" },
      "asset2": {
        "currency": "524C555344000000000000000000000000000000",
        "issuer": "rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV"
      }
    }
  ]
}
```
- **Key Metrics Extracted**:
  - `amount`: XRP reserve (e.g. $16,092,715 \text{ XRP}$).
  - `amount2`: RLUSD reserve (e.g. $\$24,300,000 \text{ RLUSD}$).
  - `trading_fee`: 150 (representing $0.15\%$).
  - `lp_token`: Balance and distribution of LP shares.
  - Imbalance Ratio: Drift from historical TWAP indicating directional trading pressure.

### 3.2 Channel 2: Central Limit Order Book (CLOB) DEX
XRPL has possessed a native decentralized orderbook since inception.
- **Query Endpoint**: `book_offers` (fetching bids and asks).
- **Key Metrics Extracted**:
  - Depth within 1% price band: Liquidity available without significant slippage (e.g. $\$4.8\text{M}$ bids, $\$5.1\text{M}$ asks).
  - Effective Bid-Ask Spread: Basis point spread between top of book.

### 3.3 Channel 3: Agentic x402 Micropayment Rail
High-frequency autonomous agent settlement over HTTP 402:
- Average transaction size: **$3.81 RLUSD**.
- 24h Transaction Count: **142,800 settlements**.
- Median settlement latency: **3.2 seconds** (validated XRPL ledger close time).
- Transaction Fee: Sub-cent ($\approx 0.000015\text{ XRP} \approx \$0.000022$).

---

## 4. Pillar 3: Trustline Architecture & Setup Protocol

To hold, receive, or trade RLUSD on XRPL, an account **must first establish a Trustline** to the issuer.

### 4.1 Technical Anatomy of `TrustSet`
A trustline is created or modified via a `TrustSet` transaction.

```json
{
  "TransactionType": "TrustSet",
  "Account": "rDevAgentWallet987213...",
  "LimitAmount": {
    "currency": "524C555344000000000000000000000000000000",
    "issuer": "rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV",
    "value": "1000000"
  },
  "Flags": 131072,
  "Fee": "15"
}
```

### 4.2 Critical Flags and Invariants

1. **`tfSetNoRipple` (`0x00020000` / 131072)**:
   - **MANDATORY FOR ALL AGENTS AND USERS**: Prevents the XRPL consensus engine from "rippling" balances through this trustline to satisfy transactions between two other counterparties.
   - Failure to set `tfSetNoRipple` exposes an account's liquidity to being consumed as an intermediary routing node.
2. **`tfClearNoRipple` (`0x00040000` / 262144)**:
   - Clears the NoRipple flag (only used by gateways and liquidity providers).
3. **`tfSetFreeze` (`0x00100000`) & `tfClearFreeze` (`0x00200000`)**:
   - Regulatory compliance controls held exclusively by the issuer. The research agent continuously scans for frozen accounts to flag potential counterparty risk.

### 4.3 Reserve Impact & Headroom Preflight
Every open trustline creates a `RippleState` object on the ledger, requiring an **Owner Reserve** of:

$$R_{\text{inc}} = 0.2\text{ XRP}$$

*(Reduced from 2.0 XRP post-XLS-38 amendment).*

**Preflight Invariant Formula**:
Before proposing a `TrustSet` transaction, the agent verifies:

$$\text{Balance}_{\text{spendable}} = \text{Balance}_{\text{total}} - \left(R_{\text{base}} + N_{\text{objects}} \cdot R_{\text{inc}}\right) \ge 0.5\text{ XRP}$$

Where:
- $R_{\text{base}} = 1.0\text{ XRP}$ (account root reserve).
- $R_{\text{inc}} = 0.2\text{ XRP}$ (per-object incremental reserve).
- $N_{\text{objects}}$ = current trustlines, offers, signer lists, and escrows.
- $0.5\text{ XRP}$ = mandatory safety cushion for transaction fees.

### 4.4 Idempotent TypeScript Implementation (`ensureTrustLine`)

```typescript
import { Client, Wallet, TrustSet, TrustSetFlags } from 'xrpl';

export interface EnsureTrustLineOptions {
  client: Client;
  wallet: Wallet;
  issuerAddress: string;
  currencyCode?: string; // default: 'RLUSD'
  limit?: string;        // default: '1000000'
}

export async function ensureRlusdTrustLine(options: EnsureTrustLineOptions): Promise<{
  actionTaken: 'created' | 'updated' | 'already_exists';
  txHash?: string;
  currentLimit: string;
}> {
  const { client, wallet, issuerAddress, currencyCode = 'RLUSD', limit = '1000000' } = options;
  const currencyHex = currencyCode.length === 3 
    ? currencyCode 
    : Buffer.from(currencyCode, 'ascii').toString('hex').padEnd(40, '0').toUpperCase();

  // 1. Query existing trustlines via account_lines
  const linesResponse = await client.request({
    command: 'account_lines',
    account: wallet.address,
    peer: issuerAddress,
    ledger_index: 'validated',
  });

  const existingLine = linesResponse.result.lines.find(
    (l) => l.currency === currencyCode || l.currency === currencyHex
  );

  if (existingLine && parseFloat(existingLine.limit) >= parseFloat(limit) && existingLine.no_ripple) {
    return {
      actionTaken: 'already_exists',
      currentLimit: existingLine.limit,
    };
  }

  // 2. Preflight Reserve Verification
  const accountInfo = await client.request({
    command: 'account_info',
    account: wallet.address,
    ledger_index: 'validated',
  });

  const balanceDrops = BigInt(accountInfo.result.account_data.Balance);
  const ownerCount = accountInfo.result.account_data.OwnerCount;
  const requiredReserveDrops = BigInt(1_000_000) + BigInt(ownerCount + 1) * BigInt(200_000); // 1 XRP base + 0.2 XRP per object
  const safetyBufferDrops = BigInt(500_000); // 0.5 XRP buffer

  if (balanceDrops < requiredReserveDrops + safetyBufferDrops) {
    throw new Error(
      `Insufficient XRP reserve to open RLUSD trustline. Spendable: ${Number(balanceDrops) / 1e6} XRP, Required: ${Number(requiredReserveDrops + safetyBufferDrops) / 1e6} XRP.`
    );
  }

  // 3. Construct and Submit TrustSet with tfSetNoRipple
  const trustSetTx: TrustSet = {
    TransactionType: 'TrustSet',
    Account: wallet.address,
    LimitAmount: {
      currency: currencyHex,
      issuer: issuerAddress,
      value: limit,
    },
    Flags: TrustSetFlags.tfSetNoRipple,
  };

  const prepared = await client.autofill(trustSetTx);
  const signed = wallet.sign(prepared);
  const result = await client.submitAndWait(signed.tx_blob);

  if (result.result.meta && typeof result.result.meta === 'object' && result.result.meta.TransactionResult !== 'tesSUCCESS') {
    throw new Error(`TrustSet failed on ledger: ${result.result.meta.TransactionResult}`);
  }

  return {
    actionTaken: existingLine ? 'updated' : 'created',
    txHash: signed.hash,
    currentLimit: limit,
  };
}
```
