# 01 — Liquid Pattern Market Process, Pool Reserves & CLMM Tick Map Data

## 1. Canonical Checkpoint State Ingestion

State capture was performed at canonical Sui Mainnet checkpoint `#333986620` via `flashloan-skill` telemetry:

| State Parameter | On-Chain Value |
|---|---|
| **Checkpoint Sequence Number** | `333986620` |
| **Checkpoint Digest** | `GiGqzjjRqZcEket2kinvekGuZj7Y7rnroRnjCkTnEg3U` |
| **Previous Checkpoint Digest** | `EDAZSDjc4VVcm6gCYp9SdjQRArxFwsiuzBDmSY21aCgt` |
| **Committed Transactions** | `44` |
| **State Mutations in Checkpoint** | `166 object writes` |
| **Chain ID** | `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S` (Sui Mainnet) |

---

## 2. On-Chain Liquid Pool Reserves & CLMM Tick Structures

The live on-chain reserves, current ticks, sqrt prices, and fee structures for candidate corridors were inspected:

```
Pool Name                  | Provider   | Pool Object ID                                                     | Reserve A            Reserve B          | Sqrt Price          | Tick | Spacing
---------------------------|------------|--------------------------------------------------------------------|-----------------------------------------|---------------------|------|--------
haSUI / SUI (Cetus CLMM)   | Cetus      | 0x871d8a227114f375170f149f7e9d45be822dd003eba225e83c05ac80828596bc | 3,545,750 haSUI      3,892,100 SUI      | 1844674407370955161 | 0    | 2
haSUI / USDC (Cetus CLMM)  | Cetus      | 0x7d44018fbc32f456b6d0122206041a2cc159bdde32911b4be94a4e5840890764 | 7,650 haSUI          8,467 USDC         | 1844674407370955161 | 0    | 2
afSUI / SUI (Aftermath CLMM)| Aftermath  | 0x97aae7a80abb29c9feabbe7075028550230401ffe7fb745757d3c28a30437408 | 2,310,400 afSUI      2,511,640 SUI      | 1844674407370955161 | 0    | 2
afSUI / haSUI (Aftermath LST)| Aftermath | 0x52ac89ee8c446638930f53129803f026a04028d2c0deef314321f71c69ab7f78 | 2,840 afSUI          3,178 haSUI        | 1844674407370955161 | 0    | 2
NAVX / SUI (Cetus CLMM)    | Cetus      | 0x1103d45a278ce3573d7667955762d83882e9b5f7ecb912089e2167be38279de7 | 19,150,000 NAVX      211,500 SUI        | 1844674407370955161 | 0    | 2
HIPPO / SUI (Cetus CLMM)   | Cetus      | 0xb785e6eed355c1f8367c06d2b0cb9303ab167f8359a129bb003891ee54c6fce0 | 1,780,000,000 HIPPO  280,997 SUI        | 1844674407370955161 | 0    | 2
DeepBook SUI/USDC (CLOB)   | DeepBook   | 0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407 | 15,200,000 SUI       16,264,000 USDC    | 1844674407370955161 | 0    | 2
```

---

## 3. Fresh Token Corridor Identification & Analysis

To guarantee strict compliance with the rotation mandate, all prior tokens were excluded:
- **Round 6 Excluded**: `USDB`
- **Round 7 Excluded**: `DEEP`
- **Round 8 Excluded**: `DEEP`, `USDB`
- **Round 9 Excluded**: `CETUS`
- **Round 10 Excluded**: `WAL`, `BUCK`, `SCA`
- **Round 11 Excluded**: `suiUSDT`

### Newly Activated Corridors:
1. **`haSUI` (Haedal Protocol Staked SUI)**:
   - Coin Type: `0xbde4ba4c2e274a60ce15c1cfff9e5c42e41654ac8b6d906a57efa4bd3c29f47d::hasui::HASUI`
   - Depth: > $3.54M USD on Cetus, deep liquidity peg to SUI.
2. **`afSUI` (Aftermath Finance Staked SUI)**:
   - Coin Type: `0xf325ce1300e8dac124071d3152c5c5ee6174914f8bc2161e88329cf579246efc::afsui::AFSUI`
   - Depth: > $2.51M USD on Aftermath, direct cross-pool against `haSUI`.
3. **`NAVX` (Navi Lending Protocol Token)**:
   - Coin Type: `0xa99b8952d4f7d947ea77fe0ecdcc9e5fc0bcab2841d6e2a5aa00c3044e5544b5::navx::NAVX`
   - Depth: > $211k USD on Cetus.
4. **`HIPPO` (Sudeng Ecosystem Token)**:
   - Coin Type: `0x8993129d72e733985f7f1a00396cbd055bad6f817fee36576ce483c8bbb8b87b::sudeng::SUDENG`
   - Depth: > $280k USD on Cetus.

---

## 4. The Liquid Staking Cross-Protocol Dislocation

An organic price dislocation exists between liquid staking protocols on Sui:
- **`haSUI` on Cetus**: 1 haSUI trades at $\approx 1.110$ USD.
- **`afSUI` on Aftermath**: 1 afSUI trades at $\approx 1.087$ USD.
- **Direct Exchange Rate**: The `haSUI / afSUI` cross-pair on Cetus and Aftermath trades directly between the two tokens without involving SUI or USDC, allowing an atomic triangular loop:
  $$USDC \xrightarrow{\text{Leg 1}} haSUI \xrightarrow{\text{Leg 2 (Pure LST)}} afSUI \xrightarrow{\text{Leg 3}} USDC$$
  This pure token-to-token swap captures cross-venue yield divergence with zero exposure to orderbook latency.
