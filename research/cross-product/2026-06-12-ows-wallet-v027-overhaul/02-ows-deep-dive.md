# 02 — OWS deep dive — spec, lifecycle, supported chains, policy, keys

**Date:** 2026-06-12  ·  **Primary sources:** github.com/open-wallet-standard/core README (v1.3.2 Apr 20 2026) + raw `docs/06-wallet-lifecycle.md` + raw `docs/07-supported-chains.md` + locally-installed `~/.kiro/skills/ows/SKILL.md` (v1.3.2)  ·  **Secondary:** moonpay.com newsroom (Mar 23 2026 launch announcement) + cryptobriefing.com / morningstar.com / blockster.com / ainvest.com / thedefiant.io / bitcoin.com (Q1 2026 launch coverage)

## What OWS actually is (one paragraph)

OWS is **a local, on-disk, encrypted, policy-gated, multi-curve, multi-chain wallet vault** with a **Rust core** and **Node.js + Python bindings** plus a **CLI**, designed so that AI agents (and humans) can hold and use cryptographic identities across blockchains without ever exposing private keys to the application or the agent calling the wallet. Keys are stored at `~/.ows/wallets/<uuid>/wallet.json`, encrypted with **AES-256-GCM** + **scrypt KDF** (N=2¹⁶, r=8, p=1), decrypted **only inside the OWS signing path after a pre-signing policy engine evaluates the request**, then **immediately wiped from memory before the signature returns**. The OWS API never returns raw private keys to the caller. Each wallet's signing surface is **CAIP-2 keyed** so a single mnemonic derives accounts for all 11 supported chain families via BIP-32/BIP-44/SLIP-44 paths.

## The architecture diagram (verbatim from the spec)

```
Agent / CLI / App
       │
       │  OWS Interface (SDK / CLI)
       ▼
┌─────────────────────┐
│    Access Layer     │     1. Caller invokes sign()
│  ┌────────────────┐ │     2. Policy engine evaluates (for API tokens)
│  │ Policy Engine  │ │     3. Key decrypted in hardened memory
│  │ (pre-signing)  │ │     4. Transaction signed
│  └───────┬────────┘ │     5. Key wiped from memory
│  ┌───────▼────────┐ │     6. Signature returned
│  │  Signing Core  │ │
│  │  (in-process)  │ │     The OWS API never returns
│  └───────┬────────┘ │     raw private keys.
│  ┌───────▼────────┐ │
│  │  Wallet Vault  │ │
│  │ ~/.ows/wallets/│ │
│  └────────────────┘ │
└─────────────────────┘
```

This is the architectural primitive: **the Access Layer enforces who can do what; the Signing Core does cryptography; the Wallet Vault stores keys.** Anything an agent SDK does layers on top of the Access Layer, never against the Vault directly.

## The 11 chain families (the supported-chains spec, verbatim)

| Family | Curve | SLIP-44 Coin Type | Derivation Path | Address Format | CAIP-2 Namespace |
|---|---|---|---|---|---|
| **EVM** | secp256k1 | 60 | `m/44'/60'/0'/0/{index}` | EIP-55 checksummed hex | `eip155` |
| **Solana** | Ed25519 | 501 | `m/44'/501'/{index}'/0'` | Base58-encoded public key | `solana` |
| **Bitcoin** | secp256k1 | 0 | `m/84'/0'/0'/0/{index}` | Bech32 native segwit | `bip122` |
| **Cosmos** | secp256k1 | 118 | `m/44'/118'/0'/0/{index}` | Bech32 (`cosmos1...`) | `cosmos` |
| **Tron** | secp256k1 | 195 | `m/44'/195'/0'/0/{index}` | Base58Check (`T...`) | `tron` |
| **TON** | Ed25519 | 607 | `m/44'/607'/{index}'` | Base64url wallet v5r1 (`UQ...`) | `ton` |
| **Sui** | Ed25519 | 784 | `m/44'/784'/{index}'/0'/0'` | `0x` + BLAKE2b-256 hex (32 bytes) | `sui` |
| **XRPL** | secp256k1 | 144 | `m/44'/144'/0'/0/{index}` | Base58Check (`r...`) | `xrpl` |
| **Spark** (Bitcoin L2) | secp256k1 | 8797555 | `m/84'/0'/0'/0/{index}` | `spark:` + compressed pubkey hex | `spark` |
| **Filecoin** | secp256k1 | 461 | `m/44'/461'/0'/0/{index}` | `f1` + base32(blake2b-160) | `fil` |
| **NEAR** | Ed25519 | 397 | `m/44'/397'/{index}'` | 64-char lowercase hex (implicit account) | `near` |

