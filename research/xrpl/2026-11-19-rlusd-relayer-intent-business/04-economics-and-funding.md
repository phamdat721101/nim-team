# Unit economics, liquidity and working capital

## Two business models

**Software and routing.** Charge a subscription or completed-payout fee for invoice workflows, multiple receipt sources and exception support. A partner quotes execution separately. Determine who bills, whether fees are refundable and what the actual commercial split is. Start pricing tests with a simple invoice for the software. Pilot pricing appears in the [business plan](./02-business-and-product.md).

**Principal or partner-backed fill.** Once source RLUSD is verified, a relayer sends already-spendable destination USDC. The relayer holds new RLUSD on XRPL and a reduced balance on Base or Ethereum, pending an actual rebalance. Gross revenue is the disclosed fee. Net contribution deducts payout gas, rebalance cost including conversion and partner charges, support, capital costs and expected loss. Same-chain flash credit requires same-transaction repayment. Asynchronous reimbursement leaves a working-capital requirement even when the destination transaction itself uses smart-contract execution. [Across relayer mechanics](https://docs.across.to/introduction/actors), [Earlier working-capital study](../../all-defi-protocol/2026-11-18-relayer-fill-engine-and-instant-profit-upgrade/02-bridge-settlement-asynchrony-vs-atomic-dutch-auctions.md)

## Illustrative $1,000 ticket

Assumptions for sensitivity only. The observed DEX quotes exclude the cross-chain leg. The example charge is **40 bps or $2.50 minimum**, and annualized carry is 12%. Actual pricing would require the sampled partner quotes and settlement records. The $0.50 support amount below is variable cost. Monthly overhead and commercial expenses are additional.

| Cost or revenue | Base normal | Ethereum normal | Base stress |
| --- | ---: | ---: | ---: |
| Gross fee | $4.00 | $4.00 | $4.00 |
| Destination payout gas | $0.15 | $2.50 | $0.30 |
| Rebalance including conversion | $1.20 (12 bps) | $1.20 (12 bps) | $3.50 (35 bps) |
| Variable operations | $0.50 | $0.50 | $0.75 |
| Expected loss buffer | $0.50 (5 bps) | $0.50 (5 bps) | $1.50 (15 bps) |
| Carry on deployed amount | $0.027 (2h) | $0.027 (2h) | $0.164 (12h) |
| **Contribution before monthly overhead** | **$1.62** | **−$0.73** | **−$2.21** |

At 200 successful $1,000 Base payments, the normal case would contribute **about $325** before monthly overhead. At the same 40 bps and normal Ethereum costs, break-even ticket is roughly **$1,321**, since fixed gas and operations total $3.00 and the residual fee after variable costs is about 22.73 bps. With the $2.50 minimum a $250 transfer would advertise a 100 bps fee, so a small-remittance product would need a different cost model. Under the stress assumptions, the variable costs alone exceed the fee. A live route needs a configurable fee, maximum exposure and pause criteria based on measured economics. [Destination quotes](./01-route-evidence.md)

## Size float using observed obligations

Track `spendable = settled destination balance − reservations − payout attempts that may still land − minimum operating buffer`. Reconcile balances to ledger receipts and reserve in a single transaction against remaining inventory. Treat bridge and exchange credits as receivables until spendable on the correct chain. Keep separate native ETH gas balances.

Production sizing uses the greater of an observed peak cumulative net outflow over the measured stressed refill window or a pre-agreed burst limit, plus commitments excluded from that window and an incident buffer. At **$3,000/hour** peak net outflow and **4 hours** to refill, add **$3,000** of commitments and a **$2,000** buffer for **$17,000**. Count each order once and size by asset and chain. Measure time from cash leaving the destination to a verified receipt restoring local spendable funds, not only to provider “success.” Reverse demand reduces net exposure after both obligations are independently covered.

| Funding path | What may restore inventory | Main dependency |
| --- | --- | --- |
| **Partner float and reimbursement** | Contracted partner’s USDC and separate reimbursement or settlement statement | Demonstrated role assignment, counterparty limits and enough confirmed funding. |
| **Ripple Mint** | Eligible operator moves RLUSD to its own Ethereum or Base wallet, then converts RLUSD to USDC locally | Enable flexible redemption, verify account-approved path and throughput, measure trade and receipt timing. [Mint route](https://docs.ripple.com/products/stablecoin/user-interface/tutorials/bridge-rlusd) |
| **Coinbase access** | Eligible operator deposits and withdraws RLUSD, with conversion where the account supports it | Confirm account/network permissions and availability, asset and tag, fees, speed, limits and reconciliation. [Coinbase](https://www.coinbase.com/blog/rlusd-is-now-available-on-coinbase) |
| **EVM treasury rebalance** | Move official EVM RLUSD through verified NTT peers, or move native USDC between Base and Ethereum through a supported CCTP or Across route | Each method starts with relevant EVM inventory. Track queued transfer, destination credit and provider health. [NTT peers](https://docs.xrplevm.org/pages/bridge/wormhole/supported-tokens), [CCTP domains](https://developers.circle.com/cctp/concepts/supported-chains-and-domains) |
| **Reciprocal orders** | Net aggregate treasury exposures from genuine offsetting demand | Still ensure payout capacity per chain and verify both obligations. Model correlation and timing. Set initial capacity using measured unidirectional flows. |

**Pilot metrics.** Collect quote coverage and loss to quote expiry, P50/P95 source-to-inclusion and inclusion-to-confirmation, P50/P95 replenishment and actual cost, margin by band, available versus committed inventory, receipt reconciliation time, and count of manual exceptions and days outstanding. An assumed capital turn offers no evidence that a bridge or withdrawal will deliver in time.
