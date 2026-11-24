# Current state and execution boundaries

## Timestamped observations

The fresh mainnet capture was obtained at **2026-11-08T04:08:06.588Z** from `wss://xrplcluster.com`. The server reported network ID 0, build 3.4.1, and validated ledger 108188569 with hash `E2C6E09D50C330BA642F8AE931D758620B7C32AD1B968D7328DF9CE7A76CF977`. Feature and server responses were captured together; this is an endpoint observation alongside that ledger, not a transaction receipt or global voting forecast.

| Feature | Mainnet observation | Consequence |
|---|---|---|
| PriceOracle / fixPriceOracleOrder | Enabled | Native Oracle publication/query primitives are available |
| Credentials / PermissionedDomains | Enabled | Credential-based access rules can be represented and checked by supporting features |
| MPTokensV1 | Enabled | The token primitive is available; that alone does not activate vaults |
| SingleAssetVault | Disabled | Native vault lifecycle is amendment-gated |
| LendingProtocol / LendingProtocolV1_1 | Disabled | Native credit origination cannot be presented as a live mainnet product |

XRPScan's separately captured response reports lending at 21 votes against threshold 28 and vaults at 23 against 28, with no majority timestamp. Those are tracker counts at capture, not a countdown or promised activation date. [Tracker](https://api.xrpscan.com/api/v1/amendments).

## Four different things often called XRPL lending

1. **Native XRPL lending:** protocol-defined Vault, LoanBroker and Loan objects, subject to amendment activation.
2. **A custodial or CeDeFi XRP product:** assets and obligations managed under a provider's custody, trading and settlement arrangements, possibly using XRPL for transfers.
3. **XRPL EVM lending:** contracts on a separate Ethereum-compatible blockchain; assets, bridge path, contract deployments and oracle configuration must be checked there.
4. **Flare/XRPFi lending or yield:** XRPL-held or signed assets connect to Flare-side tokenization, accounts or smart contracts, with separate execution and redemption dependencies.

The current XRPL EVM documentation explicitly calls it a standalone Layer 1 built on the Cosmos SDK. Xaman's Flare article separates XRPL signing from the external smart-account functionality. [XRPL EVM](https://docs.xrplevm.org/), [Xaman Flare flow](https://xaman.app/blog/flare).

## What the source set establishes

This is a mechanism-focused investigation with fresh ecosystem checks. It does not certify every protocol, custodian, lender, or oracle provider in the ecosystem. The official directory was examined, but its default view is category-filtered; it is not a complete registry. Google and Brave discovery were blocked during the initial pass. The later user-supplied @uselaguna identifier enabled an [account follow-up](08-laguna-identity-and-credit-model.md), resolving identity while leaving the implementation unverified. No absence claim follows from failed discovery.

Prior memory dated 7 November was used to identify questions, then rechecked. It was not used as current activation evidence. Native examples below must run only against an environment whose actual amendment set supports them; no Docker, local node, lending execution or wallet action was used in this research.
