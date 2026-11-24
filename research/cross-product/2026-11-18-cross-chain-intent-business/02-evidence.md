# Evidence ledger and route probe

**Observed:** 2026-11-18, approximately 15:46–15:50 UTC for quote probes. Official documentation was read through the gstack browser. The public 1Click API was queried with dry quotes and sample public addresses. No signatures, funded orders, deposits or transfers occurred.

## E1 — Circle CCTP capabilities

Circle lists Base domain 6, Solana domain 5 and Sui domain 8 for standard USDC transfers. The list marks Solana eligible as a destination for its Forwarding Service and Sui ineligible for that service. Native XRPL is absent from the domain table. Source fast-transfer availability is distinct from destination forwarding and from final delivery. [Circle CCTP](https://developers.circle.com/cctp/concepts/supported-chains-and-domains).

## E2 — Native XRP Ledger support comes in different forms

Circle lists issuer-qualified native XRPL USDC and includes XRPL as a USD chain in its Circle Mint API. CCTP lacks a native XRPL domain. A Circle Mint account or partner flow relies on separate eligibility, operations, and terms. [Circle USDC addresses](https://developers.circle.com/stablecoins/usdc-contract-addresses), [Circle Mint support](https://developers.circle.com/circle-mint/references/supported-chains-and-currencies).

## E3 — Provider directory and dry quotes

The live 1Click asset directory listed USDC on Base, Solana and Sui and XRP under blockchain label xrp. Registry asset IDs describe the provider's registry and require mapping to underlying native assets. The filtered response did not list XRPL USDC or RLUSD. The 1Click guide documents the source deposit, optional status submission, and observation by deposit address. [1Click asset list](https://1click.chaindefuser.com/v0/tokens), [1Click request guide](https://docs.near-intents.org/integration/distribution-channels/1click-api/quickstart/making-a-request).

| UTC | Exact input | Destination | HTTP | Estimate out | Minimum out | Estimate time |
|---|---|---|---:|---:|---:|---:|
| 15:49:37 | 100 USDC Base | Solana USDC | 201 | 99.798701 USDC | 98.800713 USDC | 32 s |
| 15:49:11 | 100 USDC Base | Sui USDC | 201 | 99.959801 USDC | 98.960202 USDC | 50 s |
| 15:49:11 | 100 USDC Base | Arbitrum USDC control | 201 | 99.974501 USDC | 98.974755 USDC | 34 s |
| 15:48:44 | 100 USDC Base | Native XRP | 400 | — | — | — |
| 15:48:44 | 50 XRP native | Base USDC | 400 | — | — | — |

The three successful dry quotes used exact input, 100 bps slippage tolerance, origin-chain refund selection and a ten-minute requested deadline. No deposit address was issued on any probe. Estimated output and duration were single contemporaneous provider responses. Wallet fees, final delivery, reliability and provider economics were not measured. The first XRP probes rejected a sample EVM address in the refund or recipient field. A retry with a different syntactically valid address returned “Internal server error” in both directions. Positive controls demonstrate that the endpoint could quote other routes. The evidence does not identify the cause of the XRP errors or establish that all XRP amounts, accounts or provider methods fail. Endpoint: [1Click quote API](https://1click.chaindefuser.com/v0/quote).

## E4 — Order interface and recovery

ERC-7683 specifies a solver-facing interface based on resolvers. Provider funding, execution, security and payout semantics can differ. Across documents route discovery, quote-directed authorization and tracking until a terminal state. Mayan documents Swift returns on the origin chain, while MCTP and Fast MCTP recover destination-chain USDC after applicable fees. [ERC-7683](https://eips.ethereum.org/EIPS/eip-7683), [Across lifecycle](https://docs.across.to/concepts/intent-lifecycle), [Mayan refunds](https://docs.mayan.finance/how-mayan-works/refunds).

## E5 — Native verification

Solana RPC exposes commitment status and transaction errors. Sui programmable transactions group commands inside a single Sui transaction. On XRPL, tag semantics identify a beneficiary at shared accounts, and successful payment delivery is read from metadata via delivered_amount. These documents describe native mechanics. The report proposes acceptance tests based on them. [Solana status](https://solana.com/docs/rpc/http/getsignaturestatuses), [Sui programmable transactions](https://docs.sui.io/concepts/transactions/prog-txn-blocks), [XRPL amount](https://xrpl.org/docs/concepts/payment-types/partial-payments), [XRPL tags](https://xrpl.org/docs/concepts/transactions/source-and-destination-tags).

## E6 — Local evidence and prior memory

AS-SCP overview returned the local solver file. Its IMPLEMENTS edges identified simulateBridgeFulfillment and the scanner. The hydrated function body and source show amount parsing, fixed estimated gas of 165,000, and return of the input profit estimate. The function makes no chain call. The accompanying candidate spec uses the existing CrossChainBridgeIntent symbol with its exact whole-file SHA-256 independently checked. [Current source](../../../scripts/lib/robinhood-intent-solver-engine.ts), [candidate spec](candidate-spec.json).

The November 16 deep dive and hydrated memory episode offered prior evidence on native authorization and route-specific recovery. A November 12 BM25 lesson suggested zero-inventory bridge fills via flash liquidity. That statement remains historical evidence of a prior assertion. The inspected local simulation cannot substantiate it, and asynchronous reimbursement alone cannot repay a destination loan in its execution transaction. [Prior deep dive](../2026-11-16-non-evm-cross-chain-intents-deep-dive/08-failures-recovery-and-solver-economics.md).

## E7 — Provisional commercial interpretation

A wallet or treasury team may pay for a single view of destination delivery, exceptions and reconciled receipts. Base-to-Solana native USDC is a narrower initial pilot with a documented settlement baseline and one successful alternative dry quote. Buyer willingness to pay, support costs and production route reliability are open. Owner approval is required before adopting operating procedures or production rules.

**Locked sentence:** A registry entry, a dry quote and a verified destination receipt each answer a different question.

