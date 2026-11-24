# Arbitrum Tokenized-Stock Wallet Statements

## Scope and inclusion policy

This is a read-only screening report for public Arbitrum addresses. A wallet qualifies only if all conditions hold:

1. It holds an approved tokenized-stock asset with independently verified issuer/backing and redemption evidence.
2. It has at least USD 25,000 active collateral in a supported lending venue.
3. Its current liquidation distance is at least 30%.
4. A complete 30-day evidence trail proves at least USD 5,000 sustained net gain after borrow interest, fees, rewards exclusions, and observable execution costs.
5. The claim is supported by a contract-level evidence bundle or a validated external-proof adapter.

No statement below meets these conditions. `Not qualified` is a result, not missing work.

## Snapshot and sources

| Field | Value |
|---|---|
| Network | Arbitrum One, chain ID 42161 |
| Snapshot block | [`0x1dfbadd3`](https://arbiscan.io/block/0x1dfbadd3) |
| Block hash | `0xfd0c072ef77b18b235e842faed82406c727aa222029706792252548b1ecd201e` |
| Snapshot time | 2026-09-08T13:16:57Z |
| Position index | [Morpho public GraphQL](https://api.morpho.org/graphql), queried with `chainId: 42161` |
| Token-ledger source | Arbitrum RPC `eth_getLogs` for ERC-20 `Transfer`, plus `eth_call` for `totalSupply` and `decimals` |

The statements are reproducible at the snapshot block. Current balances and market conditions may have changed since then.

## Asset reconnaissance

| Asset label returned by Morpho | Contract | Morpho status | Lending-market result | Backing status |
|---|---|---|---|---|
| `tAAPL` / Tokenized Apple | [`0xc98e...fb16`](https://arbiscan.io/token/0xc98ec0Ebe2819f1925558a0588Fe388fd1b8fb16) | Asset discovered; not listed | Zero Morpho collateral markets | Not independently verified in this report |
| `TSLAx` / Tesla xStock | [`0x8aD3...7Cf0`](https://arbiscan.io/token/0x8aD3c73F833d3F9A523aB01476625F269aEB7Cf0) | Asset discovered; not listed | Zero Morpho collateral markets | Not independently verified in this report |

The labels above come from the Morpho asset catalog. They are not proof that either contract is a backed security, redeemable share, or regulated product.

## TSLAx holder reconstruction

The TSLAx `Transfer` history returned 1,083 events. Replaying signed transfer deltas produced the following five largest non-zero balances. Direct `totalSupply()` at the same snapshot returned 48,649.00000000 units with 18 decimals.

| Rank | Wallet | TSLAx balance | Share of supply | Current Morpho position | Qualification |
|---:|---|---:|---:|---|---|
| 1 | [`0x5f7a...a2ad`](https://arbiscan.io/address/0x5f7a4c11bde4f218f0025ef444c369d838ffa2ad) | 48,646.89187305 | 99.9957% | None returned | Not qualified |
| 2 | [`0x3763...7bbe`](https://arbiscan.io/address/0x3763e3ae891fb4517e515ed48d1807330b627bbe) | 1.03846872 | 0.0021% | None returned | Not qualified |
| 3 | [`0xe569...bf87`](https://arbiscan.io/address/0xe56955435033d3a1f51d95333ef81a00954bbf87) | 0.24012183 | 0.0005% | None returned | Not qualified |
| 4 | [`0x6897...0ce3`](https://arbiscan.io/address/0x68977309e029c893de2cfbc43810df681a150ce3) | 0.06390979 | 0.0001% | None returned | Not qualified |
| 5 | [`0x38c4...b61d`](https://arbiscan.io/address/0x38c490e2999505636f8d4889a19678f5310ab61d) | 0.04634993 | 0.0001% | None returned | Not qualified |

The first wallet's concentration is a risk signal, not a performance result. It may be issuer, inventory, treasury, market-maker, or another contract-controlled account. No ownership identity is asserted.

## Wallet statements

### Statement 1 - `0x5f7a...a2ad`

- **Observed holding:** 48,646.89187305 TSLAx, reconstructed from public ERC-20 transfer events.
- **Observed lending position:** Morpho `userByAddress` returned an empty `marketPositions` array at chain ID 42161.
- **Profit evidence:** None. No cost basis, cash-flow ledger, realized PnL, borrow interest, rewards, or hedge evidence was available from this screen.
- **Risk result:** 99.9957% of observed supply sits at this address. Stock backing and account role are unverified.
- **Verdict:** `NOT_QUALIFIED_NO_LENDING_POSITION`.

### Statement 2 - `0x3763...7bbe`

- **Observed holding:** 1.03846872 TSLAx.
- **Observed lending position:** No current Morpho market position returned.
- **Profit evidence:** None.
- **Verdict:** `NOT_QUALIFIED_NO_LENDING_POSITION`.

### Statement 3 - `0xe569...bf87`

- **Observed holding:** 0.24012183 TSLAx.
- **Observed lending position:** No current Morpho market position returned.
- **Profit evidence:** None.
- **Verdict:** `NOT_QUALIFIED_NO_LENDING_POSITION`.

### Statement 4 - `0x6897...0ce3`

- **Observed holding:** 0.06390979 TSLAx.
- **Observed lending position:** No current Morpho market position returned.
- **Profit evidence:** None.
- **Verdict:** `NOT_QUALIFIED_NO_LENDING_POSITION`.

### Statement 5 - `0x38c4...b61d`

- **Observed holding:** 0.04634993 TSLAx.
- **Observed lending position:** No current Morpho market position returned.
- **Profit evidence:** None.
- **Verdict:** `NOT_QUALIFIED_NO_LENDING_POSITION`.

## Attestation policy

No Creditcoin proof is claimed. The proposed Creditcoin/Attestcoin Arbitrum proof interface was not verified during this investigation, so it cannot satisfy the attestation requirement. A future adapter must store the proof payload, verifying contract, chain ID, source transaction, verification result, and expiry before it can apply a `verified` label.

## What would change the result

A positive dossier requires all of the following evidence, tied to a fixed block range:

1. An issuer-verified asset registry entry and price source.
2. A current lending position on Morpho, Silo, or another explicitly supported Arbitrum protocol.
3. Historical protocol events sufficient to reconstruct borrow principal, interest, collateral flows, and realized carry.
4. A liquidation-buffer calculation using the venue's actual risk parameters and oracle.
5. An external attestation only after its contract and verifier are independently validated.

Until then, this report must not be used as a recommendation, a trading instruction, or an execution payload.
