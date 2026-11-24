# Chain coverage and current positions

## Method and scope

At the snapshot time, the same address was queried through each public Blockscout V2 address and token endpoint. A positive native balance establishes that the address exists and is funded on that network; it does not prove an active investment position. Token pages are explorer-indexed and can include unsolicited spam tokens and NFTs.

| Network | Native balance | Indexed token position types | Coverage result |
| --- | ---: | --- | --- |
| [Ethereum](https://eth.blockscout.com/address/0x5F7A4c11bde4f218f0025Ef444c369d838ffa2aD) | 0.24249304 ETH | ERC-20 | Active; explorer returned more than 1,000 token entries during pagination. |
| [Arbitrum](https://arbitrum.blockscout.com/address/0x5F7A4c11bde4f218f0025Ef444c369d838ffa2aD) | 0.08079332 ETH | ERC-20 | Active; more than 1,000 indexed token entries during pagination. |
| [Optimism](https://optimism.blockscout.com/address/0x5F7A4c11bde4f218f0025Ef444c369d838ffa2aD) | 0.01394776 ETH | ERC-20 | Active; more than 1,000 indexed token entries during pagination. |
| [Base](https://base.blockscout.com/address/0x5F7A4c11bde4f218f0025Ef444c369d838ffa2aD) | 0.10312610 ETH | ERC-20, ERC-721, ERC-1155 | Active; 370 token/NFT entries returned in the captured pages. |
| [Gnosis](https://gnosis.blockscout.com/address/0x5F7A4c11bde4f218f0025Ef444c369d838ffa2aD) | 99.01540665 xDAI | ERC-20, ERC-721, ERC-1155 | Active; 148 entries returned in the captured pages. |
| [Polygon](https://polygon.blockscout.com/address/0x5F7A4c11bde4f218f0025Ef444c369d838ffa2aD) | 588.96409367 POL | ERC-20, ERC-1155 | Active; 436 entries returned in the captured pages. |
| Celo, Scroll, zkSync | 0 | n/a | Address endpoint responded; no native funding observed. |
| Linea, Avalanche | n/a | n/a | The tested public Blockscout endpoint returned 404; neither presence nor absence is concluded. |

The 1,000-entry figures are lower bounds, not totals: the explorer paginated further and a bounded data collection was deliberately stopped rather than manufacture completeness. The canonical live token views are linked above.

## Confirmed financial-token inventory examples

These are the prominent recognized tokenized-security balances returned by the explorer. Token quantities are not USD values, are not summed across chains, and have not been checked against issuer reserves or market price.

| Network | Recognized holdings observed |
| --- | --- |
| Ethereum | `TBLLX` 4,825,261.039195; `CRCLX` 424,731.172119; `RIOTX` 734,423.298858; `SPCXX` 309,219.823532; `NVDAX` 99,640.390817; `AAPLX` 72,893.360037; plus Backed `BIB01` 45,265.636789, `BIBTA` 219,899.416336, `BNVDA` 9,995.008994, `BCOIN` 7,533.709807, and other xStock series. |
| Arbitrum | `CRCLX` 350,601.114594; `HOODX` 241,488; `MRVLX` 124,629.143340; `COINX` 119,999.458711; `NVDAX` 107,951.387692; `AAPLX` 72,040.624690; `QQQX` 32,859.102401; `SPYX` 29,049.943264. |
| Optimism | `AMBRx` 3,797,468.354430; `BTBTX` 3,361,344.537815; `FUFUx` 2,985,074.626866; `SUIGx` 2,385,888.314868; `ENHAX` 2,376,237.623762; `USDC` 150,010; and `MRNAX` 87,027.783620. |
| Base | `BCOIN` 13,257.693770; `BCSPX` 10,000; `BIB01` 10,000; `BNVDA` 7,007.869526; `BTSLA` 3,000; `BMSTR` 3,000; `USDC` 10,639.114966. |
| Gnosis | `BIBTA` 194,010.067051; `BGME` 25,931.186888; `BCSPX` 15,174.500249; `BIB01` 14,892.505676; `BCOIN` 11,496.209; `BERNA` 5,000; `BNVDA` 4,414.884631. |
| Polygon | `BGME` 25,780.410654; `BNVDA` 5,336.289711; `BIB01` 4,433.274991; `BGOOGL` 3,138.674855; `BMSTR` 2,937; `BCOIN` 2,831.564456; `USDC` 2,418.854595. |

## Position classification

| Position type | Evidence | Interpretation |
| --- | --- | --- |
| Tokenized security / issuer inventory | xStock and Backed ERC-20 balances across all six funded networks | Confirmed token balances. Do not infer economic ownership or backing from balances alone. |
| Native gas inventory | Balances above | Wallet funding for operations, not investment exposure. |
| NFTs and ERC-1155 | Base, Gnosis, Polygon token endpoint classifications | Present in the indexed asset list. Not valued or classified as protocol positions because token metadata alone is insufficient. |
| Lending debt/collateral | No protocol-specific debt data reconstructed in this audit | Unknown. A balance endpoint cannot rule in or rule out collateral locked in an unindexed protocol. |
| LP, staking, bridge, CEX positions | No verified address-level position source captured | Unknown, not zero. |

## Role evidence

The [Arbitrum explorer page](https://arbitrum.blockscout.com/address/0x5F7A4c11bde4f218f0025Ef444c369d838ffa2aD) identifies the address as `Backed: Deployer`. It is also an EOA (`eth_getCode` returned `0x`) with a transaction nonce of 15,907 at the earlier Arbitrum read. The role label is independently consistent with the transaction patterns documented in the flow analysis.
