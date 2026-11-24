# Receivables, unit economics and failure modes

## Cash flow for a merchant without crypto collateral

1. **Create the receivable.** A processor confirms completed sales awaiting settlement, or an originator validates an accepted invoice for goods already delivered. Use the net eligible amount after fees, reserves, refunds and disputes. Record source, currency, obligor, expected collection date and priority. Keep customer-level transaction data offchain.
2. **Secure collections.** Establish which legal entity owns the claim and whether it can assign or pledge it. Document account control or an enforceable payment direction, existing liens, exceptions, and how the originator checks for duplicate pledges across networks and offchain registries. A unique token ID catches duplicates inside one registry. Control and diligence address competing claims elsewhere.
3. **Price and disburse.** An originator or platform agrees a conservative advance, short maturity, buffer before due date where appropriate, and return/default rules. A named lender or curator supplies the USDC at an exact amount and fixed term. The authorized treasury or off-ramp pays fiat to the verified merchant. The identified borrower can be the processor or funding vehicle under a separate merchant advance agreement.
4. **Reconcile and repay first.** The processor or debtor sends payment into the agreed collection account. The servicer keeps valid reserves as contracted, converts or net-settles the repayment amount through the approved corridor, repays the outstanding loan, releases the lien when appropriate, and distributes any remaining amount to the merchant. Record principal, fees, residual and evidence for each leg.
5. **Resolve exceptions.** Define chargebacks and disputes, misdirected payments, late collection, shortfalls, FX or stablecoin variance, default servicer, enforcement and first-loss allocation. An attestable ledger record cannot redirect a payment an offchain debtor has sent elsewhere.

Morpho describes the credit design as requiring proof, duplicate-financing controls, repayment priority, permissioning and competitive fixed offers. The steps above apply those ideas to a proposed merchant integration. Requirements for assignment, perfection, operating licenses and disclosures depend on jurisdiction, role and financing form. New York's commercial financing disclosure rules illustrate why a technical costs display and formal disclosures need separate review. [Morpho design](https://morpho.org/blog/bringing-receivable-backed-credit-markets-onchain) · [Credora risk analysis](https://www.credora.network/blog/posts/receivables-on-morpho-midnight-who-checks-the-book/) · [New York DFS rule](https://www.dfs.ny.gov/industry_guidance/regulations/final_financial_services/rf_finservices_23nycrr600_text)

## Two worked USD examples

These are hypothetical terms. Both assume one draw, one final repayment, USDC at $1, simple ACT/365 term cost, fees deducted at disbursement, no FX and no repayment-side fees. The model shows the difference between annualized loan pricing and the total dollars the borrower pays.

| Line item | Crypto-backed inventory draw | Verified B2B invoice advance |
| --- | ---: | ---: |
| Eligible collateral or face value | $62,500 cbBTC | $40,000 net eligible invoice |
| Advance factor | 40% opening LTV | 70% advance |
| Gross principal | $25,000.00 | $28,000.00 |
| Illustrative annual financing rate | 8% | 9% |
| Term | 45 days | 30 days |
| Term financing cost | $246.58 | $207.12 |
| Disbursement fees | $62.50 conversion + $15 payout | $70 fees + $15 payout |
| Net cash to merchant | $24,922.50 | $27,915.00 |
| Total repayment | $25,246.58 | $28,207.12 |
| All-in financing cost | $324.08 | $292.12 |
| Term cost as a share of net cash | 1.30% | 1.05% |
| Simple annualized cash cost | 10.55% | 12.73% |

Use term financing cost = gross principal × annual rate × days / 365. Net cash = gross principal minus disbursement charges. Total cash cost = repayment minus net cash. Simple annualized cash cost multiplies the term cost ratio by 365 / days. A regulatory APR calculation uses the applicable disclosure methodology.

**Crypto collateral stress.** With a fully accrued $25,246.58 debt and an illustrative market LLTV of 86%, the liquidation boundary is about **$29,356.49** of collateral, before price-feed, execution and penalty effects. A 40% drop from $62,500 would bring collateral to $37,500 and LTV to 67.32%. A 55% drop would put LTV at 89.77%. A fixed-rate loan can also become liquidatable at maturity if unpaid irrespective of collateral health. Compare the amount and risk of unlocking cash with the business's repayment capacity and cost of selling a portion of the asset. [Blue liquidation](https://docs.morpho.org/learn/concepts/blue/liquidation/) · [Midnight liquidation](https://docs.morpho.org/learn/concepts/midnight/liquidation/)

**Invoice waterfall.** If the controlled account collects the full $40,000, use $28,207.12 to clear the advance and release $11,792.88 to the merchant, assuming no additional reserves or fees. If net collections are $25,000, the $3,207.12 gap hits the source agreed in the contract, such as a funded reserve, recourse or lender loss. Where fiat collections are converted into USDC, the quote and available balances must also cover conversion costs and timing. Never assume the waterfall can spend cash the platform does not control.

**Short payout economics.** At an illustrative 10% annual rate, two days on $25,000 costs $13.70 in interest. Adding $15 in fixed fees takes the total to at least $28.70 or 0.115% of gross principal before credit losses, conversion and servicing. With an ACH leg that may take 1–3 business days, nominal onchain execution speed has little value for an ordinary two-day payout gap. Compare the date cash is actually usable with the existing standard and instant payout. For a processor funding many advances, netting can reduce repeated transfer costs, subject to the provider’s agreement and custody model. [ACH timing](https://help.coinbase.com/en-sg/coinbase/trading-and-funding/coinbase-business/ach-coinbase-business) · [Instant payout timing and eligibility](https://docs.stripe.com/payouts/instant-payouts)

## Where risk sits

| Failure | Practical control and test |
| --- | --- |
| False, duplicated or ineligible receivable | Dedupe by financing claim and settlement identifier. Check source data, assignment and prior liens outside the chain. Reject a second draw on the same net receivable. |
| Refund, chargeback, delayed payment or concentration | Underwrite net collectable amounts, apply aging and concentration caps, and run a shortfall waterfall. Compare actual collections with the amount and date in the original quote. |
| Loan fills but fiat fails or is returned | Hold a pending payout state and reconcile amount and references. Define the owner of the stranded balance and get authorization to reissue or repay. Test duplicate and out-of-order provider events. |
| LTV breach, stale oracle, fixed maturity or unavailable funding | Revalidate quotes and collateral health before acceptance. Size below modelled stress, forecast cash repayment using business days, and treat refinancing as conditional. |
| Stablecoin depeg, FX risk, bank cutoffs or payout review | Show net proceeds in the business’s currency with expiration and a bank delivery range. Model the return route, its fees, remedial support and early repayment balance. |
| Originator, servicer or funding venue fails | Assign ownership of receivables and collection account rights. Define backup servicing, who bears loss, restrictions on money movement, and which legal entity faces the customer. |
