# 05 — PRD: Builder Developer Experience

> **Module:** CLI + docs + skills + examples · **Est.:** ~600 LOC + migration script · **Version:** n-payment v0.28

## 1. Overview

Ship a world-class builder DX so any XRPL developer can go from `npm install n-payment` to a working DeFi/fintech app with paid API endpoints in ≤15 minutes. Includes CLI scaffolding, 5 self-contained examples, migration guide, agent skill files, and human-readable error messages.

## 2. CLI Scaffolding

```bash
# Interactive wizard
npx n-payment init xrpl

# Non-interactive (for CI)
npx n-payment init xrpl --assets all --features payments,paywall,defi
```

### Wizard Flow

```
? Project name: my-xrpl-app
? Which XRPL assets? (select all that apply)
  ✓ XRP (native)
  ✓ IOU Trustlines (RLUSD, custom tokens)
  ✓ Multi-Purpose Tokens (MPTs)
? Which features?
  ✓ Payments (send/receive any asset)
  ✓ Paywall (x402 paid API endpoints)
  ✓ DeFi (AMM, Vault, Lending)
  ✓ Oracle (price feeds)
? Network: testnet / devnet / mainnet
? Wallet setup: generate new / import seed / env var

Creating project structure...
  ✓ my-xrpl-app/
  ✓ src/index.ts (starter code)
  ✓ .env.example (wallet + network config)
  ✓ tsconfig.json
  ✓ package.json (n-payment + xrpl.js)
  ✓ examples/ (5 runnable examples)

Run: cd my-xrpl-app && npm install && npx tsx src/index.ts
```

### Generated `.env.example`

```bash
# XRPL Network
XRPL_NETWORK=testnet           # testnet | devnet | mainnet
XRPL_RPC=wss://s.altnet.rippletest.net:51233

# Wallet (choose one)
XRPL_SEED=sEdV...              # master seed
# XRPL_SEED_FILE=~/.n-payment/xrpl-seed.txt

# x402 (for paid endpoints)
X402_DESTINATION=rMyAddress...  # merchant receiving address
X402_FACILITATOR=https://facilitator.t54.ai
```

## 3. Quick Start Examples

### Example 1: Balance Check (5 lines)

```typescript
import { AssetClient } from 'n-payment/xrpl';

const kit = await AssetClient.connect(process.env.XRPL_RPC!);
const xrp = kit.resolve('XRP');
const rlusd = kit.resolve('RLUSD');

console.log('XRP:', await xrp.balanceOf('rMyAddress...'));
console.log('RLUSD:', await rlusd.balanceOf('rMyAddress...'));
```

### Example 2: Transfer with Auto-Preflight (10 lines)

```typescript
import { AssetClient } from 'n-payment/xrpl';

const kit = await AssetClient.connect(process.env.XRPL_RPC!, {
  seed: process.env.XRPL_SEED!
});
const rlusd = kit.resolve('RLUSD');

// Auto: checks trust line, computes transfer fee, prevents partial payment
const tx = await rlusd.transfer('rRecipient...', '100.50', { autoApprove: true });
console.log(`Sent! TX: ${tx.hash}`);
```

### Example 3: Paid API Endpoint (15 lines)

```typescript
import express from 'express';
import { createPaywall } from 'n-payment/xrpl';

const app = express();

app.get('/api/research', createPaywall({
  price: '0.25',
  acceptedAssets: ['RLUSD', 'XRP'],
  destination: process.env.X402_DESTINATION!,
  facilitatorUrl: process.env.X402_FACILITATOR!,
}), (req, res) => {
  res.json({ insight: 'Premium XRPL market analysis...' });
});

app.listen(3000, () => console.log('Paid API live on :3000'));
```

### Example 4: AMM Swap (10 lines)

```typescript
import { AssetClient, DefiClient } from 'n-payment/xrpl';

const kit = await AssetClient.connect(process.env.XRPL_RPC!, {
  seed: process.env.XRPL_SEED!
});
const defi = DefiClient.create(kit.connection, kit.wallet);

const { received, route } = await defi.amm.swap('XRP', 'RLUSD', '50');
console.log(`Swapped 50 XRP → ${received} RLUSD (via ${route})`);
```

### Example 5: Full DeFi App (30 lines)

