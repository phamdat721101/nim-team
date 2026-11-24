# 02 — PRD: Universal AssetClient Core

> **Module:** `src/xrpl/asset-kit/` · **Est.:** ~1,500 LOC + 600 tests · **Version:** n-payment v0.28

## 1. Overview

Ship a Universal AssetClient that normalizes XRP, IOU Trustline, and MPT interactions into a single TypeScript interface. Builders call `balanceOf()`, `transfer()`, and `approve()` on any XRPL asset — the SDK auto-detects the token class and routes to the correct XRPL transaction type.

## 2. Problem Statement

XRPL has 3 incompatible token classes requiring 18+ distinct code paths (6 operations × 3 types). Every builder writes the same branching logic:

```typescript
// TODAY: Builder must write this for EVERY app
if (isXRP(asset)) {
  balance = (await client.request({ command: 'account_info', account })).result.account_data.Balance;
} else if (isIOU(asset)) {
  const lines = await client.request({ command: 'account_lines', account });
  balance = lines.result.lines.find(l => l.currency === currency && l.account === issuer)?.balance;
} else if (isMPT(asset)) {
  const objects = await client.request({ command: 'account_objects', account, type: 'mpt_issuance' });
  balance = objects.result.account_objects.find(o => o.MPTokenIssuanceID === mptId)?.MPTAmount;
}
```

This code is duplicated across every XRPL DeFi/fintech app with subtle differences in error handling, freeze checks, and transfer fee computation.

## 3. Solution: The Asset Interface

```typescript
interface Asset {
  readonly type: 'xrp' | 'iou' | 'mpt';
  readonly identifier: string;
  readonly decimals: number;

  balanceOf(address: string): Promise<string>;
  isAuthorized(address: string): Promise<boolean>;
  getMetadata(): Promise<AssetMetadata>;

  transfer(to: string, amount: string, opts?: TransferOpts): Promise<TxResult>;
  approve(opts?: ApproveOpts): Promise<TxResult>;
  preflight(to: string, amount: string): Promise<PreflightResult>;
}

interface TransferOpts {
  memo?: string;
  autoApprove?: boolean;    // auto-TrustSet or MPTokenAuthorize if needed
  partialPayment?: boolean; // default: false (safe default)
  maxFee?: string;          // max network fee in XRP
}

interface ApproveOpts {
  limit?: string;           // trust line limit (IOU only)
  issuer?: string;          // override issuer
}

interface PreflightResult {
  canTransfer: boolean;
  adjustedAmount: string;   // after TransferRate/TransferFee
  warnings: string[];
  estimatedFee: string;
  reserveImpact: string | null;
  authorizationRequired: boolean;
  freezeStatus: 'none' | 'individual' | 'global';
}
```

## 4. Asset Resolution

```typescript
class AssetResolver {
  resolve(identifier: string): Asset {
    if (identifier === 'XRP' || identifier === 'drops')
      return new XrpAsset(this.connection);

    if (identifier.startsWith('MPT:'))
      return new MptAsset(this.connection, identifier.slice(4));

    // 'RLUSD:rQhWct2...' or 'USD:rIssuer...'
    if (identifier.includes(':')) {
      const [currency, issuer] = identifier.split(':');
      return new IouAsset(this.connection, currency, issuer);
    }

    // Known aliases
    if (KNOWN_ALIASES[identifier])
      return this.resolve(KNOWN_ALIASES[identifier]);

    throw new AssetResolutionError(`Unknown asset: ${identifier}`);
  }
}

const KNOWN_ALIASES: Record<string, string> = {
  'RLUSD': 'RLUSD:rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV',
  'xrp': 'XRP',
  // ... extensible
};
```

## 5. Implementation Classes

### XrpAsset (~150 LOC)
- `balanceOf()` → `account_info` → parse `Balance` field (drops → XRP)
- `transfer()` → `Payment` tx with string amount in drops
- `approve()` → no-op (XRP needs no authorization)
- `isAuthorized()` → always `true`
- `preflight()` → check balance ≥ amount + reserve + fee

