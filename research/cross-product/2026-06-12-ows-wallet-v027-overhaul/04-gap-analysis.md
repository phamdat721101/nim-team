# 04 — Gap analysis — n-payment v0.25 OWS surface vs OWS spec v1.3.2

**Date:** 2026-06-12  ·  **Method:** side-by-side capability matrix; n-payment columns sourced from `01-source-code-context.md` re-scan; OWS columns sourced from `02-ows-deep-dive.md` spec analysis  ·  **Verdict:** 3 ops × 1 chain family of 28 ops × 11 families = ~10% surface coverage; v0.27 closes to ~95%

## The single matrix that shows the gap

| Capability | OWS spec v1.3.2 | n-payment v0.25 (today) | Gap | v0.27 plan |
|---|---|---|---|---|
| **Wallet — create from new mnemonic** | ✓ `ows wallet create` | ✗ | ●●● | ✓ `ows.createWallet({ name, chains, mnemonicStrength })` |
| **Wallet — import mnemonic (interactive stdin)** | ✓ | ✗ | ●●● | ✓ `ows.importMnemonic({ name })` (reads via stdin only) |
| **Wallet — import private key (raw hex)** | ✓ | partial (privateKey config field bypasses OWS vault) | ●● | ✓ `ows.importPrivateKey({ name, key, family })` |
| **Wallet — import keystore v3** | ✓ | ✗ | ●● | ✓ `ows.importKeystore({ name, file })` |
| **Wallet — import WIF (Bitcoin)** | ✓ | ✗ | ●● | ✓ `ows.importWif({ name, key })` |
| **Wallet — import Solana keypair JSON** | ✓ | ✗ | ●● | ✓ `ows.importSolanaKeypair({ name, file })` |
| **Wallet — import Sui keystore JSON** | ✓ | ✗ | ●● | ✓ `ows.importSuiKeystore({ name, file })` |
| **Wallet — export mnemonic (with confirm)** | ✓ | ✗ | ●● | ✓ `ows.exportMnemonic({ wallet, confirm: true })` |
| **Wallet — export keystore v3** | ✓ | ✗ | ●● | ✓ `ows.exportKeystore({ wallet, account, output })` |
| **Wallet — export raw private key (single account)** | ✓ | ✗ | ● | ✓ `ows.exportRaw({ wallet, account })` |
| **Vault — encrypted backup** | ✓ tar.gz.enc | ✗ | ●●● | ✓ `ows.backupVault({ output, passphraseEnv })` |
| **Vault — restore from backup** | ✓ | ✗ | ●●● | ✓ `ows.restoreVault({ input })` |
| **Vault — automated daily backup** | ✓ via config.json | ✗ | ●● | ✓ `ows.configureAutoBackup({ schedule, retention })` |
| **Wallet — recover from mnemonic (BIP-44 gap-limit)** | ✓ `ows wallet recover` | ✗ | ●●● | ✓ `ows.recover({ name, mnemonic, chains, gapLimit: 20 })` |
| **Wallet — securely delete + audit log** | ✓ overwrite with random bytes before unlink | ✗ | ●●● | ✓ `ows.delete({ wallet, confirm: true })` |
| **Wallet — rotate (transfer + new wallet)** | ✓ | ✗ | ●●● | ✓ `ows.rotate({ from, to, chain })` |
| **Wallet — discover by criteria** | ✓ | ✗ | ●● | ✓ `ows.discover({ chainType, namePattern, hasPolicy })` |
| **Wallet — lock / unlock** | ✓ | ✗ | ●● | ✓ `ows.lock(wallet)` / `ows.unlock(wallet, passphrase)` |
| **Sign — message** | ✓ all chains | ✓ EVM-only via wallet.ts | ● | ✓ all chain families |
| **Sign — transaction** | ✓ all chains | ✓ EVM-only via cli-driver.ts | ● | ✓ all chain families |
| **Sign — sign and send** | ✓ all chains | ✓ EVM-only | ● | ✓ all chain families |
| **Sign — EIP-712 typed data** | ✓ EVM | partial (privateKey path only — driver path not wired) | ● | ✓ both paths wired |
| **Policy — create from JSON** | ✓ | ✗ | ●● | ✓ `ows.createPolicy({ allowChains, expiry, customExec })` |
| **Policy — list / show / delete** | ✓ | ✗ | ● | ✓ wired |
| **API key — create scoped** | ✓ | ✗ | ●●● | ✓ `ows.createApiKey({ wallets, policy, expires })` |
| **API key — list / revoke** | ✓ | ✗ | ●● | ✓ wired |
| **Mnemonic — generate (BIP-39)** | ✓ | ✗ | ● | ✓ `ows.generateMnemonic({ words: 12 \| 24 })` |
| **Mnemonic — derive address** | ✓ | ✗ | ● | ✓ `ows.deriveAddress({ mnemonic, chain, index })` |