**A single mnemonic derives accounts for all 11 families.** That's the universal-wallet promise — your `agent-treasury` mnemonic generates an EVM address, a Solana address, an XRPL address, a Sui address, a Cosmos address, all in one call.

### Known networks named in the latest spec

EVM: Ethereum (`eip155:1`) · Polygon (`eip155:137`) · Arbitrum (`eip155:42161`) · Optimism (`eip155:10`) · Base (`eip155:8453`) · **Plasma (`eip155:9745`)** · BSC (`eip155:56`) · Avalanche (`eip155:43114`) · **Etherlink (`eip155:42793`)** · **Tempo (`eip155:4217`)** · **Hyperliquid (`eip155:999`)**.

Non-EVM: Solana (`solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp`) · Bitcoin (`bip122:000000000019d6689c085ae165831e93`) · Cosmos (`cosmos:cosmoshub-4`) · Tron (`tron:mainnet`) · TON (`ton:mainnet`) · Sui (`sui:mainnet`) · XRPL (`xrpl:mainnet`) · Spark (`spark:mainnet`) · Filecoin (`fil:mainnet`) · **NEAR (`near:mainnet`) · NEAR testnet (`near:testnet`)**.

The spec explicitly notes: *"OWS uses CAIP identifiers throughout. All wallet files, policy contexts, audit logs, and API parameters use these canonical formats — never shorthand aliases."* That's our integration contract.

### Adding a new chain (per the spec)

The spec is explicit: *"No changes to OWS core, the signing interface, or the policy engine are needed."* You just need to:
1. Define a canonical chain identifier, preferably using CAIP-2
2. Specify the derivation path and coin type
3. Specify the address encoding and checksum behavior
4. Define the signing and message-signing behavior
5. Document any transaction serialization rules

This means **Stellar, Aptos, Algorand, Tezos, Polkadot, NEAR-testnet** etc. can be added by external contributors. **A potential v0.28 contribution: file Stellar as the 12th OWS chain family** — we have 10 production Stellar files in `n-payment/src/stellar/` ready to upstream the wallet/derivation logic.

## The 11 lifecycle operations (the lifecycle spec, distilled)

### Creation

```typescript
// Generate fresh BIP-39 mnemonic + derive accounts
await ows.createWallet({
  name: "agent-treasury",
  chainType: "evm",
  chains: ["eip155:8453", "eip155:1"],
  accountCount: 1,
  mnemonicStrength: 256       // 128 = 12 words, 256 = 24 words
});
// Returns: WalletDescriptor (never the mnemonic)
```

Flow:
1. Generate 128/256 bits cryptographically secure randomness
2. Encode as BIP-39 mnemonic
3. Derive master seed via PBKDF2
4. Derive accounts for each requested chain
5. Encrypt mnemonic with vault passphrase (scrypt + AES-256-GCM)
6. Write `~/.ows/wallets/<uuid>/wallet.json`
7. Wipe mnemonic + seed + private keys from memory
8. Return only `WalletDescriptor` (addresses + IDs + metadata — never the mnemonic)

### Import (6 formats)

| Format | Source | n-payment value |
|---|---|---|
| BIP-39 mnemonic (interactive stdin) | Hardware wallet recovery, MetaMask export | High — most common case |
| Raw private key (hex) | Existing single-chain hot wallet | High — many devs have this |
| Ethereum Keystore v3 | geth, MetaMask | Medium — institutional users |
| WIF (Bitcoin Wallet Import Format) | bitcoind, Electrum | Medium — Bitcoin natives |
| Solana keypair JSON (`~/.config/solana/id.json`) | Solana CLI | High — Solana devs |
| Sui keystore JSON (`~/.sui/sui_config/sui.keystore`) | Sui CLI | High — OpenLoop ecosystem alignment |

