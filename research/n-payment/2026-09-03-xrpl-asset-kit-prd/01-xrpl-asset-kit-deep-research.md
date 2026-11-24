# 01 — XRPL Asset Kit Deep Research

> Synthesized from: asset-kit.png concept, web research (XRPL.org, x402 specs, XLS standards), existing n-payment source anchors, and XRPL ecosystem analysis across 50+ prior research sessions.

## 1. The Core Problem: Token Fragmentation on XRPL

XRPL has **three fundamentally different token classes**, each with its own API surface, authorization model, and balance-checking mechanism:

### 1.1 XRP (Native Currency)

| Property | Value |
|----------|-------|
| Unit | Drops (1 XRP = 1,000,000 Drops) |
| Balance API | `account_info` → `account_data.Balance` |
| Authorization | None required |
| Transfer tx | `Payment` (Amount as string drops) |
| Freeze | Cannot be frozen |
| Transfer fee | None (only network fee ~12 drops) |
| Reserve | 1 XRP base + 0.2 XRP per object |

### 1.2 IOU Trustlines (Issued Currencies)

| Property | Value |
|----------|-------|
| Unit | Decimal string (no drops) |
| Balance API | `account_lines` → filter by issuer+currency |
| Authorization | Requires `TrustSet` tx (0.2 XRP reserve per line) |
| Transfer tx | `Payment` (Amount as `{currency, issuer, value}`) |
| Freeze | Global freeze, individual freeze, clawback |
| Transfer fee | `TransferRate` (basis points, set by issuer) |
| Flags | `NoRipple`, `Authorized`, `QualityIn/Out` |

### 1.3 Multi-Purpose Tokens (MPTs) — XLS-33/XLS-64d

| Property | Value |
|----------|-------|
| Unit | Integer (no floating point) |
| Balance API | `account_objects` type=MPToken |
| Authorization | `MPTokenAuthorize` tx |
| Transfer tx | `Payment` with `MPTokenIssuanceID` |
| Freeze | Per-MPT freeze flags |
| Transfer fee | `TransferFee` (basis points in MPT issuance) |
| Metadata | Native on-chain metadata (XLS-89) |
| Reserve | Reduced vs trustlines |

### 1.4 The Developer Pain Matrix

```
                    XRP         IOU         MPT
─────────────────────────────────────────────────
Balance check       account_info  account_lines  account_objects
Auth required       No           TrustSet       MPTokenAuthorize
Amount format       String drops  {c,i,v} obj   Integer + MPTID
Freeze check        N/A          issuer flags   MPT flags
Transfer fee calc   N/A          TransferRate   MPT TransferFee
Partial payment     tfPartial    tfPartial      tfPartial
─────────────────────────────────────────────────
```

**Every** XRPL builder writing a DeFi/fintech app must handle all 3 cases separately. There are **18 distinct code paths** (6 operations × 3 asset types) that must be implemented correctly.

## 2. The Asset Kit Solution: Universal Abstraction

### 2.1 Design Principle

Map the 3 token classes to a **single `Asset` interface** inspired by ERC-20's simplicity but adapted for XRPL's unique features:

```typescript
interface Asset {
  // Identity
  readonly type: 'xrp' | 'iou' | 'mpt';
  readonly identifier: string;      // 'XRP' | 'USD:rIssuer...' | 'MPT:00000001...'
  readonly decimals: number;        // 6 for XRP, variable for IOU, 0 for MPT
  
  // Read operations
  balanceOf(address: string): Promise<string>;
  isAuthorized(address: string): Promise<boolean>;
  getMetadata(): Promise<AssetMetadata>;
  
  // Write operations
  transfer(to: string, amount: string): Promise<TxResult>;
  approve(opts?: ApproveOpts): Promise<TxResult>;
  
  // Pre-flight
  preflight(to: string, amount: string): Promise<PreflightResult>;
}
```

### 2.2 Asset Resolution — The Magic

The `AssetResolver` automatically determines the asset type from any valid identifier:

```typescript
// All of these resolve to the correct Asset implementation:
const xrp   = resolver.resolve('XRP');
const rlusd = resolver.resolve('RLUSD:rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV');
const mpt   = resolver.resolve('MPT:00000001A407AF5856CDB0...');

// Unified interface — same code for all 3:
const balance = await xrp.balanceOf(myAddress);
const tx = await rlusd.transfer(recipientAddress, '100.50');
```

