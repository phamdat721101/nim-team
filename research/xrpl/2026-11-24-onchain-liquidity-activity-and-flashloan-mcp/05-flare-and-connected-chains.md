# 05 — Flare and connected chains: where XRP actually does DeFi

**Window:** Flare C-chain blocks 75,247,093–75,250,393 (3,586 s, 1.087 s/block), captured 2026-11-24 about 02:40 UTC. The XRPL EVM sidechain was sampled over 31 blocks near head 8,747,324. **Source:** public RPC (`flare-api.flare.network`, `rpc.xrplevm.org`). Contract addresses were resolved through the Flare ContractRegistry `0xaD67…6019`, not hardcoded. Capture script: [`.nim/flare-xrpevm-20261124-capture.py`](../../../.nim/flare-xrpevm-20261124-capture.py), 63 s.

## Flare: FXRP / FAssets

| Metric | Value |
|---|---|
| FXRP total supply | **144,790,376.49 FXRP** (about $136.6M at FTSO 0.9433). It was 145.2M at the [Sep 30 one-year mark](../../flare/2026-09-30-daily/README.md), so −0.3%. |
| Compared with XRPL's largest AMM (XRP side) | **About 73×**: 144.8M FXRP against 1.99M XRP in XRP/RLUSD ([02](02-liquidity-and-products.md)) |
| FXRP transfers in the hour | 984 transfers in 738 txs, from **55 senders to 65 receivers** |
| FXRP moved (excluding mint/burn) | 2.92M. Two addresses received about 1.37M each, a vault or LP round-trip pattern. |
| Minted / burned in the hour | 152 / 1,786 FXRP, net redemption of about 1.6k FXRP/h |
| FTSO v2 XRP/USD | **0.943271**, timestamp current to the block. FLR/USD 0.00528707. |
| FdcHub events | 166 in the hour |

### AssetManagerFXRP events in the hour (decoded)

| Event | Count | What it tells us |
|---|---|---|
| CurrentUnderlyingBlockUpdated | 35 | XRPL block height relayed through FDC proofs |
| DustChanged | 12 | |
| AgentPing / AgentPingResponse | 6 / 6 | Agent liveness checks |
| RedemptionPerformed / RedemptionTicketUpdated / RedemptionPoolFeeMinted / SystemRedemptionFeePaid | 4 each | Redemptions back to XRPL are completing |
| UnderlyingBalanceChanged | 4 | |
| **RedemptionWithTagRequested** | 3 | Redemptions that carry an XRPL **destination tag**, i.e. sent back to exchange accounts |
| RedemptionRequested | 1 | |
| **DirectMintingExecutedToSmartAccount** | 2 | **An XRPL payment with a memo minted FXRP straight into a Flare smart account**, with no EVM wallet on the user side |
| DirectMintingExecuted | 1 | |

**How to read it:**
- FXRP is the largest XRP DeFi venue by far, but **the active user base is small**: about 60 addresses an hour.
- Flows are dominated by vault and LP movements, with slow net redemption.
- The two newest primitives are live in production but low volume: direct minting to a **Smart Account** and **tagged redemption**. Both are XRPL-wallet-native onboarding paths, which makes them application territory rather than trading.

## XRPL's own price oracle compared with FTSO

| Source | XRP/USD | Last update |
|---|---|---|
| Flare FTSO v2 | 0.943271 | Current block (about 1 s) |
| XRPL Oracle object `rP24Lp7b…yra7` #42 (provider `diadata`) | 0.94328 | **About 4 h old** (14,281 s) |
| XRPL AMM XRP/RLUSD implied | 0.9465 | Every swap |
| XRPL OracleSet transactions | 6 in 125 sampled ledgers | — |

XRPL has a native oracle primitive (XLS-47), but its main object is refreshed every few hours. A lending market (XLS-66, coming) or a permissioned DEX needs fresher prices. Flare already has decentralized prices refreshed every block. **Relaying FTSO prices into XRPL oracles** is a public good that connects the two chains (see [06](06-ecosystem-use-case-map.md)).

## XRPL EVM sidechain (chain id 1440000)

| Metric | Value |
|---|---|
| Block time | 5.76 s |
| Txs per block (31 sampled blocks over about 1 h) | **0.06 mean**, max 1 |

The EVM sidechain is close to dormant. Projects that want XRP in an EVM today are building on Flare instead. **Monitor it, don't build on it**, until activity changes.

## What n-payment already covers (repo `n-payment@03021c0`)

| Capability | Status |
|---|---|
| FXRP bridge, direct-minting **recipient-only** memo encoder | Present (`src/flare/direct-minting.ts:12-13`, `:181-188`) |
| Direct minting **to a Smart Account** | **Missing** (no `ToSmartAccount` path) |
| FDC attestation request/proof | **Missing** |
| FTSO price read | **Missing** |
| XRPL oracle read (DIA object above) | Present (`src/xrpl/oracle.ts`). It reads the 4-hour-old object, and **`oracle.ts` never checks `LastUpdateTime`**, so a stale price is returned as current. |
| XRPL Batch / MPT issuance / Credentials | Missing. Only MPT balance reads exist (`src/xrpl/vault.ts:273`). |

## Limitations

- One hour of Flare logs. FXRP counterparties are labeled only where the address is in our registry (AssetManager, Morpho Blue, Upshift).
- FdcHub event count is raw; I did not split it by attestation type.
- The FLR/USD value is reported as returned and not cross-checked against a second source.
