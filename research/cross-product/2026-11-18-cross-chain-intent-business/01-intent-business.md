# From a user outcome to a fulfilled order

## The job customers pay for

A treasury operator has USDC on Base and owes a supplier USDC on Solana. They need to know how much the supplier received, when delivery became final, and what to do if the transfer stops. An intent lets the operator specify the recipient, exact asset, minimum net delivery, maximum spend and fee, deadline, and recovery destination. The provider chooses from eligible routes and executes only within those terms. A destination swap, invoice payment, and deposit into a lending position are distinct outcomes that require their own acceptance evidence.

| Commercial model | Buyer and value | Revenue | Exposure |
|---|---|---|---|
| Transfer and reconciliation API | Wallet or treasury app avoids building multiple chain adapters, receipt parsers and recovery workflows | Subscription plus completed-transfer usage | Integration, support, provider dependency |
| Embedded payout orchestration | Payroll or marketplace pays batches from a funded treasury | Per payout or volume tier, with fees shown separately | Payout partner eligibility, failures, sensitive recipient metadata |
| Solver / liquidity provider | Intent network or wallet buys faster execution and fill coverage | Fee or spread after all costs | Inventory, delayed claims, reorgs, hedge and failed-fill losses |

**Recommendation:** test the API first. Start with teams that already handle cross-chain transfers and can show unresolved cases. Compare the time spent finding and reconciling a destination receipt before and after integration. Validate pricing with a paid pilot and actual support tickets. The infrastructure used to move assets is substitutable. Customer value comes from dependable acceptance, recovery, and reconciliation across providers.

## Transport and fulfillment by corridor

| Corridor | Evidence and service design | Acceptance / recovery |
|---|---|---|
| Base → Solana USDC | Circle CCTP supports Base domain 6 and Solana domain 5. Solana is a forwarding destination. Compare provider quotes with this baseline. | Bind native mint, recipient owner and receiving token account. Confirm successful finalized signature and verify the actual token credit. Handle a qualifying missing associated token account according to the selected route. |
| Base → Sui USDC | CCTP supports Sui domain 8. Circle lists no Forwarding Service for Sui, so own or contract for destination mint submission. | Verify successful effects, checkpoint policy, coin type, recipient and net credit. Refresh object inputs and gas if a submitted PTB must be rebuilt after reconciling its prior digest. |
| EVM ↔ native XRPL XRP | 1Click lists XRP and Base USDC. This is an XRP conversion whose output can change with price and liquidity. Start from exact direction and current quote evidence. | Require a validated successful XRPL receipt, correct address/tag, exact asset and actual `delivered_amount`. Inspect route-specific refund asset, chain and tag before authorization. |
| EVM ↔ native XRPL USDC | Circle lists a native USDC issuer and XRPL support in Circle Mint. XRP Ledger is absent from the CCTP domain list. Evaluate Circle Mint or a payout partner with documented eligibility and operations. | Validate receiving trust line, currency and issuer, required destination tag, and actual delivery. Reconcile partner ledger events with chain receipts. Partner account eligibility and production terms need verification. |

