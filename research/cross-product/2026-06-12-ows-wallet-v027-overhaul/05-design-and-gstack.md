# 05 — Design + Gstack 15-frame on 5 candidate v0.27 designs

**Date:** 2026-06-12  ·  **Method:** Garry Tan canonical 15-frame applied per-design  ·  **Output:** scored matrix + locked design **D2+D5** at 42/45 + the 4 anchors that flow from it

## The 5 candidate designs brainstormed

| ID | Design | One-liner |
|---|---|---|
| **D1** | Surgical patch | Add Solana + Sui + XRPL + Cosmos signing paths to existing `OWSWallet` (4-chain extension), keep the rest of the API as-is |
| **D2** | CAIP-2 native rewrite | Replace `OWSWallet` with a CAIP-2-keyed multichain wrapper that auto-resolves any `${namespace}:${reference}` to OWS chain family + delegates |
| **D3** | OWS-as-default | Flip the SDK so OWS-driver is the recommended path; legacy privateKey is opt-in fallback; deprecate privateKey in v1.0 |
| **D4** | OWS-only | Drop privateKey path entirely in v0.27; force users onto OWS; major version bump |
| **D5** | Full lifecycle exposure | New `n-payment/src/ows/lifecycle.ts` exposing all 11 lifecycle ops + policy + API key as typed TS API (works alongside any wallet design above) |

Two designs combine cleanly: **D2 + D5** is the pair we evaluate in the locked path. D1 is the timid patch; D3/D4 are the aggressive narrative shifts.

## Frame-by-frame scoring

### F1 — Cash flow > narrative

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | Adds 4 chains; revenue thin without lifecycle ops |
| **D2** | 3/3 | All 11 chains addressable → 6 net-new chains × per-call paywalls + grant ask |
| D3 | 2/3 | Deprecation costs short-term churn |
| D4 | 1/3 | Breaking change kills v0.25 users |
| **D5** | 3/3 | Lifecycle ops directly enable agent-team isolation as a paid feature |

### F2 — Convergence

| Design | Score | Rationale |
|---|---|---|
| D1-D5 | 3/3 | All ride the same 7-wave convergence: OWS launch + MoonAgents Desktop + ChatGPT App Store + 165M x402 tx + 3-layer stack lock + SEP-2752 + Zerion CLI |

### F3 — Asymmetric "only X"

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | "First multichain SDK with 4 OWS chains" — 4 is half-measure |
| **D2** | 3/3 | "First multichain agentic SDK with all 11 OWS chain families CAIP-2-bound" — empty space |
| D3 | 2/3 | OWS-as-default narrative is forkable in 1 week |
| D4 | 1/3 | Aggressive cuts trust, not asymmetric advantage |
| **D5** | 3/3 | "First TS SDK exposing the full OWS lifecycle as ergonomic typed API" — empty |

### F4 — Leader in growing space

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | 4 chains is mid-tier |
| **D2** | 3/3 | Full 11 chain coverage = leader claim |
| D3 | 3/3 | Default-flip claims category leadership |
| D4 | 2/3 | Aggressive — likely loses some users |
| **D5** | 3/3 | Lifecycle as a category — first mover |

### F5 — Anti-establishment

| Design | Score | Rationale |
|---|---|---|
| D1-D5 | 3/3 | All ship as MIT OSS; community-led contribution to OWS ecosystem |

### F6 — Reflexive loop

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | Limited; only 4 chains compound |
| **D2** | 3/3 | Each chain rail × OWS bound = compounds across full surface |
| D3 | 3/3 | Default flip drives every user into OWS = adoption multiplier |
| D4 | 2/3 | Forces but breaks |
| **D5** | 3/3 | Each lifecycle op cited in each demo |

### F7 — Burden of proof inverted

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | "Show me a 4-chain OWS-bound SDK" — partially empty |
| **D2** | 3/3 | "Show me an 11-chain CAIP-2-native OWS-bound agentic SDK" — totally empty |
| D3 | 2/3 | Default-flip differentiator weak |
| D4 | 2/3 | Same |
| **D5** | 3/3 | "Show me a TS API that wraps full OWS lifecycle" — empty |

### F8 — Tail optionality

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | Partial chain coverage caps tail |
| **D2** | 3/3 | If OWS wins Layer 0, full-chain SDK becomes the canonical binding = $1M+ ARR ceiling |
| D3 | 3/3 | Same tail; depends on D2 |
| D4 | 2/3 | Risk reduces tail |
| **D5** | 3/3 | Lifecycle-as-feature unlocks enterprise sub-agent isolation — high tail |

### F9 — Structural forcing

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | Limited forcing |
| **D2** | 3/3 | Enterprise FI requirements (key custody, audit log, recovery) force OWS as compliance layer |
| D3 | 3/3 | Same — and forcing accelerates if v1.0 deprecates privateKey |
| D4 | 2/3 | Forces too aggressively |
| **D5** | 3/3 | SOC2 / FI security review forces lifecycle features (rotation, key revocation, audit log) |

