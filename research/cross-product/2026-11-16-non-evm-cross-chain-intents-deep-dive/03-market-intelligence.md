# How a non-EVM cross-chain intent actually works

## Define the authorized outcome

Illustrative intent: spend no more than 1,000 source-chain USDC, deliver at least 990 units of the specified destination asset to one Sui address before a deadline, using approved routes. The minimum is an example, not a live quote.

The authorization must bind protocol/network, exact asset identifiers, amounts in base units, recipient, permitted action/payload, expiry, unique order/nonce and refund terms. An offchain signature is one possible authorization. Many protocols instead require the user to create/fund a native onchain order. A JSON object describing a desired outcome cannot debit a wallet by itself.

## Model A — destination inventory first

```mermaid
sequenceDiagram
    participant U as User wallet
    participant S as Source escrow
    participant V as Solver / driver
    participant D as Destination program
    participant M as Settlement verification
    U->>S: Native signed deposit/order
    S-->>V: Order observed
    Note over V: Check terms, finality policy and inventory
    V->>D: Pay output from destination inventory
    D-->>U: Recipient receives output
    D-->>M: Fulfillment evidence
    M->>S: Authenticated claim / unlock
    S-->>V: Release source assets
```

This traces the ordinary non-payload Swift/DLN pattern. Exact auction, finality, recipient and claim semantics differ by protocol. Swift can have staged payload settlement; optimistic solvers may fill before source finality. The diagram does not imply all protocols share a fixed linear state machine.

Mayan's drivers compete through Solana, including for supported routes involving other chains. This is a coordination location, not a requirement that every user own SOL. Destination native modules enforce payouts; later authenticated settlement releases source escrow. [Swift mechanics](https://docs.mayan.finance/architecture/swift)

In DLN, order parameters determine `orderId`. After fulfillment, a separate DMP message requests source unlock, then the source claim releases reserve assets. An arbitrary token transfer to the recipient is insufficient if it cannot be matched to the correct protocol order. The source must reject mismatched amount, beneficiary or order identity. [DLN claim flow](https://docs.debridge.com/dln-details/dln-specifics/order-fulfillment/claiming-order)

## Model B — one settlement ledger, external entry and exit

For a Sui→Solana NEAR Intents flow:

1. The application queries current supported assets and requests exact-input/output terms.
2. In the ordinary 1Click origin-chain flow, the user sends the designated asset on Sui to the quote-bound deposit address, with required memo if present.
3. The applicable bridge credits the corresponding representation/balance into the verifier system. The inspected bridge matrix lists Sui under POA.
4. Market makers submit compatible signed balance changes. The verifier matches and executes an atomic balance exchange on NEAR.
5. An external withdrawal uses the selected Solana bridge route, eventually delivering the destination asset.

Steps 2/3 and 5 are separate cross-chain operations. The atomic unit in step 4 is the verifier transaction, not a Sui transaction spanning Solana. Bridge representations and balances inside the verifier are not the user's external-chain wallet balance. [Verifier model](https://docs.near-intents.org/integration/verifier-contract/introduction), [bridge selection](https://docs.near-intents.org/integration/bridging/overview)

The alternative signed-intent API applies to already established INTENTS/CONFIDENTIAL_INTENTS balances. It uses quote → generate exact unsigned payload → wallet sign → submit → track. It is not a signature that automatically transfers an arbitrary untouched Sui wallet balance. Solana Raw Ed25519 is documented for verifier signing; the inspected standards do not establish Sui native personal-message compatibility. [Signed flow](https://docs.near-intents.org/integration/distribution-channels/1click-api/quickstart/signed-intent-execution), [signature standards](https://docs.near-intents.org/integration/verifier-contract/signing-intents)

## Model C — transport first, then output conversion

MCTP converts the source input to USDC, uses CCTP burn/attest/mint, and has drivers compete to produce the final asset. This can deliver an intent-style outcome while using a different capital and recovery path from Swift. Circle's route matrix must be checked: the Sui row has no Forwarding Service support, so a generic claim that CCTP always auto-executes the destination action would be incorrect. [MCTP flow](https://docs.mayan.finance/architecture/mctp), [chain-feature matrix](https://developers.circle.com/cctp/concepts/supported-chains-and-domains)

## Model D — hub accounting and authorized withdrawals

Relay separates fast fills from Hub accounting and withdrawals. Solvers spend inventory; an Oracle attests deposit/fill information, the Hub updates balances, and an Allocator authorizes withdrawals. Settlement does not run an orderflow auction. Immutable deposit contracts coexist with trust in authorized signers and recovery governance. This differs from both point-to-point unlock and NEAR verifier matching. [Relay architecture](https://docs.relay.link/references/protocol/overview), [trust model](https://docs.relay.link/references/protocol/security)

## Four clocks and four success states

Track quote expiry, native transaction validity, fulfillment deadline and recovery/claim time separately. Likewise keep source inclusion/finality, destination payout/confirmation, solver reimbursement and refund/recovery separate. A transaction broadcast, API acknowledgment or fast-feed observation is not sufficient evidence for all of them.

**Insight:** Native-VM execution is the local actuator. Cross-chain safety comes from the settlement and recovery protocol surrounding it.
