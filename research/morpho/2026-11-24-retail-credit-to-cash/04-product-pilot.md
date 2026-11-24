# A product pilot for merchants

## Start with a processor or marketplace

The first design partner should have net-settlement data and authority over the relevant payout or collections account. A B2B marketplace with approved invoices is the strongest evidence-gathering partner if it has repeat sellers with a 15–60 day gap. A payment processor is a stronger fit for shorter settlement financing if it can advance funds over weekends or execute a faster stablecoin supplier payout. A crypto-holding treasury pilot can test the settlement and reporting path immediately with fixtures and current market evidence. It tests a different source of eligibility from invoice underwriting.

**Merchant experience.** One line shows expected bank credit, payout timing, total amount due and why the business qualifies. The comparison includes the normal payout date, fee and amount. An advance requires a specific accepted offer and a named originator, and keeps stablecoin and bank delivery states visible where they matter. Merchants that already accept stablecoins can choose supplier payout on supported routes. The proof of completion is the merchant’s received fiat or authorized supplier settlement.

| Owner | Pilot responsibility | First proof |
| --- | --- | --- |
| Payment processor or marketplace | Borrower distribution, settlement or invoice source, proper assignment and controlled collections | Historical event replay maps net payable amounts to actual collection and correctly handles a dispute |
| Commercial lender or originator | Business verification, eligibility and underwriting, offer, terms, funding commitment, servicing, default policy and disclosures | Written box specifies eligible claims, limits, quote expiry, loss allocation and named source of funds |
| Morpho market lender or curator | Stablecoin liquidity, market identity, collateral terms, oracle and permitted roles | Verified offer for the particular size, maturity, collateral and legal structure, with a route to repay |
| Payout provider and bank | KYB/onboarding, USDC-to-fiat conversion, bank payout and returns | Test/sandbox references tie the funding transaction to expected payout, returned cash and an idempotent recovery |
| n-payment | Model stablecoin rail identity, authorized transfer and receipt. The inspected Morpho Blue research adapter reads Ethereum and Base position context. Business off-ramping is an integration boundary in this proposal. | A Base receipt yields a single settlement record and a wrong token or chain is rejected |
| HyperMove | Read-only cash quote and status endpoint. Present gross principal, fees, net fiat, dates, stage, and terms source | The tool treats a conditional quote and bank credit as different states. It returns stale/pending outcomes without submitting a draw |
| OpenX and openx-rollover | Credit/cash statement and variable-versus-fixed comparison. openx-rollover already exposes a decision-context service boundary | Compare the same principal, destination currency and date across offers. Report collateral price risk and verified source of repayment |

Sources for existing code context are the checked-out n-payment `src/research/adapters/morpho.ts` and openx-rollover `src/lib/service.ts`, plus the workspace's [November 24 product and dependency review](../../all-defi-protocol/2026-11-24-daily/03-build-with-products.md). Cash quote and merchant originator integrations are proposed.

## Tests that decide whether to build

1. **Replay prior settlements.** With permission, use anonymized historical data from one processor. Compare advance-request date, net cash amount, arrival time, net settlement and reversal events against standard and instant payout on the same receivable. Record lines that fail due to data quality, rights, cash arrival or adverse economics. The primary metric is hours or days of usable cash gained.
2. **Validate the cash loop on a fixture.** Start with a Base USDC collateral-backed quote and an approved USD provider sandbox. Reconcile quote, payout, receipt and repayment when everything works. Repeat with an expired quote, short allocation, failed bank payout, return, stale oracle and partial repayment. Use an example without bank gate access to exercise the ineligible outcome.
3. **Design an originator-backed advance.** Select one settlement provider or marketplace, one funded lender, one legal jurisdiction, one payout rail and one receivable type. Confirm net amount, assignment or collateral rights, who collects and the independent record tying the bank settlement to repayment. Include borrower recourse, property rights, reserves, qualifying amounts, and who covers missed or reversed payments.
4. **Compare contribution and losses.** For each cohort, estimate funding cost, payment conversion, fiat fees, servicing, fraud and credit losses. Use the processor’s normal settlement and existing financing as the comparator. Track cash-delivery success, advance fill rate, gross and net recoveries, bank returns, time to repay and repeat use. A first pricing model can test a processor-paid servicing or software fee and keeps lending economics visible. Revenue and usage are hypotheses.

**Pass condition.** The partner can prove a tighter cash cycle or better net cost, control repayment, offer a funded draw with verifiable terms, and reconcile both paths through failure. Evidence of asset-backed crypto loans is enough to test rail integration. A live merchant credit launch requires its own origination, receivable and cash delivery evidence.