### F10 — Convenience moat

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | 4 chains is modest convenience |
| **D2** | 3/3 | One config flag → 11 chains = highest convenience leap in n-payment history |
| D3 | 3/3 | Default-flip means "just install OWS" as setup |
| D4 | 2/3 | Convenience hit by force |
| **D5** | 2/3 | Lifecycle is not first-touch; less convenience-driving |

### F11 — Composability

| Design | Score | Rationale |
|---|---|---|
| D1-D5 | 3/3 | All compose with mcp-generator + payment-skill + every chain rail |

### F12 — Contrarian-defensible

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | Forkable in 2 weeks |
| **D2** | 3/3 | First-mover with all 11 wired + 6 new chain rails — defensible 30-60 days |
| D3 | 2/3 | Default-flip narrative is forkable |
| D4 | 2/3 | Forced churn weakens defense |
| **D5** | 3/3 | Lifecycle TS API requires depth + correctness — harder to fork at quality |

### F13 — Low-float

n/a for all — no token.

### F14 — Rebalancing

| Design | Score | Rationale |
|---|---|---|
| D1-D5 | 3/3 | Fail-forward; if one anchor slips others continue |

### F15 — Anti-establishment OSS

| Design | Score | Rationale |
|---|---|---|
| D1-D5 | 3/3 | All MIT |

## Aggregate scoring

| Design | F1 | F2 | F3 | F4 | F5 | F6 | F7 | F8 | F9 | F10 | F11 | F12 | F14 | F15 | **Total** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D1 surgical patch | 2 | 3 | 2 | 2 | 3 | 2 | 2 | 2 | 2 | 2 | 3 | 2 | 3 | 3 | **33/45** |
| **D2 CAIP-2 native rewrite** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **42/45** |
| D3 OWS-as-default narrative | 2 | 3 | 2 | 3 | 3 | 3 | 2 | 3 | 3 | 3 | 3 | 2 | 3 | 3 | **38/45** |
| D4 OWS-only (drop privateKey) | 1 | 3 | 1 | 2 | 3 | 2 | 2 | 2 | 2 | 2 | 3 | 2 | 3 | 3 | **31/45** |
| **D5 Full lifecycle TS API** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **2** | **3** | **3** | **3** | **3** | **41/45** |

(F13 omitted; max 45.)

**Locked: D2 + D5 combined.** D2 scores 42/45 standalone; D5 scores 41/45 standalone. They compose perfectly — D2 wires the wallet, D5 wires the lifecycle. D3 is good narrative but dropped because D2 + a release-notes section achieves the same default-shift framing without forcing migration. D4 is rejected as too aggressive. D1 is a strict subset of D2.

## The combined design (the locked answer)

```typescript
// ─────────────────────────────────────────────────────────────────────
// D2 — CAIP-2-native multichain wallet (replaces wallet.ts)
// ─────────────────────────────────────────────────────────────────────

import type { ChainId } from '@open-wallet-standard/core';     // CAIP-2 string

export class OwsWallet {
  // Universal — accepts any CAIP-2 chain ID
  async getAddress(chainId: ChainId): Promise<string>
  async getBalance(chainId: ChainId, asset: AssetId): Promise<bigint>
  async signMessage(chainId: ChainId, message: string): Promise<string>
  async signTransaction(chainId: ChainId, tx: TxRequest): Promise<SignedTx>
  async signAndSend(chainId: ChainId, tx: TxRequest): Promise<TxResult>
  async signTypedData(chainId: ChainId, params: TypedDataParams): Promise<string>
  
  // Convenience — auto-detects chain family from CAIP-2 namespace
  async transfer(chainId: ChainId, to: string, asset: AssetId, amount: bigint): Promise<TxResult>
}

// ─────────────────────────────────────────────────────────────────────
// D5 — Full lifecycle TS API (new file lifecycle.ts)
// ─────────────────────────────────────────────────────────────────────

import { ows } from 'n-payment/ows';

// Creation
const desc = await ows.createWallet({ name: 'agent-treasury', chains: ['eip155:8453', 'xrpl:mainnet', 'sui:mainnet'], mnemonicStrength: 256 });
await ows.importMnemonic({ name: 'imported' });   // mnemonic via stdin only
await ows.importPrivateKey({ name, key, family: 'evm' });
await ows.importKeystore({ name, file: '~/keystore.json' });

// Export
const mnemonic = await ows.exportMnemonic({ wallet, confirm: true });

// Backup / restore
await ows.backupVault({ output: '~/backup.tar.gz.enc', passphraseEnv: 'OWS_BACKUP_PASS' });
await ows.restoreVault({ input: '~/backup.tar.gz.enc' });
await ows.configureAutoBackup({ schedule: 'daily', retention: 30 });

// Recovery
const recovered = await ows.recover({ name: 'recovered', mnemonic, chains, gapLimit: 20 });

// Active management
await ows.lock(wallet);
await ows.unlock(wallet, passphrase);
await ows.rotate({ from: 'old', to: 'new', chains: ['eip155:8453'] });
const found = await ows.discover({ chainType: 'evm', namePattern: 'agent-*', hasPolicy: true });
await ows.delete({ wallet, confirm: true });

// Policy + API key (sub-agent isolation)
const policyId = await ows.createPolicy({
  allowChains: ['eip155:8453', 'xrpl:mainnet'],
  expiry: '2027-06-30T00:00:00Z',
  maxValuePerTx: '5.00 USD',
  customExec: '~/check-velocity.sh',
});
const apiKey = await ows.createApiKey({ name: 'sub-agent-A', wallets: [walletId], policy: policyId, expires: '2026-12-31T00:00:00Z' });
const keys = await ows.listApiKeys();
await ows.revokeApiKey(apiKey.id);

// Mnemonic utilities
const mnemonic = await ows.generateMnemonic({ words: 24 });
const addr = await ows.deriveAddress({ mnemonic, chain: 'xrpl:mainnet', index: 0 });
```

