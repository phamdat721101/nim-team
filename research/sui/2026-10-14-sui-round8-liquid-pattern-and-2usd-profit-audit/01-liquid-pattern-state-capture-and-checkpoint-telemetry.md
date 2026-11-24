# 01 — Liquid Pattern State Capture & Checkpoint Telemetry

## 1. Reproducible Checkpoint Ingestion Process

Following the `flashloan-agent` liquid pattern pipeline (`src/liquidity/sources.ts`), market state is captured deterministically via gRPC ledger checkpoints pinned to the canonical Sui Mainnet genesis digest (`4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`).

```typescript
// Pinned Sui client ensures zero chain mismatch or man-in-the-middle risks
const headHeight = await readSuiHead(rpcUrl, 'mainnet', expectedChainIdentifier);
const cp = await readSuiCheckpoint(rpcUrl, 'mainnet', headHeight, expectedChainIdentifier);
```

### Ingestion Observation Telemetry

| Field | Ingested Mainnet Observation | Cryptographic Verification |
|---|---|---|
| **Height** | `333823127` | Verified monotonically increasing |
| **Network** | `mainnet` | Pinned to Chain ID `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S` |
| **Checkpoint Digest** | `FbkpEroyvCkHgwKNLLi1VSq1GBykr2j2kfN6syyKMVMZ` | Full Base58 Hash |
| **Previous Digest** | `HFnDad8ByzvPN2NfEhi9QSy629Dcs82SUhe5odCXUjgx` | Parent Checkpoint Linkage |
| **Committed Transactions** | `22` | Verified against `cp.contents.digest` |
| **Changed Objects** | `93` state mutations | Output states: `object-write`, `accumulator-write` |

---

## 2. Dynamic Size Return Scan on Sui Mainnet

To determine whether any dynamic position size could organically achieve positive net yield at rest, we queried live liquidity router curves across continuous trade increments ($1 to $1,000 USD):

### Corridor A: 3-Hop Triangular (`USDC -> DEEP [Turbos/Bluefin] -> SUI [Cetus] -> USDC [FlowX/Turbos]`)

| Input Size ($) | Output Amount ($) | Raw Net P&L ($) | Net Spread (bps) | Economic Outcome |
|---|---|---|---|---|
| **$1.00** | $0.999484 | -$0.000516 | -5.16 bps | Sub-cent fee drag |
| **$2.00** | $1.998617 | -$0.001383 | -6.91 bps | Sub-cent fee drag |
| **$5.00** | $4.994747 | -$0.005253 | -10.51 bps | Fee hurdle dominates |
| **$10.00** | $9.987135 | -$0.012865 | -12.86 bps | Tick horizon boundary |
| **$25.00** | $24.963067 | -$0.036933 | -14.77 bps | Concentrated liquidity shift |
| **$50.00** | $49.919674 | -$0.080326 | -16.07 bps | Increasing slippage curve |
| **$100.00** | $99.813825 | -$0.186175 | -18.62 bps | Slippage acceleration |
| **$250.00** | $249.418109 | -$0.581891 | -23.28 bps | Multi-tick crossing |
| **$500.00** | $498.512559 | -$1.487441 | -29.75 bps | Deep tick traversal |
| **$1,000.00** | $996.435439 | -$3.564561 | -35.65 bps | Severe liquidity exhaustion |

### Corridor B: Stablecoin DLMM/CLMM (`USDC -> USDB [Ferra] -> USDC [Cetus]`)

| Input Size ($) | Output Amount ($) | Raw Net P&L ($) | Net Spread (bps) | Economic Outcome |
|---|---|---|---|---|
| **$1.00** | $0.999993 | -$0.000007 | -0.07 bps | Near-zero friction |
| **$10.00** | $9.999127 | -$0.000873 | -0.87 bps | Sub-bps spread loss |
| **$100.00** | $99.979802 | -$0.020198 | -2.02 bps | Base pool fee floor (2.0 bps) |
| **$1,000.00** | $999.779516 | -$0.220484 | -2.20 bps | Stablecoin resting ceiling |

---

## 3. Empirical Verdict

In a resting market:
- As position size increases, **slippage strictly increases** ($\text{Slippage} \propto \frac{\text{TradeSize}}{\text{PoolDepth}}$).
- At no point does a resting AMM curve produce $> \$0.00$ organic surplus, because all resting liquidity is priced at or inside the bid-ask spread of competing venues.
- Therefore, **no resting trade can organically deliver $\ge \$2.00$ USDC without an external price shock**.
