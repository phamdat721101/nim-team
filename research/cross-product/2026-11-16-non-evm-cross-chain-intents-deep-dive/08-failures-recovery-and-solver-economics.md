# Failure handling, trust and solver economics

## Failure matrix

| Failure | What may already have happened | Correct integration behavior |
|---|---|---|
| Quote expires before signing | Usually no source order | Requote; validate fresh terms before signing |
| Native transaction expires or fails | Gas may be charged; order might not exist | Reconcile chain state before retry; do not duplicate an ambiguous deposit |
| Source transaction submitted but unconfirmed | Wallet funds may still be pending | Track inclusion/finality and order identity; do not claim completion |
| No profitable solver | Source input may be locked or transported | Use protocol-specific cancellation/refund, not an invented universal timeout |
| Destination call aborts | Source action may already be final | Expose staged/recovery state; check whether funds await a retry or refund |
| User paid, proof delivery delayed | Solver has spent inventory and is unpaid | Retain claim evidence, monitor settlement and prevent duplicate fill |
| Fill and cancel race | Both participants may attempt state changes | Enforce protocol state and authenticated cross-chain cancellation; local time alone is insufficient |
| Token identity or decimals wrong | Wrong transfer may be irreversible | Bind mint/type/issuer, program, network and integer base-unit amount before signing |

## Refund is a route-specific result

Mayan documents Swift recovery on the source chain, possibly in a primary asset produced by a pre-swap. MCTP/Fast MCTP refunds instead deliver USDC on the destination chain and can deduct a refund fee. A blanket 'refund to original token on original chain' interface is wrong. A generic SDK README recovery summary must yield to the specific method/version documentation and actual receipt. [Mayan recovery semantics](https://docs.mayan.finance/how-mayan-works/refunds)

DLN requires coordinated order-state changes and a source unlock/claim. Cancellation cannot safely mean 'give the user source funds now whenever a frontend timeout fires': that could race with a legitimate destination fill. [DLN cancellation context](https://docs.debridge.com/home/architecture/execution-model), [claim mechanics](https://docs.debridge.com/dln-details/dln-specifics/order-fulfillment/claiming-order)

NEAR 1Click reports PENDING_DEPOSIT, KNOWN_DEPOSIT_TX, PROCESSING, SUCCESS, INCOMPLETE_DEPOSIT, REFUNDED and FAILED. Preserve native statuses and their transaction evidence instead of mapping every error to 'no funds moved.' [1Click request/status flow](https://docs.near-intents.org/integration/distribution-channels/1click-api/quickstart/making-a-request)

## Fast execution has a risk owner

If a solver pays before origin finality, it accepts origin reorg, failed deposit and settlement risk under the protocol's acceptance rules. If it pays after finality, it reduces that exposure at the cost of user latency. A signed message or Oracle attestation shifts trust to that verification mechanism; it does not remove assumptions.

Wormhole's VAA documentation describes a quorum of Guardian signatures and chain-dependent observation/finality, including delegated observation for some chains. Integrators must verify the emitter, chain namespace, message identity, consistency and replay state, not merely the presence of a signature blob. [VAA verification and finality](https://wormhole.com/docs/protocol/infrastructure/vaas/)

## Solver profit equation

`net contribution = source assets recovered − destination payout cost − source/destination/claim gas − swap and protocol fees − inventory funding/hedge cost − expected failure loss`

Token-denominated assets must be valued consistently at execution; an apparently high spread can be stale, inaccessible, restricted to another solver or uneconomic after fees. This study measured no live solver margin.

Illustration only: $1,000 fill, $5 gross reward, $1 source cost, $0.40 destination cost, $0.30 settlement cost, $1.20 swap cost, $0.20 funding and $0.50 expected-loss allowance leaves **$1.40**. None of these values is a current route quote.

## Why a same-transaction flash loan cannot wait

Suppose a solver borrows 1,000 USDC on Solana and transfers it to the recipient. Repayment is due before that Solana transaction ends. The source escrow pays later on Sui or another chain. A future claim is not spendable Solana USDC in the current transaction. The solver needs other local repayment assets, an external credit commitment, inventory or a different verified mechanism.

Flash liquidity can assist a local swap, liquidation or rebalance when repaid locally. It cannot by itself finance the asynchronous inventory obligation. Reciprocal flow netting can reduce rebalancing needs but does not automatically erase timing, inventory, counterparty or proof risk.

## Inventory requirement — useful approximation, not a forecast

Under steady balanced flow, average working inventory is roughly volume rate multiplied by reimbursement delay. At an illustrative $1m daily flow and ten-minute delay, that is about $6,944 before chain/asset fragmentation, volatility, withdrawals, fees and safety buffers. Concentrated one-way flow can need far more capital. This is a mathematical illustration; no throughput or delay was measured here.