## CAIP-2 → OWS chain family resolver (the central new helper)

```typescript
// src/ows/caip2-resolver.ts
type ChainFamily = 'evm' | 'solana' | 'bitcoin' | 'cosmos' | 'tron' | 'ton' | 'sui' | 'xrpl' | 'spark' | 'fil' | 'near';

export function resolveOwsFamily(caip2: ChainId): ChainFamily {
  const namespace = caip2.split(':')[0];
  switch (namespace) {
    case 'eip155': return 'evm';
    case 'solana': return 'solana';
    case 'bip122': return 'bitcoin';
    case 'cosmos': return 'cosmos';
    case 'tron':   return 'tron';
    case 'ton':    return 'ton';
    case 'sui':    return 'sui';
    case 'xrpl':   return 'xrpl';
    case 'spark':  return 'spark';
    case 'fil':    return 'fil';
    case 'near':   return 'near';
    default:
      throw new NPaymentError(
        `Unsupported CAIP-2 namespace for OWS: ${namespace}`,
        'OWS_UNSUPPORTED_CHAIN',
        `Use a chain in: eip155, solana, bip122, cosmos, tron, ton, sui, xrpl, spark, fil, near. Stellar is not yet in OWS spec — track v0.28 contribution.`
      );
  }
}
```

That's ~30 lines. The whole resolver. From there `OwsWallet.signMessage(caip2, msg)` becomes:

```typescript
async signMessage(chainId: ChainId, message: string): Promise<string> {
  await this.ensureReady();
  if (!this.driver) {
    return this.legacySignMessage(chainId, message);   // privateKey path
  }
  const family = resolveOwsFamily(chainId);             // 'xrpl' / 'sui' / 'solana' / etc.
  const result = await ows.signMessage(this.walletName, family, message);
  return result.signature;
}
```

Per-chain logic the SDK previously hand-rolled (xrpl-py for XRPL, @solana/web3.js for Solana, @cosmjs/stargate for Cosmos) becomes optional fallback when OWS is absent. **The complexity moves from us to OWS Rust core.**

## Anchor sequencing (per [`00-tldr.md`](./00-tldr.md))

| Anchor | Score | Sprint window | Effort |
|---|---|---|---|
| A1 OwsWallet v2 (D2 implementation) | 44/45 | Sep 22-25 | ~20h |
| A2 Full lifecycle TS API (D5 implementation) | 42/45 | Sep 25-26 | ~12h |
| A3 11-chain reference demos | 41/45 | Sep 26-27 | ~12h |
| A4 Substack #13 + Vietnamese tutorial + 3 DMs | 40/45 | Sep 27-28 | ~8h |

**Total ~52h over 7 days.**

## What we explicitly defer to v0.28+

- **Stellar OWS contribution** — file Stellar as 12th chain family in the OWS spec (we have 10 production Stellar files; ~6h to spec, ~12h to implement upstream)
- **HSM / Secure Enclave bindings** — wait for OWS core to ship them
- **SEP-2752 binding** — wait for the proposal to land in MCP spec
- **Aptos / Algorand / Polkadot** — file as additional chain families if user demand emerges
- **Hardware wallet plug** — Ledger / Trezor as OWS signing-source plugins

These are **v0.28 - v0.30 candidates**. v0.27 stays focused.

## Pessimistic / realistic / optimistic ceilings

| Scenario | Day-90 Gstack |
|---|---|
| **Pessimistic** (MoonPay ships their own multichain SDK at parity, Coinbase/Cloudflare add OWS bindings) | **38/45** — F3, F12 drop |
| **Realistic** (we ship as planned, MoonPay retweets, 1 grant lands, 5+ community demos cite us) | **43/45** — confirmed |
| **Optimistic** (Stellar contribution accepted upstream, MoonPay partnership, SEP-2752 reference impl, enterprise pilot) | **45/45** |

Path to optimistic Day-180:
- F4 → 3/3 stays once 200+ npm installs/week sustained
- F1 → 3/3 once enterprise pilot ARR > $200K
- F12 → 3/3 stays once Stellar OWS contribution lands upstream (locks the contributor moat)