Sources: [Circle CCTP chain domains](https://developers.circle.com/cctp/concepts/supported-chains-and-domains), [1Click live asset list](https://1click.chaindefuser.com/v0/tokens), [Circle USDC assets](https://developers.circle.com/stablecoins/usdc-contract-addresses), [Circle Mint network list](https://developers.circle.com/circle-mint/references/supported-chains-and-currencies).

CCTP carries native USDC through source burn, Circle attestation, and destination mint. The business can expose an intent-style order on top without hiring a filler. In a solver route, a solver can pay from destination inventory and claim reimbursement after submitting the protocol's required proof. ERC-7683 describes the solver-facing order interface and leaves funding, execution and settlement choices to each protocol. Across documents a provider-specific quote, authorization and status lifecycle. A shared API schema can preserve these differences. [ERC-7683](https://eips.ethereum.org/EIPS/eip-7683), [Across intent lifecycle](https://docs.across.to/concepts/intent-lifecycle).

## What each party does

1. **Application:** records an idempotency key and desired outcome. The quote binds chains, token identifiers, integer amounts or exact decimal strings where native ledger semantics require them, recipient, fee, expiry, and recovery terms.
2. **Wallet:** displays and authorizes only the source transaction or typed message for that route. Wallets use native signing formats. Keep chain IDs, CCTP domains, provider IDs and asset IDs in separate namespaces.
3. **Execution provider:** submits or observes the source step, then mints or fills on the destination. It returns protocol order identity and transaction references.
4. **Receipt service:** reconciles source funding, destination delivery, solver reimbursement where applicable, and recovery as separate fields. Persist attempts and native identifiers. A webhook may trigger reconciliation but cannot substitute for state evidence.
5. **Support:** handles ambiguous source submission, deadline, partial delivery, destination action failure, and refund exceptions. Resolve ambiguity before funding again. Compare the destination receipt against amount, asset, owner, tag and order binding. Treat route recovery as its own outcome.

For Solana, check finality and transaction error as well as credit. For Sui, a native PTB can group destination commands, but the source and destination legs retain independent state. For XRPL issued assets, use currency plus issuer, and check `delivered_amount` in the native receipt. Shared XRPL accounts may require a destination tag. [Solana RPC](https://solana.com/docs/rpc/http/getsignaturestatuses), [Sui PTBs](https://docs.sui.io/concepts/transactions/prog-txn-blocks), [XRPL amount](https://xrpl.org/docs/concepts/payment-types/partial-payments), [XRPL tags](https://xrpl.org/docs/concepts/transactions/source-and-destination-tags).

Track `paymentDelivered` separately from `destinationActionSucceeded`. For example, if USDC arrives but a later lending deposit fails, the customer has an asset to recover or reuse. Refund terms also differ by protocol and method. Mayan documents source-side Swift refunds and destination-USDC MCTP/Fast MCTP refunds with method-specific fees. [Mayan refunds](https://docs.mayan.finance/how-mayan-works/refunds).

## Economics and pilot thresholds

For the API, charge a platform fee plus usage tied to a verified delivery outcome. An illustrative $500 per month and $0.20 per completed transfer at 5,000 transfers gives $1,500 revenue. At $0.09 variable cost per transfer and $400 allocated service cost, the illustrative contribution is $650 before taxes and one-off integration work. The model assumes route fees are charged separately at cost and that support fits the variable allocation. Every number is a planning assumption.

For a solver, value source reimbursement and destination payout in the same unit at execution. Subtract gas, swaps, bridge and claim costs, capital funding, hedge and expected losses. For illustration, $50,000/day spent on destination fills with a 30-minute reimbursement delay implies about $1,042 average unsettled exposure under steady flow. A six-hour liquidity replenishment interval adds roughly $12,500 of gross one-way destination draw before buffers. These cover different timing constraints and should be modeled together without assuming either number is the production capital requirement. Flash loans require local repayment within their transaction. An asynchronous reimbursement cannot pay that same-transaction debt by itself. Reciprocal flows can reduce inventory rebalancing when their timing and assets match.

| Pilot hypothesis | Measurement before expanding |
|---|---|
| Treasury and wallet teams pay for outcome visibility | Three buyer interviews with real cases, one paid design partner and a documented manual baseline |
| Delivery and recovery are observable | Reconcile at least 30 testnet or replay cases across the happy path, failed destination, restarts, duplicate events and refund cases. Demonstrate zero double credit in that sample. |
| Promised delivery matches actual delivery | For each sample, compare native destination receipt to minimum amount, asset, recipient and any tag. Track confirmed latency by route and show unknowns separately. |
| Economics work at small sizes | Compare supported $50/$100/$500 quotes, gas, provider cost and operator time. Publish no latency or margin SLA until measured. |
| XRPL payouts have a practical legal and operational path | Confirm partner capabilities, target jurisdictions and terms before custody, funding, prefilling or commercial launch. |

## Existing products

| Product | Candidate role |
|---|---|
| HyperMove | Read-only supported-route, quote, and reconciliation tools for agents |
| n-payment | User-wallet authorization and explicit delivery receipt envelope |
| OpenX | Distribution for intent monitoring and paid reconciliation services |
| openx-rollover | Separate funding arrival from completed destination repayment or refinancing |
| payment-skill / agent-payment | Stable interfaces for quote and recovery explanation, with host and signer policy |
| test-payment | Base-to-Solana receipt and replay fixtures |
| OverGuild | Builder integration example once pilot evidence exists |
| OpenX-S, Kinetic and the remaining SDK/research projects | Later distribution and documentation, after confirming local repositories and interfaces |

The candidate spec is limited to the existing EVM intent type as an import boundary. The observed local function `simulateBridgeFulfillment` parses an amount and returns a fixed gas estimate and prior estimate of profit. It performs no chain call. Treat that implementation as estimation evidence and require a native verifier before admitting actual fills or margin. [Local implementation](../../../scripts/lib/robinhood-intent-solver-engine.ts).

**Proposed learning for owner review:** track a capability at provider/version × direction × asset × action, then track proof of delivery and recovery independently of the quote used to start it.
