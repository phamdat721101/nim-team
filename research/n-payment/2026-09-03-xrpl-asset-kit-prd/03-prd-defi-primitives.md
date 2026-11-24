# 03 — PRD: XRPL DeFi Primitives

> **Module:** `src/xrpl/asset-kit/defi/` · **Est.:** ~1,200 LOC + 400 tests · **Version:** n-payment v0.28

## 1. Overview

Ship adapters for XRPL's 4 native DeFi primitives — AMM (XLS-30), Single Asset Vault (XLS-65), Lending Protocol (XLS-66), and Price Oracles (XLS-47) — that compose seamlessly with the AssetClient from PRD-02. All DeFi operations use the same `Asset` interface for consistent builder DX.

## 2. AMM Adapter (XLS-30) — Live on Mainnet

The native XRPL AMM is protocol-level (no smart contract risk) and coexists with the Central Limit Order Book (CLOB) for auto-routing best execution.

```typescript
class AmmPrimitive {
  constructor(private connection: XrplConnection, private wallet: Wallet) {}

  /** Create a new AMM pool for two assets */
  async createPool(
    assetA: string,          // AssetClient identifier
    assetB: string,
    amountA: string,
    amountB: string,
    tradingFee?: number       // basis points (default: 500 = 0.5%)
  ): Promise<TxResult>;

  /** Deposit into an existing pool */
  async deposit(
    assetA: string,
    assetB: string,
    amounts: { amountA?: string; amountB?: string; lpTokens?: string }
  ): Promise<{ txResult: TxResult; lpTokensReceived: string }>;

  /** Withdraw from pool */
  async withdraw(
    assetA: string,
    assetB: string,
    lpTokens: string
  ): Promise<{ txResult: TxResult; amountA: string; amountB: string }>;

  /** Swap via AMM (auto-routes through AMM + CLOB for best price) */
  async swap(
    from: string,           // source asset identifier
    to: string,             // destination asset identifier
    amount: string,
    slippageTolerance?: number  // default: 1% = 100bp
  ): Promise<{ txResult: TxResult; received: string; route: 'amm' | 'clob' | 'both' }>;

  /** Bid for 24hr discount trading slot */
  async bid(assetA: string, assetB: string, bidAmount: string): Promise<TxResult>;

  /** Vote on pool trading fee */
  async vote(assetA: string, assetB: string, fee: number): Promise<TxResult>;

  /** Get pool info */
  async getPoolInfo(assetA: string, assetB: string): Promise<AmmPoolInfo>;
}

interface AmmPoolInfo {
  poolId: string;
  assetA: { identifier: string; amount: string };
  assetB: { identifier: string; amount: string };
  lpTokenTotal: string;
  tradingFee: number;
  auctionSlot: { holder: string; expiry: string; discountedFee: number } | null;
}
```

### Usage Example

```typescript
import { AssetClient, DefiClient } from 'n-payment/xrpl';

const kit = AssetClient.create(connection, wallet);
const defi = DefiClient.create(connection, wallet);

// Swap 100 XRP for RLUSD via AMM (auto-routes AMM + CLOB)
const { received, route } = await defi.amm.swap('XRP', 'RLUSD', '100');
console.log(`Received ${received} RLUSD via ${route}`);

// Deposit liquidity into RLUSD/XRP pool
const { lpTokensReceived } = await defi.amm.deposit('RLUSD', 'XRP', {
  amountA: '1000',
  amountB: '500'
});
```

## 3. Vault Adapter (XLS-65) — Amendment Voting

Single Asset Vaults aggregate capital from multiple depositors, issuing MPT shares for proportional ownership.

```typescript
class VaultPrimitive {
  /** Create a new single-asset vault */
  async createVault(
    asset: string,           // AssetClient identifier (e.g., 'RLUSD')
    config: VaultConfig
  ): Promise<{ vaultId: string; txResult: TxResult }>;

  /** Deposit asset into vault, receive MPT shares */
  async deposit(
    vaultId: string,
    amount: string
  ): Promise<{ sharesReceived: string; txResult: TxResult }>;

  /** Withdraw: redeem MPT shares for underlying asset */
  async withdraw(
    vaultId: string,
    shares: string
  ): Promise<{ amountReceived: string; txResult: TxResult }>;

  /** Get current share balance */
  async getShares(vaultId: string, address?: string): Promise<string>;

  /** Get vault info (TVL, share price, config) */
  async getVaultInfo(vaultId: string): Promise<VaultInfo>;
}

interface VaultConfig {
  public: boolean;              // public or credential-restricted
  credentialType?: string;       // for private vaults
  firstLossCapital?: string;    // depositor protection
}

interface VaultInfo {
  vaultId: string;
  asset: string;
  totalDeposited: string;
  totalShares: string;
  sharePrice: string;           // asset per share
  isPublic: boolean;
}
```