### 2.3 Pre-Flight Engine — Preventing Transaction Failures

Before any transfer, the asset-kit runs automated pre-flight checks:

| Check | XRP | IOU | MPT |
|-------|-----|-----|-----|
| Sufficient balance | ✓ | ✓ | ✓ |
| Recipient authorized | N/A | TrustSet exists? | MPTokenAuthorize? |
| Issuer frozen? | N/A | Global/individual freeze check | MPT freeze check |
| Transfer fee computed | N/A | Auto-adjust for `TransferRate` | Auto-adjust for `TransferFee` |
| Partial payment guard | ✓ (default OFF) | ✓ (default OFF) | ✓ (default OFF) |
| Reserve sufficient | Base reserve | +0.2 XRP per trustline | +reduced reserve |

```typescript
const result = await rlusd.preflight(recipient, '1000');
// result = {
//   canTransfer: true,
//   adjustedAmount: '1002.50',   // +0.25% TransferRate auto-computed
//   warnings: [],
//   estimatedFee: '0.000012',    // XRP network fee
//   reserveImpact: null           // no new objects created
// }
```

### 2.4 Partial Payment Protection

XRPL's `tfPartialPayment` flag is a notorious footgun: if enabled and the sender lacks sufficient balance, the network delivers whatever is available. Naive apps may mark an invoice as "paid" when only a fraction was delivered.

The asset-kit defaults `tfPartialPayment` to **OFF** and validates incoming payments strictly:

```typescript
// Validate received payment
const validation = await assetKit.validatePayment(txHash);
// validation = {
//   delivered: '99.75',        // actual amount received
//   expected: '100.00',        // amount in invoice
//   isPartial: true,           // WARNING: partial payment detected
//   shortfall: '0.25'
// }
```

## 3. XRPL Native DeFi Primitives

### 3.1 AMM (XLS-30) — Automated Market Maker

XRPL's native AMM is protocol-level (no smart contract risk):

- **`AMMCreate`** — initialize liquidity pool for any asset pair
- **`AMMDeposit`** — deposit assets, receive LP tokens
- **`AMMWithdraw`** — redeem LP tokens for underlying assets
- **`AMMBid`** — bid for 24hr trading fee discount slot
- **`AMMVote`** — vote on pool's trading fee

Key difference from EVM: XRPL AMM coexists with the Central Limit Order Book (CLOB). Trades auto-route through AMM, CLOB, or both for best execution.

### 3.2 Single Asset Vault (XLS-65) — In Amendment Voting

- Aggregates a single asset (XRP, IOU, or MPT) from multiple depositors
- Issues MPTs as vault shares (proportional ownership)
- Configurable as public or credential-restricted (private/institutional)
- Foundation for XLS-66 lending protocol
- **Status:** In validator voting (~34-37% support, needs >80%)

### 3.3 Lending Protocol (XLS-66) — In Amendment Voting

- Fixed-term, uncollateralized loans (institutional-grade)
- Off-chain underwriting (KYC/AML/credit assessment)
- On-chain settlement (issuance, interest accrual, repayment, default recording)
- Built on XLS-65 vaults for capital aggregation
- **Status:** In validator voting alongside XLS-65

### 3.4 Price Oracles (XLS-47)

- Native `PriceOracle` objects on-ledger
- `get_aggregate_price` API for mean/median/trimmed-mean across providers
- Used by DIA, Band Protocol on XRPL

## 4. x402 Protocol on XRPL

### 4.1 The Flow

```
Agent → HTTP GET /api/resource
         ↓
Server → HTTP 402 { price, destination, facilitator_url }
         ↓
Agent → Sign XRPL Payment (XRP or RLUSD) with memo
         ↓
Agent → POST /facilitator/verify { tx_blob }
         ↓
Facilitator → Verify on-chain settlement
         ↓
Facilitator → Issue receipt to Merchant
         ↓
Server → Fulfill request with resource
```

### 4.2 Key Components

| Component | Role | Implementation |
|-----------|------|----------------|
| Payer Agent | Signs and submits XRPL payment | `xrpl.js` + wallet |
| Merchant | Returns 402, fulfills on receipt | HTTP middleware |
| Facilitator | Verifies on-chain settlement | `x402-xrpl` (T54) |

