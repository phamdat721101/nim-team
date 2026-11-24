# Four-network capability and onboarding contract

Status: owner-requested product scope; implementation and reusable procedures remain proposed. Networks: **XRPL native, Arbitrum One, Base, Robinhood Chain**. Solana/Sui are outside this launch scope.

## One product, two transaction families

`Account` associates authenticated users with verified wallet addresses. `NetworkCapability` identifies network, family, operation, protocol/version, market or ledger object, wallet mode, evidence source/time and readiness. Distinguish document-supported, runtime-read-verified, prepare-verified and execution-admitted states. Unknown and unsupported are valid outputs.

| Operation | XRPL native | Arbitrum One | Base | Robinhood Chain |
|---|---|---|---|---|
| Portfolio | XRP plus issuer-qualified assets, live reserve breakdown | EVM token and admitted position reads | EVM token and admitted position reads | EVM portfolio after provider support check |
| Lending research | Loan/LoanBroker/Vault statements only with feature/object evidence; native credit semantics | Aave read adapter exists in inspected source; verify live market | Aave/Morpho read adapters exist in inspected source; verify live market | Morpho documented; local lending schema/adapter expansion required |
| Prepare | Payment first; standalone credit transactions only if explicitly supported | Admitted protocol-native EVM payload | Admitted protocol-native EVM payload | Enable each protocol operation after verification |
| Fee and funding | Live XRP fee/reserve, trust-line and tag prerequisites | Live network and route costs | Live network and route costs | Live network and asset-policy costs |
| Sign/submit | Separate native signing and submission; hardcoded-testnet fallback rejected | Chain-bound EVM wallet review | Chain-bound EVM wallet review | Mainnet 4663 versus testnet 46630 explicitly bound |
| Flash assistance | No verified native lender; no loan/vault Batch shortcut | Reviewed same-chain executor only | Reviewed same-chain executor only | Reviewed lender/executor and service capability first |
| Prediction | External venue research; no native settlement admitted | External venue research; no venue admitted | Limitless research; order preparation needs venue eligibility | External venue research; no venue admitted |
| Completion | Validated ledger and native transaction metadata | Native receipt/finality plus resulting position | Included/safe/finalized plus resulting position | Receipt/finality under connected chain policy plus resulting position |

## Typed payloads

- EVM preparation returns chain ID, sender, target, calldata, value, fresh fee quote, approval requirements, expiry, simulation evidence and plan hash.
- XRPL preparation returns native network/account, transaction type/fields, issuer-aware asset details, live fee, sequence or ticket, ledger expiry, prerequisite state, available preflight evidence and plan hash. No EVM calldata wrapper.
- Submission returns a network-qualified transaction reference, not a success claim. Track the observed outcome and resulting balances/loan state before marking complete.
- A sign-only interface returns a signed artifact without sending. Reject empty blobs or a broadcast hash standing in for a signature artifact. The current inspected fallback needs separate implementation review.

## Native credit and Batch exclusions

The [Loan reference](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/loan) requires LendingProtocol. The [Batch reference](https://xrpl.org/docs/references/protocol/transactions/types/batch) lists LoanPay, LoanSet and vault operations among currently disabled inner transactions. A product UI label, published spec, historical activation claim or available Batch transaction does not override those operation-specific requirements. Keep native credit unavailable until current activation, object and standalone operation support are verified. Do not label native credit as collateralized EVM-style DeFi without matching its actual underwriting and loan model.

## Rollout and telemetry

All four networks appear from the first account release. Each operation independently progresses through research → read verified → prepare verified → user-approved pilot → execution admitted. These are proposed implementation stages, not activated operating rules. Show the current stage and actionable missing prerequisite in the UI and MCP result.

Measure successful first insight, correct network/account association, preparation accuracy, user comprehension, signature approval rate, settled protocol outcome and recovery rate per network. Do not average away XRPL/RH unsupported operations inside a total success percentage. No current measurements or outcome claims are provided.

Locked sentence: Network presence is a product-scope commitment; transaction availability is an independently verified capability.
