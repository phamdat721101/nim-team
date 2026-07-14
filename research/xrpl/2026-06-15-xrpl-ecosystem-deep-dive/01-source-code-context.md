# 01 — Source Code Context

## n-payment XRPL surface (9 files, ~41K LOC)

| File | LOC | Function |
|---|---|---|
| `src/xrpl/client.ts` | ~5,200 | Main XrplClient orchestrator (imports all sub-modules) |
| `src/xrpl/payments.ts` | ~6,200 | `ensureTrustLine` + `sendRLUSD` + `getRLUSDBalance` + `readAccountState` |
| `src/xrpl/swap.ts` | ~6,500 | `XrplSwapClient` — AMM-based XRP→RLUSD swap with slippage control |
| `src/xrpl/treasury.ts` | ~8,000 | `XrplTreasuryManager` — auto-fund + sweep + liquidity buffer |
| `src/xrpl/vault.ts` | ~5,300 | `XrplVaultClient` — XLS-65 vault (create/deposit/withdraw/getInfo). **Line 14: `sharesMPTId: v.MPTokenIssuanceID`** |
| `src/xrpl/oracle.ts` | ~3,000 | `DiaOracleClient` — RLUSD/XRP price feed |
| `src/xrpl/utils.ts` | ~4,300 | RLUSD issuer registry + amount parsing (6-decimal bigint) |
| `src/xrpl/connection.ts` | ~1,100 | WebSocket connection manager |
| `src/xrpl/wallet.ts` | ~2,000 | Seed-based or OWS-delegated wallet |

## XRPL Adapter (`src/adapters/xrpl.ts`, ~5,936 LOC)

Full x402 paywall adapter. Flow:
```
detect(response) → parseChallenge → ensureTrustLine → readAccountState →
  treasury.ensureLiquid (rescue #1) → swap XRP→RLUSD (rescue #2) →
  sendRLUSD → retry HTTP with x-payment-tx + x-payment-network headers
```

Per-address mutex prevents concurrent double-swap (Gstack Q2 fix).

## Chain configuration (`src/chains.ts`)

```typescript
'xrpl-mainnet': { rpcUrl: 'https://xrplcluster.com', wsUrl: 'wss://xrplcluster.com', protocols: ['xrpl'], tokens: { RLUSD: 'rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De', XRP: 'native' } }
'xrpl-testnet': { rpcUrl: 'https://s.altnet.rippletest.net:51234', wsUrl: 'wss://s.altnet.rippletest.net:51233', protocols: ['xrpl'], tokens: { RLUSD: 'rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV', XRP: 'native' } }
```

## Flare cross-chain (8 files, ~84K LOC)

Ripple's cross-chain partner for XRPL ↔ EVM bridging:
- `bridge.ts` (17K) — FAssets bridge (fXRP minting/redemption)
- `x402.ts` (20K) — Flare x402 adapter with USDC.e settlement
- `gasless.ts` (16K) — Meta-transaction relay
- `direct-minting.ts` (12K) — Direct FAsset mint/redeem
- `state.ts` / `client.ts` / `abis.ts` / `index.ts`

## External repos

| Repo | Stats | XRPL function |
|---|---|---|
| `xrpl-builder` | 23 MCP tools | Full XRPL toolbox for AI agents |
| `xrpl-cli-ng` | 270 commits | Extended CLI fork |
| `payment-skill` | npm package | npx-installable agentic payment |

## Key insight for this session

Our `vault.ts` already returns `MPTokenIssuanceID` (line 14 of `VaultInfo` interface). XLS-65 vault shares ARE XLS-33 MPTs. Combined with the XLS-66d lending amendment nearing activation, we are **5 engineering days** from shipping the world's only agentic SDK with first-class MPT support that composes with protocol-native lending.
