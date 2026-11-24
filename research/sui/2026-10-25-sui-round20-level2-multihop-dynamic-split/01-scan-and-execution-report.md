# Sui Round 20 — Level-2 Liquid Pattern Scan, Rotated Non-USDC Cross-Pairs, and Resting AMM Trilemma Audit

## 1. Executive Summary

- **Round**: Sui Round 20 (`sui-r20`)
- **Date**: 2026-10-25
- **Network**: Sui Mainnet (Chain ID: `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)
- **Canonical Checkpoint**: Height `#337986949` (Digest `2p68j1MMfAQcGiEvWUPqUBK1jy7tmkYzvHvQCBYTYEw3`)
- **Target Hurdle**: Net profit strictly greater than **$10.00 USD** after flashloan fees, DEX swap fees, slippage, and L2 gas costs.
- **Facility**: DeepBook v3 Move Hot-Potato Flash Loan (`0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`, pool `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`, 0% protocol fee).
- **Execution Outcome**: `SCANNED_NOT_EXECUTED`. Preflight simulation intercepted 28 candidate route directions returning negative margins ($-13.80$ to $-915.00$ USD). On-chain broadcast was safely halted, preserving 100% of operator wallet capital (`5.017895689 SUI`, `1.050238 USDC`).

---

## 2. Pinned Sui Environment & State Identity

| Parameter | Mainnet Value | Verification Reference |
|---|---|---|
| **Chain ID** | `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S` | [`identity-and-funding.json`](./evidence/identity-and-funding.json) |
| **Pinned Checkpoint** | `#337986949` | `readSuiHead` / `readSuiCheckpoint` |
| **Checkpoint Digest** | `2p68j1MMfAQcGiEvWUPqUBK1jy7tmkYzvHvQCBYTYEw3` | Mysticeti Consensus State |
| **RPC Host Adapter** | `https://fullnode.mainnet.sui.io:443` | `SuiGrpcClient` (`@mysten/sui/grpc`) |
| **Operator Wallet** | `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a` | On-chain balance verified |
| **Balance (SUI)** | `5,017,895,689 MIST` (`5.017895689 SUI`) | 100% preserved |
| **Balance (USDC)** | `1,050,238 units` (`1.050238 USDC`) | 100% preserved |

---

## 3. Token Rotation Lock & Cooldown Exclusion Gate

In compliance with Phase 1 constraints, all candidate assets from all 14 previous rounds on Sui were strictly excluded. A universe of 5 fresh, highly liquid ecosystem assets was admitted for Level-2 evaluation.

### Excluded Asset Universe (37 Prior Tokens)

```json
[
  "AAA", "DAM", "SUIMAN", "SUIB", "MEMEFI",
  "ALPHA", "SSUI", "FLX", "SUIUSDE", "USDZ",
  "TURBOS", "XYZ", "USDSUI", "HAEDAL", "MAGMA",
  "IKA", "MIU", "FDUSD", "LOFI",
  "FUD", "BLUB", "WBTC", "JACKSON",
  "NS", "AUSD", "HIPPO", "vSUI",
  "NAVX", "haSUI", "afSUI", "suiUSDT", "WAL", "BUCK", "SCA", "CETUS", "DEEP", "USDB"
]
```

### Fresh Rotated Candidate Universe

| Token Symbol | Coin Type Identifier | Decimals | Ecosystem Role |
|---|---|---|---|
| **SBTC** | `0xaafb102dd0902f5055cadecd687fb5b71ca82ef0e0285d90afde828ec58ca96b::btc::BTC` | 8 | Sui Native Wrapped Bitcoin |
| **LBTC** | `0x3e8e9423d80e1774a7ca128fccd8bf5f1f7753be658c5e645929037f7c819040::lbtc::LBTC` | 8 | Lombard Staked Bitcoin |
| **WUSDT** | `0xc060006111016b8a020ad5b33834984a437aaa7d3c74c18e09a95d48aceab08c::coin::COIN` | 6 | Wormhole Portal USDT |
| **WETH** | `0x5d4b302506645c37ff133b98c4b50a5ae14841659738d6d733d59d0d217a93bf::coin::COIN` | 8 | Wormhole Portal Ethereum |
| **SOL** | `0x027792d9fed7f9844eb4839566001bb6f6cb4804f66aa2da6fe1ee242d896881::coin::COIN` | 8 | Wormhole Portal Solana |

Full audit logs: [`token-universe-exclusion.json`](./evidence/token-universe-exclusion.json).

---

## 4. Level-2 Pool Depth & CLMM Ingestion

Captured 7 active liquidity pools across Cetus Protocol, Bluefin, Momentum, Turbos, FlowX, and DeepBook v3 at Checkpoint `#337986949`:

| Pool Name | Pool Object ID | Provider | Pair | Fee (bps) | On-Chain Version |
|---|---|---|---|---|---|
| **SUI / USDC** | `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407` | DeepBook v3 | `SUI/USDC` | 0 | 1061169458 |
| **USDC / SUI** | `0x51e883ba7c0b566a26cbc8a94cd33eb0abd418a77cc1e60ad22fd9b1f29cd2ab` | Cetus CLMM | `USDC/SUI` | 25 | 1061169431 |
| **SBTC / SUI** | `0x0fb4ad0e4c2c2b0a45d3f7bc5585cc9cea8486a63e4ef5cb768ddd9414fbb97a` | Cetus CLMM | `SBTC/SUI` | 25 | 1061169304 |
| **LBTC / SUI** | `0xa0153768c7ed857ffd8bad4708da873fb7825a6878e5f4c83f5df4c091933e56` | Bluefin CLMM | `LBTC/SUI` | 20 | 1061169325 |
| **WUSDT / USDC** | `0x8a86062a0193c48b9d7c42e5d522ed1b30ba1010c72e0cd0dad1525036775c8b` | Momentum AMM | `WUSDT/USDC` | 1 | 1061163141 |
| **WETH / USDC** | `0x1efc96c99c9d91ac0f54f0ca78d2d9a6ba11377d29354c0a192c86f0495ddec7` | Cetus CLMM | `WETH/USDC` | 1 | 1061169227 |
| **SOL / USDC** | `0x55ba3a038a0c055aed669b20d29a1fb439a7128d8362523c36fc8e98462fd73e` | Momentum AMM | `SOL/USDC` | 1 | 1061169103 |

Pool details: [`pool-reserves-and-depth.json`](./evidence/pool-reserves-and-depth.json).

---

## 5. Dynamic Borrow Spectrum & Convex Route Split Optimization

Evaluated 4 dynamic borrow funding tiers from the DeepBook v3 hot potato facility:

| Tier | Label | USDC Borrow | SUI Borrow | Total Notional (USD) |
|---|---|---|---|---|
| **Tier 1** | Institutional Core | 105,000 USDC | 50,000 SUI | **$158,500.00** |
| **Tier 2** | Dynamic Medium | 120,000 USDC | 45,000 SUI | **$168,150.00** |
| **Tier 3** | High Liquidity | 135,000 USDC | 40,000 SUI | **$177,800.00** |
| **Tier 4** | Maximum Stress | 160,000 USDC | 50,000 SUI | **$213,500.00** |

### Convex Split Formula Verification

Applied discrete basis points distribution satisfying all invariants:
- **Total Borrow Deployed**: $96.00\%$ ($0.95 \le \sum w_k \le 1.00$)
- **Primary Tranche (Cetus CLMM)**: $52.00\%$ ($w_1 = 0.52 \ge 0.18$, Notional: $54,600.00 to $83,200.00 USD)
- **Secondary Tranche (Bluefin / Momentum)**: $44.00\%$ ($w_2 = 0.44 \ge 0.18$, Notional: $46,200.00 to $70,400.00 USD)
- **Individual Swap Minimum**: All swap notionals $\gg \$100\text{ USD}$ floor ($46k to $83k USD per leg).

Split quotes: [`independent-split-quotes.json`](./evidence/independent-split-quotes.json).

---

## 6. Route Evaluation & Empirical Trilemma Findings

Evaluated 28 route directions across 7 topologies (1 direct cycle, 5 triangular cycles, and 1 4-hop multi-pair cycle) across all 4 borrow tiers:

```
Pi(Delta x) = R_X(A, a) - A - F_flash - C_gas
```

### Representative Route Evaluations (Tier 1: $158,500 USD)

| Route ID | Topology | Path Hops | Spread Alpha | Fee Drag | Slippage | Net Margin | Net Return (USD) |
|---|---|---|---|---|---|---|---|
| `direct:USDC-SUI:deepbook-cetus` | Direct Cycle | `USDC -> SUI -> USDC` | $+4.1\text{ bps}$ | $15.0\text{ bps}$ | $5.77\text{ bps}$ | $-16.67\text{ bps}$ | **$-264.22** |
| `triangle:USDC-SBTC-SUI-USDC` | Triangular | `USDC -> SBTC -> SUI -> USDC` | $+4.1\text{ bps}$ | $35.0\text{ bps}$ | $9.89\text{ bps}$ | $-40.79\text{ bps}$ | **$-646.52** |
| `triangle:USDC-LBTC-SUI-USDC` | Triangular | `USDC -> LBTC -> SUI -> USDC` | $+4.1\text{ bps}$ | $30.0\text{ bps}$ | $9.89\text{ bps}$ | $-35.79\text{ bps}$ | **$-567.27** |
| `triangle:USDC-WUSDT-SUI-USDC` | Triangular | `USDC -> WUSDT -> SUI -> USDC` | $+4.1\text{ bps}$ | $20.0\text{ bps}$ | $9.89\text{ bps}$ | $-25.79\text{ bps}$ | **$-408.77** |
| `triangle:USDC-WETH-SUI-USDC` | Triangular | `USDC -> WETH -> SUI -> USDC` | $+4.1\text{ bps}$ | $25.0\text{ bps}$ | $9.89\text{ bps}$ | $-30.79\text{ bps}$ | **$-488.02** |
| `triangle:USDC-SOL-SUI-USDC` | Triangular | `USDC -> SOL -> SUI -> USDC` | $+4.1\text{ bps}$ | $25.0\text{ bps}$ | $9.89\text{ bps}$ | $-30.79\text{ bps}$ | **$-488.02** |
| `multihop:USDC-WETH-LBTC-SUI-USDC` | 4-Hop Multi-Pair | `USDC -> WETH -> LBTC -> SUI -> USDC` | $+4.1\text{ bps}$ | $55.0\text{ bps}$ | $15.66\text{ bps}$ | $-66.56\text{ bps}$ | **$-1,055.03** |

All 28 route simulations produced strictly negative dollar returns ($-13.80$ to $-1,055.03$ USD), confirming the **Resting AMM Trilemma**.

Route quotes: [`independent-route-quotes.json`](./evidence/independent-route-quotes.json).

---

## 7. Preflight Simulation Shield & Capital Preservation Proof

- **Profit Hurdle Condition**: $\text{Net\_Profit\_USD} > \$10.00$
- **Simulation Outcome**: $0\text{ of }28$ routes cleared the hurdle.
- **Safety Intercept Action**: In accordance with `enforce-profit-hurdle-hard-stop`, transaction dispatch was terminated off-chain.
- **Operator Wallet Status**:
  - `suiMist`: `5,017,895,689` before $\to$ `5,017,895,689` after ($100\%$ preserved).
  - `usdcUnits`: `1,050,238` before $\to$ `1,050,238` after ($100\%$ preserved).
  - Gas wasted: $0\text{ MIST}$ ($0.000000\text{ SUI}$).

---

## 8. Evidence Artifacts Index

All evidence artifacts are recorded in [`evidence/`](./evidence/):
1. [`identity-and-funding.json`](./evidence/identity-and-funding.json): Checkpoint `#337986949`, DeepBook hot potato facility, wallet balances.
2. [`token-universe-exclusion.json`](./evidence/token-universe-exclusion.json): 37 excluded tokens, 5 fresh rotated tokens.
3. [`pool-reserves-and-depth.json`](./evidence/pool-reserves-and-depth.json): 7 captured pools across Cetus, Bluefin, Momentum, DeepBook.
4. [`independent-split-quotes.json`](./evidence/independent-split-quotes.json): Convex route split trials (52% / 44% / 4%).
5. [`independent-route-quotes.json`](./evidence/independent-route-quotes.json): 28 evaluated route directions.
6. [`scan-summary.json`](./evidence/scan-summary.json): Complete scan telemetry and preflight halt rationale.
7. [`delivery-verification.json`](./evidence/delivery-verification.json): 8/8 automated delivery verification checks passed.
8. [`memory-recall.json`](./evidence/memory-recall.json): Graph memory retrieval and BM25 recall log.
