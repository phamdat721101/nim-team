# 01 — Source-Code Context (grounded read)

Read directly from `/Users/phamdat/payment/n-payment/src/` on 2026-07-13.

## The XRPL module (`src/xrpl/`)

10 files: `wallet.ts · oracle.ts · treasury.ts · utils.ts · vault.ts · connection.ts · x402-scheme.ts · client.ts · swap.ts · payments.ts`.

### `xrpl/treasury.ts` — the extension point (already exists)

`XrplTreasuryManager` already implements a treasury-yield state machine:

- **State** (`XrplTreasuryState`): `liquid` (RLUSD held in the main account) / `supplied` (RLUSD-equivalent in the vault, `totalAssets` at last read) / `vaultId` / `address`.
- **Config** (`XrplTreasuryConfig extends XrplTreasuryConfigInput`): `autoYield: boolean`, `minIdleBalance` (default `10` RLUSD → `minIdleUnits`), `vaultId`, `sweepDebounceMs` (default 30 000), `minXrpReserve` (default `5_000_000` drops), `store?: VaultIdStore`.
- **Persistence**: `VaultIdStore` interface + `MemoryVaultIdStore` (ephemeral) — consumers inject Redis/DB/file.
- **Shape note in code**: *"Manager (mirrors AaveTreasuryManager shape)"* — so a proven pattern already exists in the SDK for treasury-yield managers.
- `isEnabled()` returns `config.autoYield === true`; a debounced sweep timer moves idle RLUSD above `minIdleBalance` into the vault.

**Implication**: the machinery for "keep a minimum liquid, sweep the surplus into a yield destination, persist the position id" is **already built**. This PRD generalizes the single hard-wired destination (native XLS-65 vault) into a **pluggable set of yield sources**.

### `xrpl/vault.ts` — the native XLS-65 source

`XrplVaultClient` wraps XLS-65: `createVault()` (`VaultCreate` tx with `Asset`, `AssetsMaximum`, `Scale`, private/non-transferable flags), returns `{ hash, vaultId }`. `VaultInfo` returns `totalAssets`, `totalShares`, and **`sharesMPTId` (the MPTokenIssuanceID)** — vault shares are XLS-33 MPTs. Issuer is injected per-network via `getRlusdIssuer(network)`.

**Implication**: `native-sav` becomes one `YieldSource` implementation wrapping this client — but it's gated on XLS-65 amendment activation (the stalled fixCleanup3_2_0 / XLS-65-66 vote at 20-54% per today's XRPL daily). Doppler + SOIL are the paths that are live *now*.

## The adapter pattern (`src/adapters/`)

17 adapters, all implementing the `PaymentAdapter` interface (from `src/types.ts`): `x402 · xrpl · stellar-x402 · solana-x402 · morph-x402 · celo-fee-abstracted · mpp · stellar-mpp · initia-iusd · aave-gho · rlusd-exact · goat · spacerouter · circle-gateway · wormhole-ntt`.

`initia-iusd.ts` shows the canonical adapter shape: `readonly protocol = 'cosmos-msgsend'`, SOLID doc comments (SRP/DIP/OCP), an **injected orchestration hook** (`IusdBridgeIfNeeded`) so liquidity provisioning is a swappable strategy, and explicit typed errors (`INITIA_IUSD_INSUFFICIENT`) rather than silent failure.

**Implication**: yield sources are a *different concern* from payment adapters (they don't settle a 402 challenge) — so this PRD introduces a **parallel `YieldSource` interface** (not `PaymentAdapter`), but the adapters live in `src/adapters/` following the same SOLID + injected-hook + typed-error conventions (`adapters/xrpl-doppler.ts`, `adapters/xrpl-soil.ts`, `adapters/xrpl-native-sav.ts`).

## The earn side (`src/agent/paid-tool.ts`)

`paidTool()` + `PaidToolDef` produce a transport-agnostic `ToolCallResult` (200/402/404/500) and a `PaymentEnvelope` — the **x402 v2 envelope** with `accepts: [{ scheme: 'exact', network, maxAmountRequired, asset, payTo }]`. This is where an agent **earns**: it exposes a paid tool, buyers pay in RLUSD/XRP on XRPL, and settlement lands in the agent's wallet.

**Implication**: the self-funding loop is `paidTool()` earnings → `XrplTreasuryManager` → `autoYield()` into Doppler/SOIL. Both halves already exist in the SDK; this PRD wires the yield destinations in between.

## What already exists vs what this PRD adds

| Capability | Status |
|---|---|
| XRPL wallet + connection + payments + RLUSD utils | ✅ shipped |
| XLS-65 vault client (`sharesMPTId`) | ✅ shipped (amendment-gated) |
| Treasury manager (liquid/supplied, autoYield, minIdleBalance, VaultIdStore) | ✅ shipped |
| `paidTool()` earn side (x402 v2, RLUSD/XRP) | ✅ shipped |
| Adapter pattern + SOLID + injected hooks + typed errors | ✅ shipped |
| **Pluggable `YieldSource` interface** | 🔨 T1 |
| **Doppler adapter** | 🔨 T1 |
| **SOIL adapter** | 🔨 T2 |
| **`YieldPolicy` multi-source routing engine** | 🔨 T3 |
| **Self-funding loop wiring + example** | 🔨 T4 |
| **Discovery of programmatic deposit path + permissioning** | 🔨 T0 (P0 gate) |

The integration is a **compose-and-extend** job, not a from-scratch build — the treasury state machine, the vault client, the adapter conventions, and the earn side all already ship.
