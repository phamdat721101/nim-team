# Decision and first pilot

Build a **B2B transfer and reconciliation API**. A wallet submits the user's desired outcome, displays a quote with fees and recovery terms, then gets a durable receipt after delivery. The user authorizes the source leg in their wallet. A provider handles transfer execution, while our API tracks whether the actual destination matches the promise.

Start with **Base → Solana native USDC** and one outcome: deliver a minimum amount to a named recipient. Use Circle CCTP as the baseline and compare exact quotes from a solver route. Add Base → Sui next, with an explicit attestation-to-mint submission and recovery path. Treat native XRPL as two distinct products: XRP swaps through a verified intent provider, and native stablecoin payouts through an appropriately eligible account or payout partner.

Charge the integrating business for transfer status, reconciliation exports, and exception handling. Test a subscription plus per-completed-transfer usage. Measure contribution after rail fees, infrastructure, support, and refunds before offering faster delivery or prefunding.

Pilot with three wallet or treasury teams. Win one paid design partner, run recovery fixtures and a reviewed testnet flow, then measure completed delivery, time to finality, unknown outcomes, and cost to resolve exceptions. Current research verifies documentation and availability evidence. It did not execute a transfer or measure willingness to pay.
