# Hosted Flashloan MCP and XRPL lending evidence

## Hosted state

Hosted `flashloan.public.v3` capability request `8ce45c29-daf7-47e3-a695-7c96d2b1d122` lists `xrpl` in `networks` and four relevant operations. `xrpl_discover_arbitrage_routes` and `xrpl_get_holder_report_v1` estimate XRP/RLUSD liquidity. `xrpl_simulate_arbitrage_route` handles route estimates and permits an account-scoped unsigned `Payment` or `OfferCreate`. `flashloan_rlusd_devtools_v1` verifies a historical issued-RLUSD `Payment`. The host reports `execution=false`, has no XRPL row in `chain_capabilities`, and advertises no vault statement, repayment simulation, or loan receipt operation. [Earlier hosted checks](../2026-11-21-xrp-drawdown-and-passive-yield/07-live-mcp-smoke-test.md).

The local HyperMove code explains two constraints. `ResearchEngine.rpc` currently selects one configured `xrpl` endpoint, and `XrplReader.simulate` has a `Payment`/`OfferCreate` allowlist. An XRPL credit adapter needs a network-aware configuration and its own typed transaction boundary. The repository checkout was used to verify dependencies. The connected MCP was measured independently.

## Amendment availability

Both node observations were captured around **13:13 UTC on November 21, 2026** through `server_info` and `feature`. These were separate RPC requests. Only the object reads below share a ledger hash.

| Sample | Network ID and node | `SingleAssetVault`, `LendingProtocol`, `LendingProtocolV1_1` |
| --- | --- | --- |
| Mainnet | 0, `3.4.1`, validated head 108,475,934 | All supported by the binary and **disabled** |
| Devnet | 2, `3.5.0-rc5`, validated head 7,130,002 | All **enabled** |

Mainnet also reported `BatchV1_1` and `PermissionDelegationV1_1` enabled. Those flags provide their own primitives, while native lending still depends on its own amendments. XLS-66 models fixed-term uncollateralized credit with off-chain underwriting and optional first-loss cover. [Known amendments](https://xrpl.org/resources/known-amendments) · [XRPL Lending Protocol](https://xrpl.org/docs/concepts/tokens/lending-protocol).

## Pinned devnet position and unsigned simulation

`vault_info`, `ledger`, and the two `account_objects` reads agreed on validated ledger **7,130,008** and hash `CC14FE013601866FE0B8869E40DE36779BD0B72CE7D8EAB456897236F985D0DA`. The broker's `VaultID` matched the vault index. The loan's `LoanBrokerID` matched the broker index. The fixture uses issuer-qualified devnet USD. Its asset identity differs from RLUSD.

| Object | Observed fields |
| --- | --- |
| Vault | `LEVersion=1`, `VaultKind=1`, `Scale=6`, `AssetsTotal=10000`, and `shares.OutstandingAmount=10000000000`. `AssetsAvailable` and `LossUnrealized` were absent on the complete response. |
| Broker | `DebtTotal=10000` and one loan. `CoverAvailable` was absent. |
| Loan | `PrincipalOutstanding=10000`, `TotalValueOutstanding=10000`, `PeriodicPayment=10000`, and `PaymentRemaining=1`. Its due date preceded the validated ledger close time. |

Unsigned `LoanPay` with the late-payment flag returned `tesSUCCESS` at simulation ledger **7,130,072** and `applied=false`. Its metadata projected 10,000 issued USD becoming available in the vault and the loan's principal and remaining payment fields dropping to their default values. A fresh validated read at **7,130,081** still showed principal 10,000, one payment remaining, and the same prior transaction ID. The regular-payment request for the same loan returned `tecEXPIRED` at **7,130,082** and `applied=false`. [LoanPay transaction reference](https://xrpl.org/docs/references/protocol/transactions/types/loanpay).

The current n-payment checkout reads `ShareMPTID` and `shares.OutstandingAmount`. Its bounded replay uses the pinned vault and ledger packets, reports redemption phase and a 1/1,000,000 issued-USD reference ratio per raw share, and rejects a missing share object or mixed ledger hash. Earlier research documented the mapping defect in a prior checkout. [Historical reproduction](../2026-11-13-daily-lending-contributions/09-vault-mapping-reproduction.json).
