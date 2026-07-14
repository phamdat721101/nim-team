# 01 — Source-code context

**Date:** 2026-06-12 22:32 +07  ·  **Re-scanned:** `n-payment/src/ows/` (4 files) + `n-payment/src/open-wallet-standard.d.ts` + `n-payment/src/agent/` (12 files) + `n-payment/src/chains.ts` + `~/.kiro/skills/ows/SKILL.md`  ·  **n-payment npm published:** v0.25.0 (2 days ago, Celo fee abstraction)  ·  **OWS skill version:** v1.3.2 (Apr 20 2026)

## The headline finding (the "1 of 11 chains, 3 of 11 ops" gap)

Re-scanning `n-payment/src/ows/wallet.ts` line by line:

```typescript
// What the current OWSWallet does:
class OWSWallet {
  // EVM-ONLY methods:
  getAddress(chainId: number): string                     // takes EVM chainId number
  getAddressAsync(chainId: number): Promise<string>       // EVM only
  getBalance(token: string, chainId: number): Promise<bigint>  // ERC-20 only
  signTransaction(tx, chainId: number): OWSSignResult    // EVM-only tx shape
  transferERC20(to, token, amount, chainId): OWSSignResult  // ERC-20 only
  signMessage(message: string): Promise<string>           // EVM (or generic, but caller decides)
  signTypedData(params): Promise<Hex>                     // EIP-712 EVM only
}
```

The CLI driver wraps OWS with: `await ows.signAndSend(walletName, "eip155:${chainId}", serialized, ...)`.

**Translation:** The entire integration assumes **`eip155:*` namespace.** Of OWS's 11 chain families (EVM, Solana, Bitcoin, Cosmos, Tron, TON, Sui, XRPL, Spark, Filecoin, NEAR), we wire one. Of OWS's 11 lifecycle operations (create, import, export, backup, restore, recover, rotate, delete, lock, unlock, discover) plus policy + key management, we wire zero — `OWSWallet` is sign-only.

## Full source-code inventory of OWS-touching code

| File | Bytes | Purpose | OWS coverage |
|---|---|---|---|
| `n-payment/src/ows/wallet.ts` | 5 404 | Main `OWSWallet` class | EVM-only sign-three-ops |
| `n-payment/src/ows/cli-driver.ts` | 4 576 | Wraps `@open-wallet-standard/core` Node SDK | `eip155:*` only |
| `n-payment/src/ows/index.ts` | 257 | Re-exports | n/a |
| `n-payment/src/ows/types.ts` | 214 | `OWSConfig` + `OWSSignResult` types | EVM-flavored |
| `n-payment/src/open-wallet-standard.d.ts` | 576 | Module shim for `@open-wallet-standard/core` | declares `getWallet`, `signAndSend`, `signMessage` only |
| `n-payment/src/transactor.ts` | 2 639 | viem transactor (legacy fallback) | privateKey-driven |
| `n-payment/src/client.ts` | 28 381 | Top-level `PaymentClient` | composes OwsWallet via `ows: { ... }` config |
| `n-payment/src/chains.ts` | 14 537 | 27 chain configs each with `caip2` field | **CAIP-2 already on every chain — we have the data** |

**Key: every chain config in `chains.ts` already has a `caip2` field.** We have all the metadata needed to map n-payment chain configs to OWS chain families. We just don't wire it.

## CAIP-2 mapping table — what we have vs what OWS expects

Walking through n-payment's 27 chains (`chains.ts`) and matching to OWS's 11 chain families (per [`02-ows-deep-dive.md`](./02-ows-deep-dive.md)):

