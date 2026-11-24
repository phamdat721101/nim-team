# Node map and funding ledger

## Evidence boundary

Each chain was queried through its public Blockscout V2 `token-transfers?type=ERC-20` endpoint. The scanner followed ten pages per chain, then stopped. A remaining cursor means the result is a recent, bounded ledger rather than a lifetime trace. Base returned malformed/incomplete JSON during the transfer scan and is shown as unresolved. The map must not be interpreted as every historical movement that created every current balance.

## Funding and allocation node map

```mermaid
flowchart LR
  Z[Zero address / token mint] -->|442 events in bounded Arbitrum ledger| A[0x5F7A...a2aD\nBacked deployer/operator]
  Z -->|482 events in bounded Optimism ledger| A
  Z -->|27 ETH, 37 Gnosis, 31 Polygon mint events| A

  A -->|oracle updates and multiplier updates\nzero native value| O[Backed oracle and token proxies]

  A <-->|ETH bounded stablecoin ledger\nUSDC in 371,607.47 / out 986,187.43\nUSDG in 273,949.92| E[Settlement counterparties]
  A <-->|Gnosis bounded USDC ledger\nin 2,348,138.61 / out 2,326,513.31| G[Settlement counterparties]
  A <-->|Polygon bounded USDC ledger\nin 156,310.80 / out 141,974.88| P[Settlement counterparties]
  A <-->|Arbitrum bounded USDC ledger\nin 6,435.10 / out 358.16| R[Settlement counterparties]

  A --> I[Current xStock / Backed inventory\nacross six funded EVM chains]
  I -. no verified dividend edge .-> D[Dividend recipient: unproven]
```

`A` is a single wallet used across networks, not a bridge proof. Cross-chain arrows are not asserted unless a specific bridge transfer is decoded.

## Bounded transfer-ledger summary

| Chain | Events read | More history? | Mint | Inbound non-mint | Outbound | Burn | Stablecoin movement in scanned pages |
| --- | ---: | --- | ---: | ---: | ---: | ---: | --- |
| Ethereum | 500 | Yes | 27 | 223 | 250 | 0 | USDC in 371,607.466853, out 986,187.429689; USDG in 273,949.924900. |
| Arbitrum | 500 | Yes | 442 | 35 | 23 | 0 | USDC in 6,435.102920, out 358.160288. |
| Optimism | 500 | Yes | 482 | 18 | 0 | 0 | No recognized stablecoin event in this bounded page set. |
| Base | n/a | Unknown | n/a | n/a | n/a | n/a | Explorer response was incomplete during scan. |
| Gnosis | 500 | Yes | 37 | 301 | 162 | 0 | USDC in 2,348,138.612701, out 2,326,513.314320. |
| Polygon | 492 | No cursor in captured scan | 31 | 310 | 145 | 6 | USDC in 156,310.800000, out 141,974.876693. |

## Current-portfolio allocation inference

The following interpretation is supported by the event shape, but not by a full provenance proof:

1. **Issuance allocation:** zero-address transfer events are high on Arbitrum and Optimism. They can create or allocate token inventory directly to the wallet.
2. **Settlement/rebalancing:** Ethereum, Gnosis, and Polygon show both incoming and outgoing stablecoins, combined with bidirectional token transfers. These are consistent with inventory settlement and rebalancing.
3. **Operational maintenance:** repeated oracle and multiplier calls support the public Backed deployer label. They do not move economic value in the transaction `value` field, although they can affect instrument reference values.
4. **Present inventory:** the cross-chain holdings report records current token balances. No complete mapping from each mint or transfer to each remaining balance is possible without consuming all historical pages and reconciling every token contract.

## Counterparty nodes worth decoding next

The highest-frequency, non-zero counterparties in the bounded ledger are deliberately shown as raw addresses because their entity identity has not been independently verified.

| Chain | Address | Events | Direction mix |
| --- | --- | ---: | --- |
| Ethereum | `0x4fe93ebc4ce6ae4f81601cc7ce7139023919e003` | 175 | 87 inbound, 88 outbound |
| Ethereum | `0x41dee1855293e4450cd67459047f372d4d818143` | 96 | 48 inbound, 48 outbound |
| Arbitrum | `0x083b7197c834e6765d157360dede0f9b8912af53` | 22 | 11 inbound, 11 outbound |
| Gnosis | `0x0392a2f5ac47388945d8c84212469f545fae52b2` | 74 | 36 inbound, 38 outbound |
| Gnosis | `0x5c41796cbc77c9cb3f8b8f012c626c59cb39e03f` | 70 | 7 inbound, 63 outbound |
| Polygon | `0xdf2140dee6b07ae495382bc1cd446f7b328f63e3` | 43 | 43 inbound |

## How to make the map complete

Use an archive node or paid indexer to ingest all `Transfer` logs for every token contract involving the wallet, bounded by a recorded block range on each chain. Build a double-entry ledger keyed by `(chainId, txHash, logIndex)`, decode mint/burn/bridge/settlement methods, then reconcile closing balance per token. Only add an edge to a named entity after contract or address ownership evidence is archived.
