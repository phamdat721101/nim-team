# Custody, lending, and oracles on XRPL

**Verified 8 November 2026.** Custody controls who can authorize asset movements; lending defines how capital is supplied, borrowed and repaid; an oracle introduces external information. These are separate systems that can be connected, and each retains its own risk.

## The current availability boundary

Fresh `feature` and `server_info` responses from mainnet, alongside validated ledger **108188569**, show **PriceOracle, Credentials, PermissionedDomains and MPTokensV1 enabled**. **SingleAssetVault, LendingProtocol and LendingProtocolV1_1 are disabled**. XRPScan independently agrees. Therefore the native lending flow below is a documented, amendment-gated design, not a currently executable mainnet lending service. [Captured state](feature-snapshot.json); [tracker](https://api.xrpscan.com/api/v1/amendments).

## What each part does

| Layer | Job | Important limit |
|---|---|---|
| Custody | Hold signing authority; approve, sign, reconcile and recover asset movements | Key control does not guarantee token backing, repayment or issuer independence |
| Native lending design | Pool one asset in a vault, issue shares, originate loans, process payments and defaults | Fixed-term uncollateralized credit with offchain underwriting; no built-in price-triggered collateral liquidation |
| Native oracle | Publish and retrieve asset-pair observations in ledger objects | The owner is trusted for publication; the ledger does not independently verify the outside fact |

Sources: [keys](https://xrpl.org/docs/concepts/accounts/cryptographic-keys), [lending](https://xrpl.org/docs/concepts/tokens/lending-protocol), [oracles](https://xrpl.org/docs/concepts/decentralized-storage/price-oracles).

## Findings that change the architecture

- Current V1_1 documentation restricts new lending to **closed-ended vaults** with subscription, investment and redemption phases. It also specifies **cash-basis accounting** for new vaults. Older vaults retain their original accounting model. [Vault design](https://xrpl.org/docs/concepts/tokens/single-asset-vaults).
- Native loans are not Aave-style health-factor positions. A broker underwrites offchain, agrees terms with the borrower, and manages impairment/default under protocol rules. An oracle is not an automatic native loan liquidation trigger. [Lending design](https://xrpl.org/docs/concepts/tokens/lending-protocol).
- An actual public Oracle object sampled at ledger **108188618** held an XRP/USD value dated **10 June 2026**. A pinned-ledger aggregation request with `trim_threshold:60` still returned it successfully. That parameter is relative to the freshest supplied observation, not a wall-clock freshness guarantee. [Observation](oracle-freshness-observation.json); [API semantics](https://xrpl.org/docs/references/http-websocket-apis/public-api-methods/path-and-order-book-methods/get_aggregate_price).
- Ripple Custody is institution-operated custody software with wallet and institutional variants. Its key-control claims do not remove an issued token's separate freeze/clawback powers. [Ripple Custody](https://ripple.com/products/custody/).
- Doppler's own current sources describe CeDeFi/market strategies and off-exchange custody/settlement. Xaman's Flare product uses XRPL signing but Flare-side execution. “Yield for XRP” therefore does not prove use of the native XRPL Lending Protocol.

Start with [the lifecycle](05-how-the-three-layers-connect.md), then read [custody](02-custody-and-authority.md), [lending](03-native-lending-lifecycle.md), and [oracle mechanics](04-oracles-and-live-freshness-example.md).