| n-payment chain key | n-payment CAIP-2 | OWS chain family | OWS support? | n-payment OWS-wired? |
|---|---|---|---|---|
| `ethereum-mainnet` | `eip155:1` | evm | ✓ | ✓ |
| `base-mainnet` | `eip155:8453` | evm | ✓ | ✓ |
| `base-sepolia` | `eip155:84532` | evm | ✓ | ✓ |
| `arbitrum-mainnet` | `eip155:42161` | evm | ✓ | ✓ |
| `arbitrum-sepolia` | `eip155:421614` | evm | ✓ | ✓ |
| `optimism-mainnet` | `eip155:10` | evm | ✓ | ✓ |
| `polygon-mainnet` | `eip155:137` | evm | ✓ | ✓ |
| `bsc-mainnet` | `eip155:56` | evm | ✓ | ✓ |
| `avalanche-mainnet` | `eip155:43114` | evm | ✓ | ✓ |
| `morph-mainnet` | `eip155:2818` | evm | ✓ | ✓ |
| `morph-holesky` | `eip155:2810` | evm | ✓ | ✓ |
| `celo-mainnet` | `eip155:42220` | evm | ✓ | ✓ |
| `celo-sepolia` | `eip155:11142220` | evm | ✓ | ✓ |
| `flare-mainnet` | `eip155:14` | evm | ✓ | ✓ |
| `flare-coston2` | `eip155:114` | evm | ✓ | ✓ |
| `creditcoin-mainnet` | `eip155:102030` | evm | ✓ | ✓ |
| `hoodi` | `eip155:560048` | evm | ✓ | ✓ |
| `unichain` | `eip155:130` | evm | ✓ | ✓ |
| `ink` | `eip155:57073` | evm | ✓ | ✓ |
| `goat-network` | `eip155:2345` | evm | ✓ | ✓ |
| **`xrpl-mainnet`** | `xrpl:mainnet` | **xrpl** | ✓ | **✗ (not wired)** |
| **`xrpl-testnet`** | `xrpl:testnet` | **xrpl** | ✓ | **✗** |
| **`solana-mainnet`** | `solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp` | **solana** | ✓ | **✗** |
| **`stellar-mainnet`** | (custom — not in OWS) | — (Stellar native; no OWS family yet) | ✗ | — |
| **`stellar-testnet`** | (custom) | — | ✗ | — |
| **`initia-mainnet`** | `cosmos:interwoven-1` | **cosmos** | ✓ | **✗** |
| **`initia-testnet`** | `cosmos:initiation-2` | **cosmos** | ✓ | **✗** |

**Plus 4 chains OWS supports that n-payment doesn't yet:**
- **Tron** (`tron:mainnet`) — `m/44'/195'/0'/0/0`, secp256k1
- **TON** (`ton:mainnet`) — `m/44'/607'/0'`, ed25519
- **Spark** (`spark:mainnet`) — `m/84'/0'/0'/0/0`, secp256k1, Bitcoin L2
- **NEAR** (`near:mainnet`) — `m/44'/397'/0'`, ed25519
- **Filecoin** (`fil:mainnet`) — `m/44'/461'/0'/0/0`, secp256k1
- **Sui** (`sui:mainnet`) — Move objects supported in OpenLoop separate codebase, but **not yet a chain in n-payment**
- **Bitcoin** native (`bip122:000000000019d6689c085ae165831e93`) — **not in n-payment** beyond GOAT Network's BTC L2

## Lifecycle coverage gap

OWS exposes these 11 lifecycle operations + policy + key management. Our integration:

| OWS operation | OWS CLI command | n-payment v0.25 coverage |
|---|---|---|
| Create new wallet | `ows wallet create` | ✗ |
| Import mnemonic | `ows wallet import --format mnemonic` | ✗ |
| Import private key | `ows wallet import --format raw` | ✗ |
| Import keystore v3 | `ows wallet import --format keystore` | ✗ |
| Import WIF (Bitcoin) | `ows wallet import --format wif` | ✗ |
| Import Solana keypair JSON | `ows wallet import --format solana-keypair` | ✗ |
| Import Sui keystore | `ows wallet import --format sui-keystore` | ✗ |
| Export mnemonic | `ows wallet export --format mnemonic` | ✗ |
| Export keystore v3 | `ows wallet export --format keystore` | ✗ |
| Export raw private key | `ows wallet export --format raw` | ✗ |
| Backup vault | `ows backup` | ✗ |
| Restore vault | `ows restore` | ✗ |
| Recover from mnemonic (BIP-44 gap-limit scan) | `ows wallet recover` | ✗ |
| Delete wallet | `ows wallet delete` | ✗ |
| Rotate (transfer + new wallet) | `ows wallet rotate` | ✗ |
| Discover wallets matching criteria | `ows wallet list --filter ...` | ✗ |
| Sign message | `ows sign message` | **✓ (EVM-only via wallet.ts signMessage)** |
| Sign transaction | `ows sign tx` | **✓ (EVM-only via wallet.ts signTransaction)** |
| Sign and send | `ows sign send-tx` | **✓ (EVM-only via cli-driver.ts signAndSend)** |
| Sign EIP-712 typed data | `ows sign message --typed-data` | partial (privateKey path only — driver path not wired) |
| Create policy | `ows policy create` | ✗ |
| List policy | `ows policy list` | ✗ |
| Delete policy | `ows policy delete` | ✗ |
| Create API key | `ows key create` | ✗ |
| List API keys | `ows key list` | ✗ |
| Revoke API key | `ows key revoke` | ✗ |
| Generate mnemonic | `ows mnemonic generate` | ✗ |
| Derive address | `ows mnemonic derive` | ✗ |

