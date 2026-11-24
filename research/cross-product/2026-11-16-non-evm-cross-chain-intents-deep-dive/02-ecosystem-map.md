# Protocol map and verified support boundaries

## Four different mechanisms

| Protocol/path | Solana evidence | Sui evidence | Where matching or settlement happens | What must be trusted |
|---|---|---|---|---|
| Mayan Swift | Current source/destination docs, Solana program, reachable SDK instruction branch | Sui listed generally; pinned Sui-source dispatcher throws for SWIFT | Auction on Solana, destination fulfillment, source release after a signed message | Native escrow correctness, authenticated fulfillment, message verification, driver liquidity |
| Mayan MCTP | Documented and SDK paths | Documented state object and reachable SDK path | Source conversion to USDC, CCTP transport, competitive output conversion | Circle attestation and token controls, native contracts, output execution |
| Mayan BLINK | SDK code path observed | SDK code path, escrow deposit construction and sponsored signing observed | Full deployed settlement mechanism not established in this bounded review | Deployment, authorization and recovery need further source/quote verification |
| NEAR Intents | Chain table and Raw Ed25519 verifier signing documented | Chain table and POA transport documented; native Sui personal-message verifier support not established | `intents.near` ledger; bridges provide external entry/exit | Verifier, correct signatures and nonce/deadline checks, selected bridge, quote service and market-maker execution |
| deBridge DLN | Listed; source-order → destination fill → source unlock documented | Not listed in inspected support table | Native source/destination programs plus DMP unlock messages | Program logic, DMP authentication, correct order IDs, cancellation coordination |
| Relay | Listed | Not listed in inspected support table | Relay Chain/Hub balance accounting, authorized withdrawals | Oracle, Allocator/MPC, Security Council and native deposit/fill handling |
| Circle CCTP | Listed domain 5 | Listed domain 8 | Burn, attestation, destination mint | Circle attestation, deployed token/receiver programs, chain-specific finality |

Sources: [Mayan chains](https://docs.mayan.finance/resources/chains-contracts), [pinned dispatcher](https://raw.githubusercontent.com/mayan-finance/swap-sdk/db95154f6a5793c0c3aaf59a209e69c901f3a6a2/src/sui/suiSwap.ts), [MCTP](https://docs.mayan.finance/architecture/mctp), [NEAR verifier](https://docs.near-intents.org/integration/verifier-contract/introduction), [NEAR bridges](https://docs.near-intents.org/integration/bridging/overview), [DLN chains](https://docs.debridge.com/home/architecture/supported-chains), [Relay settlement](https://docs.relay.link/references/protocol/overview), [Relay security](https://docs.relay.link/references/protocol/security), [CCTP matrix](https://developers.circle.com/cctp/concepts/supported-chains-and-domains).

## Why Mayan's Sui qualification matters

The public chain-config response observed in this session enabled both origin and destination for Sui and Solana. That is evidence of platform-level activation. The SDK source at immutable commit `db95154f6a5793c0c3aaf59a209e69c901f3a6a2` nevertheless throws before invoking its Sui Swift builder. The builder's presence and exported state-object address do not make the dispatch branch reachable.

The Sui dispatcher contains MCTP, FAST_MCTP and BLINK branches. Reachability proves only that the code can select a builder. It does not establish the destination pair, token, quote limits, deployed version, route liquidity or successful settlement. The broader docs also disable Sui→HyperCore. BLINK's complete security/refund model was not established here; its SDK presence is not a production endorsement.

## Chain identifiers are namespaced

| System | Solana identifier in inspected sources | Sui identifier in inspected sources |
|---|---|---|
| Mayan/Wormhole | 1 | 21 |
| Circle CCTP domain | 5 | 8 |
| deBridge API table | 7565164 | Not listed |
| Relay API table | 792703809 | Not listed |

These are protocol identifiers, not interchangeable global chain IDs. A Sui 32-byte hex address is not an EVM 20-byte address, even though both may begin with `0x`. A normalized adapter needs family, network, protocol namespace and asset identity, not one unqualified integer.

## Bridge versus intent

CCTP and Wormhole messaging can be components underneath an intent protocol. They do not supply competitive quoting, arbitrary asset conversion, refund semantics or an end-to-end execution guarantee by themselves. NEAR's atomic balance exchange, Swift's inventory advance, and CCTP's burn/mint are different settlement primitives. A bridge aggregator may select among them, but its API does not erase their trust differences.