### IouAsset (~200 LOC)
- `balanceOf()` → `account_lines` → filter by issuer + currency
- `transfer()` → `Payment` tx with `{currency, issuer, value}` Amount
- `approve()` → wraps existing `ensureTrustLine()` (idempotent)
- `isAuthorized()` → check trust line exists via `account_lines`
- `preflight()` → check TrustSet + freeze flags + compute TransferRate adjustment
- Handles both 3-letter codes and 40-char hex currency codes

### MptAsset (~250 LOC)
- `balanceOf()` → `account_objects` type=MPToken
- `transfer()` → `Payment` with MPTokenIssuanceID
- `approve()` → `MPTokenAuthorize` tx
- `isAuthorized()` → check MPToken object exists
- `preflight()` → check MPT auth + freeze flags + compute TransferFee

## 6. Pre-Flight Engine (~400 LOC)

Runs automatically before every `transfer()` when `autoPreFlight: true` (default):

| Check | XRP | IOU | MPT |
|-------|-----|-----|-----|
| Balance ≥ amount | ✓ | ✓ | ✓ |
| Recipient authorized | N/A | TrustSet? | MPTokenAuthorize? |
| Issuer frozen? | N/A | Global + individual | MPT freeze flags |
| Transfer fee adjusted | N/A | Auto-add `TransferRate` bp | Auto-add `TransferFee` bp |
| Partial payment | OFF | OFF | OFF |
| Reserve sufficient | Base + 0.2/obj | +0.2 XRP/line | +reduced MPT reserve |

## 7. Code Mapping to Existing n-payment

| Existing code | New wrapper |
|--------------|-------------|
| `ensureTrustLine` (payments.ts:25) | `IouAsset.approve()` |
| `getRLUSDBalance` (payments.ts:80) | `IouAsset.balanceOf()` |
| `readAccountState` (payments.ts:130) | `AssetClient.preflight()` |
| `XrplPaymentClient.preflight()` (client.ts:66) | `PreflightEngine` |
| `XrplPaymentClient.ensureTrustLine()` (client.ts:52) | `IouAsset.approve()` |

## 8. File Structure

```
src/xrpl/asset-kit/
├── index.ts              (100 LOC — barrel exports + AssetClient factory)
├── types.ts              (100 LOC — interfaces + types)
├── resolver.ts           (300 LOC — AssetResolver + alias registry)
├── assets/
│   ├── xrp-asset.ts      (150 LOC)
│   ├── iou-asset.ts      (200 LOC)
│   └── mpt-asset.ts      (250 LOC)
├── preflight.ts          (400 LOC — universal pre-flight engine)
└── errors.ts             (50 LOC — custom error types)
```

## 9. Builder Before/After

```typescript
// ─── BEFORE (n-payment v0.27) ───────────────────────
import { XrplPaymentClient } from 'n-payment';
const client = new XrplPaymentClient(connection, wallet, RLUSD_ISSUER);
await client.ensureTrustLine();
const state = await readAccountState(connection, address, RLUSD_ISSUER);
// manually check state.trustlineExists, build Payment tx...

// ─── AFTER (n-payment v0.28 with asset-kit) ─────────
import { AssetClient } from 'n-payment/xrpl';
const kit = AssetClient.create(connection, wallet);
const rlusd = kit.resolve('RLUSD');
const balance = await rlusd.balanceOf(myAddress);        // one line
const tx = await rlusd.transfer(recipient, '100.50');    // one line, auto-preflight
```

## 10. Test Plan

- **Unit tests** (per asset type): 30 tests × 3 types = 90 tests
- **Integration tests**: 20 cross-type scenarios (e.g., swap XRP for IOU via AssetClient)
- **Pre-flight tests**: 15 edge cases (frozen issuer, insufficient reserve, partial payment)
- **Resolver tests**: 20 identifier parsing cases (aliases, hex codes, malformed input)
- **Total**: ~145 tests, ~600 LOC

## 11. Success Metrics

| Metric | Target |
|--------|--------|
| `balanceOf()` returns correct balance | 100% across all 3 asset types |
| `transfer()` auto-routes correct tx | 100% success on devnet |
| Preflight catches preventable failures | 100% (no false negatives) |
| Time to balance check | ≤1 ledger close (~3-5s) |
| Backward compatibility | 0 breaking changes to existing API |

## 12. Dependencies

- `xrpl.js` ≥ 4.2.0 (MPT transaction support)
- Node.js ≥ 20
- TypeScript ≥ 5.5