```typescript
import { AssetClient, DefiClient } from 'n-payment/xrpl';

const kit = await AssetClient.connect(process.env.XRPL_RPC!, {
  seed: process.env.XRPL_SEED!
});
const defi = DefiClient.create(kit.connection, kit.wallet);

// 1. Check XRP/USD price
const price = await defi.oracle.getAggregatePrice('XRP', 'USD', 'median');
console.log(`XRP = $${price.price}`);

// 2. Swap XRP for RLUSD
const swap = await defi.amm.swap('XRP', 'RLUSD', '100');
console.log(`Got ${swap.received} RLUSD`);

// 3. Deposit RLUSD into vault (devnet only until XLS-65 activates)
const deposit = await defi.vault.deposit('vault-001', swap.received);
console.log(`Vault shares: ${deposit.sharesReceived}`);

// 4. Provide AMM liquidity
const lp = await defi.amm.deposit('RLUSD', 'XRP', {
  amountA: '500', amountB: '250'
});
console.log(`LP tokens: ${lp.lpTokensReceived}`);
```

## 4. Migration Guide (v0.22-v0.27 → v0.28)

### API Mapping Table

| Old API (v0.22-v0.27) | New API (v0.28) | Status |
|------------------------|-----------------|--------|
| `new XrplPaymentClient(conn, wallet, issuer)` | `AssetClient.create(conn, wallet)` | Old works (deprecated) |
| `client.ensureTrustLine()` | `kit.resolve('RLUSD').approve()` | Old works (deprecated) |
| `getRLUSDBalance(conn, addr, issuer)` | `kit.resolve('RLUSD').balanceOf(addr)` | Old works (deprecated) |
| `readAccountState(conn, addr, issuer)` | `kit.resolve('RLUSD').preflight(addr, amt)` | Old works (deprecated) |
| `client.preflight()` | `kit.resolve(asset).preflight(to, amt)` | Old works (deprecated) |

### Automated Migration

```bash
npx n-payment migrate --dry-run   # preview changes
npx n-payment migrate              # apply migration
```

The migration script:
1. Scans `*.ts` files for deprecated imports
2. Suggests replacements with line numbers
3. Updates imports from `n-payment` to `n-payment/xrpl`
4. Preserves existing behavior — zero breaking changes

## 5. Agent Skill Files

New SKILL.md files for AI agent hosts (Claude, Kiro, Codex):

| Skill | Triggers | Purpose |
|-------|----------|---------|
| `pay-xrpl-asset-kit.md` | "check balance", "send RLUSD", "transfer XRP" | Unified asset operations |
| `xrpl-defi-vault.md` | "deposit to vault", "check vault shares" | Vault deposit/withdraw |
| `xrpl-defi-amm.md` | "swap XRP for RLUSD", "add liquidity" | AMM operations |
| `xrpl-paywall.md` | "create paid endpoint", "set up x402" | x402 paywall setup |

Each follows the n-payment SKILL.md template with triggers, inputs, outputs, eval criteria.

## 6. Error Messages

Human-readable errors that tell builders exactly what to do:

```typescript
const ERROR_MESSAGES = {
  TRUST_LINE_REQUIRED:
    'Recipient has no trust line for {currency}. Call asset.approve() first, ' +
    'or pass autoApprove: true to transfer().',

  INSUFFICIENT_RESERVE:
    'Transfer would drop below {reserve} XRP reserve. ' +
    'Need {shortfall} XRP more. Current balance: {balance} XRP.',

  MPT_NOT_AUTHORIZED:
    'MPT {mptId} requires authorization. ' +
    'Call asset.approve() before transferring.',

  PARTIAL_PAYMENT_DETECTED:
    'Only {delivered}/{expected} {currency} delivered (partial payment). ' +
    'Enable partialPayment: true to allow, or send the full amount.',

  ISSUER_FROZEN:
    '{currency} is {freezeType} frozen by issuer {issuer}. ' +
    'Cannot transfer until issuer unfreezes.',

  AMENDMENT_NOT_ACTIVE:
    '{amendment} is not yet active on {network}. ' +
    'Use devnet for testing. Current support: {supportPct}%.',
};
```

## 7. Distribution Channels

| Channel | Action | Target |
|---------|--------|--------|
| npm | Ship as part of `n-payment` package | Existing 765+ weekly downloads |
| npx | `npx n-payment init xrpl` CLI command | New entry point |
| xrpl.org | List on xrpl.org/docs/agents/ | Community discovery |
| Agent skills | `@phamnim/n-payment-asset-kit-skill` | Claude/Kiro/Codex |
| GitHub | Examples + README in `n-payment` repo | SEO + discoverability |

## 8. Success Metrics

| Metric | Target |
|--------|--------|
| Time to first working app | ≤15 minutes |
| CLI init to running example | ≤3 minutes |
| Zero migration breakage | 0 breaking changes |
| npm weekly downloads | +30% within 30 days of ship |
| Error message clarity | Every error includes "what to do next" |