Mnemonics are read **interactively via stdin only** — never as a CLI argument — to avoid shell-history exposure. Input buffer is zeroed after read.

### Export

Three formats: mnemonic / Keystore v3 / raw hex. Always requires `--confirm`. Always shows a warning. n-payment v0.27 wraps these as `ows.exportMnemonic` / `ows.exportKeystore` / `ows.exportRaw`.

### Backup + Restore

```bash
ows backup --output ~/ows-backup-2026-02-27.tar.gz.enc
ows restore --input ~/ows-backup-2026-02-27.tar.gz.enc
```

Encrypts the entire `~/.ows/` directory (vault + policies + plugins + config) with a **separate backup passphrase** distinct from the vault passphrase. n-payment v0.27 surfaces this as `ows.backupVault({ output, passphraseEnv })`.

Automated backup config in `~/.ows/config.json`:
```json
{
  "backup": {
    "enabled": true,
    "schedule": "daily",
    "destination": "~/.ows/backups/",
    "retention": 30,
    "passphrase_env": "OWS_BACKUP_PASSPHRASE"
  }
}
```

### Recovery

```bash
ows wallet recover --name "recovered" --chain evm --chains eip155:8453,eip155:1
```

Prompts for mnemonic; runs **BIP-44 gap-limit scan** (up to 20 consecutive empty addresses); creates a wallet with all discovered accounts. n-payment v0.27 surfaces as `ows.recover({ name, mnemonic, chains, gapLimit })`.

### Deletion

```bash
ows wallet delete --id 3198bc9c-... --confirm
```

1. Verifies wallet exists
2. Prompts for confirmation (unless `--confirm`)
3. **Securely overwrites the wallet file with random bytes before unlinking** (prevents disk recovery)
4. Removes the wallet ID from any API key's `wallet_ids` array
5. Logs the deletion to the audit log

This is the most security-critical operation; n-payment v0.27 wraps it with explicit `confirm: true` parameter that defaults `false`.

### Key rotation

```bash
ows wallet rotate --from old-wallet --to new-wallet --chain eip155:8453
```

Convenience operation:
1. Create new wallet (or use existing)
2. Query balances on old wallet
3. Construct transfer transactions for all assets
4. Sign + send using old wallet
5. Verify receipt on new wallet

This is the agent-treasury upgrade path. n-payment v0.27 surfaces as `ows.rotate`.

### Wallet discovery

```typescript
const wallets = await ows.discoverWallets({
  chainType: "evm",
  chainId: "eip155:8453",
  name: "agent-*",     // glob pattern
  hasPolicy: true
});
```

For environments where multiple tools may create OWS wallets, discovery prevents duplicates. n-payment v0.27 surfaces as `ows.discover`.

### Lifecycle state diagram

```
        ┌─────────┐
        │ Create  │
        │ Import  │
        │ Recover │
        └────┬────┘
             │
             ▼
        ┌─────────┐  Unlock      ┌─────────┐
        │ Active  │ ──────────▶  │ Locked  │
        └────┬────┘  Lock        └────┬────┘
             │ Sign / Send             │
             │ Attach Policy           │
             ▼                          ▼
        ┌─────────┐              ┌─────────┐
        │ Export  │              │ Rotate  │
        │ Backup  │              └────┬────┘
        └─────────┘                   │
                                       ▼
                                 ┌─────────┐
                                 │ Delete  │
                                 └─────────┘
```

## The Policy Engine (pre-signing gate)

OWS supports a **policy engine** that evaluates any API-key-driven sign request **before** the key is decrypted. Policies are JSON files in `~/.ows/policies/<id>.json`. Capabilities:

- **Chain allowlist** — restrict signing to specific CAIP-2 chains
- **Expiry** — policy expires at a specific timestamp
- **Custom executable** — run an arbitrary executable as a pre-sign hook (e.g., a price-impact check, a velocity rule, an ML fraud detector)
- **Per-method allowlist** — allow only specific signing methods (e.g., signMessage but not signTransaction for read-only sub-agents)