**Severity legend:** ● = nice-to-have · ●● = should-have · ●●● = must-have

**Counts:** 28 capabilities total; **3 wired today (~11%)**, **25 missing (~89%)**; v0.27 wires all but 2 (HSM bindings + Stellar contribution — both deferred to v0.28+).

## Chain coverage gap (the second axis)

| OWS chain family | OWS support | n-payment chain rail support | n-payment v0.25 OWS-bound? | v0.27 OWS-bound? |
|---|---|---|---|---|
| EVM (`eip155:*`) | ✓ — 11 named networks | ✓ — 18 EVM chains | ✓ | ✓ kept |
| Solana | ✓ | ✓ — `solana-mainnet` rail | ✗ | ✓ |
| Bitcoin | ✓ | partial — only via GOAT BTC L2 (eip155 wrap) | ✗ | ✓ + native BTC |
| Cosmos | ✓ — 1+ named networks | ✓ — Initia (`cosmos:interwoven-1`) | ✗ | ✓ |
| Tron | ✓ | ✗ | – | ✓ (new chain) |
| TON | ✓ | ✗ | – | ✓ (new chain) |
| Sui | ✓ | ✗ in n-payment (✓ in OpenLoop) | ✗ | ✓ (new chain in n-payment) |
| XRPL | ✓ | ✓ — `xrpl-mainnet` + `xrpl-testnet` | ✗ | ✓ |
| Spark (Bitcoin L2) | ✓ | ✗ | – | ✓ (new chain) |
| Filecoin | ✓ | ✗ | – | ✓ (new chain) |
| NEAR | ✓ | partial — research session 2026-06-05 + plan | ✗ | ✓ (new chain) |
| **Stellar** | **✗ — not in OWS spec yet** | ✓ — 10 production files | – | **kept on horizon SDK + v0.28 contribute Stellar to OWS** |

**Coverage delta:** v0.25 OWS-binds 1 chain family (EVM, ~18 of n-payment's 27 chains); v0.27 OWS-binds 11 chain families (~24 of 27, missing only Stellar + Stellar testnet + GOAT BTC L2's non-EVM mode). **+3× chain-family coverage; +6 net new chains added to n-payment's surface (Tron, TON, Sui, Spark, Filecoin, NEAR).**

## Lifecycle severity-weighted gap

Adding capability severity weights (●=1, ●●=2, ●●●=3) to count weighted-points-of-coverage:

| Phase | OWS spec total weighted points | v0.25 wired | v0.27 wired |
|---|---|---|---|
| Wallet creation + import | 18 (3+3+2+2+2+2+2+2) | 1 (privateKey partial) | 18 |
| Export | 5 (2+2+1) | 0 | 5 |
| Backup + restore + auto-backup | 8 (3+3+2) | 0 | 8 |
| Recovery | 3 | 0 | 3 |
| Delete | 3 | 0 | 3 |
| Rotate | 3 | 0 | 3 |
| Discover + lock/unlock | 4 (2+2) | 0 | 4 |
| Sign (4 ops) | 4 (1+1+1+1) | 4 (EVM only — counted as full points but actually ⅓ chain-coverage) | 4 |
| Policy (4 ops) | 5 (2+1+1+1) | 0 | 5 |
| API key (3 ops) | 6 (3+2+1) | 0 | 6 |
| Mnemonic utilities | 2 (1+1) | 0 | 2 |
| **Total** | **61** | **5 (8%)** | **61 (100%)** |