**Coverage rate: 3 of ~28 OWS operations wired = 11%.** The other 89% are useful for any agentic-payment SDK consumer doing wallet provisioning + recovery + rotation + multi-agent isolation.

## Inventory of what already exists (the leverage)

| Asset | What it gives us |
|---|---|
| `n-payment/src/agent/mcp-server.ts` | Paid MCP server with x402 (-32402 JSON-RPC); composes with any OWS chain |
| `n-payment/src/xrpl/` (9 files) | XRPL native primitives (RLUSD + AMM v1 + vault); plug into OWS xrpl family |
| `n-payment/src/initia/` (5 files) | Cosmos-SDK / Initia primitives; plug into OWS cosmos family |
| `n-payment/src/stellar/` (10 files) | Stellar primitives — **NOT in OWS spec yet**; we keep using horizon SDK; OWS adds Stellar = Tier-2 contribution we could file upstream |
| `n-payment/src/celo/` (4 files) | Celo fee abstraction — works under OWS evm family |
| `n-payment/src/morph/` (4 files) | Morph eip3009 — works under OWS evm family |
| `n-payment/src/flare/` (8 files) | Flare FAssets + FTSO — works under OWS evm family |
| `n-payment/src/chains.ts` | 27 chains × CAIP-2 already populated — **the resolver substrate is already there** |
| `payment-skill` (npm) | Distribution channel for SKILL.md + skill scripts |

## What v0.27 needs to add (the scope)

| New file | Purpose | LOC estimate |
|---|---|---|
| `src/ows/caip2-resolver.ts` | Maps any CAIP-2 namespace to OWS chain family + derivation path | ~120 |
| `src/ows/wallet.ts` (replace) | CAIP-2-native multichain wallet (replaces current EVM-only wallet.ts) | ~480 |
| `src/ows/cli-driver.ts` (extend) | Add signAndSend paths for non-EVM families | ~280 (+150 LOC) |
| `src/ows/lifecycle.ts` (new) | 11 lifecycle ops + policy + key management as TS API | ~400 |
| `src/ows/policy.ts` (new) | Policy CRUD + agent-API-key issuance | ~200 |
| `src/open-wallet-standard.d.ts` (extend) | Type declarations for additional OWS exports | ~80 |
| `examples/ows/*` | 11 reference demos | ~600 total |
| `tests/ows/*.smoke.test.ts` | 11 chain smoke tests | ~400 |

**Total ~2 480 LOC added/changed + ~1 000 LOC tests + examples = ~3 480 LOC.** Sprint estimate ~52h over 7 days (per [`00-tldr.md`](./00-tldr.md)).

## Operational facts (for grant + DM use)

| Fact | Value | Source |
|---|---|---|
| n-payment current npm version | v0.25.0 (2 days ago) | npm |
| n-payment all-time versions shipped | 37 | npm |
| n-payment weekly downloads | ~765 (pre-v0.25) | npm Q2 2026 |
| OWS upstream version | v1.3.2 (Apr 20 2026) | github.com/open-wallet-standard/core |
| OWS GitHub stars / forks | 344 / 90 | github |
| OWS hackathon attendance | 600+ in 4 cities (Apr 3 2026) | x.com/OpenWallet |
| OWS contributors | MoonPay + PayPal + Ethereum Foundation + 15 others | cryptobriefing.com Mar 23 2026 |
| 11 OWS chain families supported (latest spec) | EVM, Solana, Bitcoin, Cosmos, Tron, TON, Sui, XRPL, Spark, Filecoin, NEAR | docs.openwallet.sh/07-supported-chains |
| 11 EVM chains explicitly named in OWS | Ethereum, Polygon, Arbitrum, Optimism, Base, Plasma, BSC, Avalanche, Etherlink, Tempo, Hyperliquid | docs (with Plasma/Etherlink/Tempo/Hyperliquid added vs our local skill) |
| n-payment OWS coverage today | 1 of 11 chain families × 3 of 11 lifecycle ops | **this session** |
| n-payment v0.27 target coverage | 11 of 11 chain families × 11 of 11 lifecycle ops | **this session — goal locked** |