> **Amendment status:** XLS-65 is in validator voting (~34-37% support, needs >80%). SDK ships with devnet support now. When activated, switch `network: 'mainnet'` — zero code changes for builders.

## 4. Lending Adapter (XLS-66) — Amendment Voting

Fixed-term, uncollateralized lending built on XLS-65 vaults.

```typescript
class LendingPrimitive {
  /** Request a loan (off-chain underwriting required) */
  async requestLoan(
    vaultId: string,
    amount: string,
    termDays: number,
    interestRateBps: number
  ): Promise<{ loanId: string; txResult: TxResult }>;

  /** Repay loan (partial or full) */
  async repay(
    loanId: string,
    amount: string
  ): Promise<{ remaining: string; txResult: TxResult }>;

  /** Check loan status */
  async getLoanStatus(loanId: string): Promise<LoanStatus>;

  /** Get available loan terms from vault */
  async getTerms(vaultId: string): Promise<LoanTerms[]>;
}

interface LoanStatus {
  loanId: string;
  principal: string;
  accrued: string;
  repaid: string;
  remaining: string;
  maturityDate: string;
  status: 'active' | 'repaid' | 'defaulted' | 'overdue';
}
```

> **Amendment status:** XLS-66 ships alongside XLS-65. Same devnet-first strategy.

## 5. Oracle Adapter (XLS-47) — Live on Mainnet

```typescript
class OraclePrimitive {
  /** Get price for an asset pair from a specific oracle */
  async getPrice(
    base: string,            // e.g., 'XRP'
    quote: string,           // e.g., 'USD'
    oracleId?: string        // specific oracle, or auto-aggregate
  ): Promise<PriceResult>;

  /** Get aggregated price from multiple oracles */
  async getAggregatePrice(
    base: string,
    quote: string,
    method?: 'mean' | 'median' | 'trimmed_mean'
  ): Promise<AggregatePriceResult>;

  /** List available oracles for a pair */
  async listOracles(base: string, quote: string): Promise<OracleInfo[]>;
}

interface PriceResult {
  price: string;
  oracleId: string;
  lastUpdated: string;
  provider: string;
}

interface AggregatePriceResult {
  price: string;
  method: string;
  sources: number;
  outliersTrimmed: number;
}
```

### Usage Example

```typescript
// Get XRP/USD price (aggregated from multiple oracles)
const price = await defi.oracle.getAggregatePrice('XRP', 'USD', 'median');
console.log(`XRP = $${price.price} (${price.sources} oracles, ${price.method})`);
```

## 6. Unified DefiClient

```typescript
class DefiClient {
  readonly amm: AmmPrimitive;
  readonly vault: VaultPrimitive;
  readonly lending: LendingPrimitive;
  readonly oracle: OraclePrimitive;

  static create(connection: XrplConnection, wallet: Wallet): DefiClient {
    return new DefiClient(
      new AmmPrimitive(connection, wallet),
      new VaultPrimitive(connection, wallet),
      new LendingPrimitive(connection, wallet),
      new OraclePrimitive(connection)
    );
  }
}
```

## 7. File Structure

```
src/xrpl/asset-kit/defi/
├── index.ts              (50 LOC — DefiClient factory)
├── amm.ts                (300 LOC)
├── vault.ts              (350 LOC)
├── lending.ts            (300 LOC)
└── oracle.ts             (250 LOC)
```

## 8. Amendment Readiness Strategy

```typescript
// Feature flag for XLS-65/66 (not yet on mainnet)
const AMENDMENT_STATUS = {
  'XLS-30': 'live',      // AMM
  'XLS-47': 'live',      // Oracles
  'XLS-65': 'voting',    // Vaults
  'XLS-66': 'voting',    // Lending
};

// SDK checks amendment status before executing vault/lending ops
if (AMENDMENT_STATUS['XLS-65'] !== 'live' && network === 'mainnet') {
  throw new AmendmentNotActiveError('XLS-65 vaults not yet active on mainnet. Use devnet.');
}
```

## 9. Test Plan

- AMM: 25 tests (createPool, deposit, withdraw, swap, bid, vote, getPoolInfo)
- Vault: 15 tests (createVault, deposit, withdraw, getShares, getVaultInfo)
- Lending: 15 tests (requestLoan, repay, getLoanStatus, getTerms)
- Oracle: 10 tests (getPrice, getAggregatePrice, listOracles)
- DefiClient integration: 10 tests
- **Total**: ~75 tests, ~400 LOC

## 10. Success Metrics

| Metric | Target |
|--------|--------|
| AMM swap completes on devnet | ≤2 ledger closes |
| Oracle price aggregation | Returns within 1s |
| Vault deposit/withdraw roundtrip | Asset conservation (in = out minus fees) |
| Amendment guard | 100% prevents mainnet calls for inactive amendments |