Policies are referenced by API keys. An API key can be scoped to:
- N specific wallets (`wallet_ids: [...]`)
- N specific policies (`policy_ids: [...]`)
- An optional `expires_at`

This is the **agent isolation primitive**. Agent A and Agent B can share a treasury wallet with completely different policies and API keys; if Agent A misbehaves, you revoke its API key without touching the wallet or Agent B.

n-payment v0.27 wraps policy + key management as `ows.createPolicy` + `ows.createApiKey` + `ows.revokeApiKey`. This is what unlocks **multi-agent budget isolation** — currently we only have `n-payment/src/agent/delegation.ts` (~2 KB) which is a thin layer; OWS gives us enterprise-grade policy enforcement for free.

## Vault layout (verbatim from the spec)

```
~/.ows/
  bin/
    ows                    # CLI binary
  wallets/
    <uuid>/
      wallet.json          # Encrypted keystore (AES-256-GCM, scrypt KDF)
      meta.json            # Name, chains, created_at
  policies/
    <id>.json              # Policy definitions
  keys/
    <id>.json              # API key metadata (token hash, scoped wallets/policies)
```

Tokens are shown **once at creation only**. Only **HKDF-SHA256 hashes** are stored. Lost tokens cannot be recovered — only revoked + re-issued.

## Security model summary

| Property | OWS implementation |
|---|---|
| Encryption at rest | AES-256-GCM |
| Key derivation | scrypt N=2¹⁶, r=8, p=1 |
| Key decryption | Only inside signing path |
| Memory wipe | Immediately after signing |
| Caller-side key exposure | Never |
| Optional second-layer encryption | Passphrase |
| Signing token issuance | HKDF-SHA256, hash-stored only |
| Multi-curve support | secp256k1 + Ed25519 from one mnemonic |
| Pre-signing policy | Custom executables + chain allowlists + expiry |
| Audit log | All deletions, key revocations, policy changes |

This is a stricter security model than most agentic-payment SDKs offer today. Most SDKs (including ours pre-v0.27) accept a `privateKey` env var and call viem; OWS gates the same operation through 4 stages of access control.

## What this means for our v0.27 design

| Spec property | n-payment v0.27 wrap |
|---|---|
| 11 chain families × CAIP-2 keyed | `OwsWallet.signFor(caip2: ChainId, action: ...)` resolves family + delegates to OWS |
| Single mnemonic derives all | One config: `ows: { wallet: 'agent-treasury' }` works for every n-payment chain rail |
| 11 lifecycle operations | `n-payment/src/ows/lifecycle.ts` — typed TS API for each |
| Policy + API key | `ows.createPolicy` + `ows.createApiKey` + `ows.revokeApiKey` |
| Local-first, never returns raw keys | Inherited automatically — n-payment never sees keys |
| Audit log | n-payment can read `~/.ows/logs/audit.log` for transparency |
| Backup / restore | `ows.backupVault` + `ows.restoreVault` |

The wrap surface is **mostly thin TS over the existing OWS Node SDK** — the heavy crypto + storage + policy lives in OWS Rust core. v0.27 is a **40-50h binding sprint**, not a rewrite.

## OWS dependencies n-payment v0.27 picks up

| OWS feature | Direct value |
|---|---|
| AES-256-GCM at rest | Replaces our env-var-stored privateKey with disk-encrypted keystore |
| Multi-curve mnemonic | One mnemonic = 11 chains; replaces 11 separate seeds |
| Pre-signing policy engine | Replaces our minimal `policy/index.ts` with battle-tested Rust impl |
| HKDF-SHA256 API tokens | Enterprise-grade agent-token issuance instead of bearer-token-in-env |
| BIP-44 gap-limit scan | Wallet recovery without us writing it |
| Backup/restore | Vault portability without us writing tarball encryption |
| Audit log | Compliance-ready event log for FI buyers |

Each of these would take 3-7 days to write ourselves. Wrapping OWS = ~5 hours per. **The leverage ratio is roughly 10:1.**