### 4.3 Mastercard Verifiable Intent

Recent integration allows cryptographic proofs attached to payments:
- Spending limits per agent
- Purchase intent declarations
- Policy-driven agentic transactions

### 4.4 n-payment x402 Status

n-payment already supports x402 on XRPL:
- Dual challenge headers (x402 + MPP + XRPL)
- RLUSD settlement via `ensureTrustLine` + `Payment`
- Proven: gateway sidecar settles via `nPaymentXrplWallet`
- **Gap:** No unified AssetClient wrapping for x402 — builder must know which asset to settle with

## 5. Competitive Landscape for XRPL Builder Tooling

| Tool | Scope | Asset Abstraction | x402 | DeFi |
|------|-------|-------------------|------|------|
| **xrpl.js** | Low-level SDK | None — raw tx types | None | None |
| **xrpl-py** | Low-level SDK (Python) | None | None | None |
| **xrpl-up** | CLI scaffolding | Partial (AMM, MPT commands) | None | Partial |
| **XRPL AI Starter Kit** | Agent starter | Skills arch (basic) | Basic x402 | None |
| **n-payment (current)** | Agentic payment SDK | Trust-line only | Full x402 | AMM partial |
| **n-payment + asset-kit** | **Full stack** | **XRP + IOU + MPT unified** | **Full x402** | **AMM + Vault + Lending + Oracle** |

**No existing tool provides unified asset abstraction across all 3 XRPL token classes.** This is the gap n-payment fills.

## 6. Mapping Asset Kit to n-payment Existing Code

### Already shipped (reusable ~80%):

| Module | n-payment code | Reuse for asset-kit |
|--------|---------------|---------------------|
| Trust-line management | `src/xrpl/payments.ts:25` `ensureTrustLine` | → `IouAsset.approve()` |
| Balance reading | `src/xrpl/payments.ts:80` `getRLUSDBalance` | → `IouAsset.balanceOf()` |
| Account state | `src/xrpl/payments.ts:130` `readAccountState` | → `AssetClient.preflight()` |
| Preflight diagnostics | `src/xrpl/client.ts:66` `preflight()` | → `PreflightEngine` |
| x402 payment | `AgentProvider` + `PaymentAdapter` | → `AssetClient.payFor()` |
| AMM integration | `src/xrpl/vault.ts` | → `AmmPrimitive` |

### New code required (~3,800 LOC):

| Module | New code | Purpose |
|--------|----------|---------|
| `src/xrpl/asset-kit/resolver.ts` | ~300 LOC | Auto-detect asset type from identifier |
| `src/xrpl/asset-kit/xrp-asset.ts` | ~150 LOC | XRP-specific Asset implementation |
| `src/xrpl/asset-kit/iou-asset.ts` | ~200 LOC | IOU-specific Asset implementation |
| `src/xrpl/asset-kit/mpt-asset.ts` | ~250 LOC | MPT-specific Asset implementation |
| `src/xrpl/asset-kit/preflight.ts` | ~400 LOC | Universal pre-flight engine |
| `src/xrpl/asset-kit/defi/vault.ts` | ~350 LOC | XLS-65 vault adapter |
| `src/xrpl/asset-kit/defi/amm.ts` | ~300 LOC | AMM adapter (enhanced) |
| `src/xrpl/asset-kit/defi/lending.ts` | ~300 LOC | XLS-66 lending adapter |
| `src/xrpl/asset-kit/defi/oracle.ts` | ~250 LOC | XLS-47 oracle adapter |
| `src/xrpl/asset-kit/x402.ts` | ~500 LOC | x402 integration with AssetClient |
| `src/xrpl/asset-kit/index.ts` | ~100 LOC | Barrel exports + factory |
| `src/xrpl/asset-kit/cli.ts` | ~200 LOC | CLI scaffolding commands |

## 7. Conclusion

The XRPL asset-kit is a **natural, additive extension** of n-payment's existing XRPL surface. It fills the only remaining gap in XRPL builder tooling — **unified asset abstraction** — while leveraging 80% existing code. The timing is optimal: MPTs are live, XLS-65/66 are approaching activation, and x402 demand is proven at scale.