(Sign points are weighted as 4 here because they count as 1-point-per-op, but the **chain-family coverage modifier** would knock that down to ~0.36 because v0.25 only wires 4 of 11 sign families. So the practical coverage in v0.25 is closer to 5%.)

## Where the gap hurts in production

Today's n-payment users hit the gap in concrete ways:

1. **No native multichain wallet provisioning.** A user who wants to pay paywalls on XRPL + Solana + Cosmos has to provide 3 separate `privateKey` config values; OWS would give them one mnemonic.

2. **Recovery is unsupported.** If a user loses their `privateKey` env var, no path to recover. With OWS, they recover from mnemonic via gap-limit scan in 30 seconds.

3. **No agent isolation.** Agent A and Agent B share the same `privateKey` env or run with different envs. With OWS, both share a wallet but each gets a scoped API key with its own policy.

4. **No audit trail.** Every signature is silent. With OWS, every signing operation logs to `~/.ows/logs/audit.log` with caller info, timestamp, chain, tx hash.

5. **No backup story.** Users have no documented backup workflow. With OWS, they run `ows backup` once and have a portable encrypted vault.

6. **Tron + TON + NEAR + Spark + Filecoin are not addressable at all.** n-payment can't pay paywalls on these chains today. OWS gives us the wallet primitive for free; we add a thin chain-adapter layer per chain.

7. **EIP-712 path through OWS driver is unfinished** (per `wallet.ts` comment: *"signTypedData requires ows.privateKey (OWS driver EIP-712 path not yet wired)"*). Means EIP-3009 sponsored payments fall back to privateKey mode, which defeats the OWS security model.

Each gap is a P0/P1/P2 production issue depending on the user's scenario. v0.27 fixes all 7 simultaneously.

## What we keep as legacy (the back-compat decision)

We do NOT remove the `privateKey` path. Two reasons:

1. **CI / serverless envs** can't always run OWS (no filesystem in some Vercel functions, Cloudflare Workers, etc.). PrivateKey-from-env stays the documented escape hatch.
2. **v0.25 users** ship today; breaking changes here would break Celo + RLUSD + iUSD users.

The legacy path becomes "lite mode" — explicitly documented as less secure but preserved. v0.27 release notes will say:

> *PrivateKey mode is fully supported and unchanged. New: any caller who installs `@open-wallet-standard/core` and passes only `ows: { wallet: 'name' }` gets the full OWS lifecycle automatically — no privateKey needed, encrypted-at-rest keys, policy-gated signing, multichain coverage. Migration is opt-in and additive.*

## Migration path for existing v0.25 users

```typescript
// v0.25 — works in v0.27 unchanged
const client = createPaymentClient({
  chains: ['base'],
  ows: { wallet: 'agent-treasury', privateKey: '0xabc…' },
});

// v0.27 — new "OWS native" path (privateKey omitted)
const client = createPaymentClient({
  chains: ['base', 'xrpl-mainnet', 'solana-mainnet', 'cosmos-hub', 'near-mainnet', 'sui-mainnet'],
  ows: { wallet: 'agent-treasury' },     // ← that's it
});

// v0.27 — full lifecycle
import { ows } from 'n-payment/ows';
await ows.createWallet({ name: 'new-agent', chains: ['eip155:8453', 'xrpl:mainnet', 'sui:mainnet'] });
const apiKey = await ows.createApiKey({ name: 'sub-agent-A', wallets: ['new-agent'], policy: 'rate-limited' });
```

The migration is **purely additive**. Zero breaking changes. v0.25 users get the v0.27 OWS surface as a bonus by upgrading.

## Net summary of the gap

The gap has two axes (lifecycle ops × chain families) and one quality dimension (legacy vs OWS-native security model). Today we cover:
- **lifecycle ops:** 5/61 weighted points (~8%)
- **chain families:** 1/11 (~9%, or 4/11 if we count partial via legacy chain libs)
- **security model:** legacy (privateKey-in-env) by default

Post-v0.27:
- **lifecycle ops:** 61/61 weighted points (~100%)
- **chain families:** 11/11 (100%)
- **security model:** OWS-native (encrypted vault + policy + API keys + audit log)

That's a step-function improvement. **52h of engineering for a 12× capability increase + 11× chain coverage** is the kind of leverage Gstack F8 (tail optionality) loves.
