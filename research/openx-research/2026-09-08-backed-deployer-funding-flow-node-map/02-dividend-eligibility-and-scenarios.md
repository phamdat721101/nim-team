# Dividend eligibility and scenarios

## Confirmed result

**Confirmed on-chain dividend cash flow: $0.00.** No scanned event was labelled, decoded, or otherwise verified as a dividend, coupon, distribution, or issuer pass-through to this wallet.

This is a statement about evidence, not about the economic design of any individual instrument. The public browser workflow required for issuer-document review could not start because its Playwright browser binary was unavailable. Therefore the report does not assume that xStock or Backed token holders receive, forfeit, or automatically reinvest underlying distributions.

## Dividend calculation required for a real estimate

For each verified instrument `i`:

```text
gross annual distribution_i = token balance_i
                            x verified underlying units per token_i
                            x underlying cash dividend per unit_i
                            x eligible ownership fraction_i
                            x pass-through fraction_i

net annual cash_i = gross annual distribution_i
                  - withholding_i
                  - issuer or servicing fees_i
                  - conversion and transfer costs_i
```

The portfolio estimate is the sum of `net annual cash_i` only for instruments with all six terms evidenced at a declared record date. `eligible ownership fraction` must be zero when the wallet holds issuer treasury inventory rather than beneficial customer assets.

## Scenario framework, not a forecast

| Scenario | Coverage ratio | Pass-through | Dividend conclusion |
| --- | ---: | ---: | --- |
| Evidence-only | Unknown | Unknown | $0 confirmed cash. |
| Treasury inventory | Any | 0% beneficial entitlement | $0 payable to the operator as a user/investor. |
| Full economic pass-through | Verified per token | 100%, after withholding and fees | Use the formula above only after issuer terms and underlying prices are archived. |
| Reinvestment model | Verified per token | Cash may be reinvested into token NAV | Cash dividend can be $0 while token reference value changes; measure NAV/price accrual instead. |

## Why current balances cannot be annualized

- The largest balances consist of many different equity, ETF, bond, commodity, and crypto-reference tokens. Their payout schedules and yields are different.
- Some reference assets pay no dividend; others distribute interest, coupons, or fund income. A token symbol alone cannot identify its legal cash-flow right.
- The wallet is identified as a deployer/operator. Even if an underlying distributes cash, operational inventory could be excluded from the relevant entitlement calculation.
- Current token amounts are snapshots. Dividend entitlement depends on record-date ownership, not the current balance after settlement or rebalancing.

## Minimum evidence package for a numeric estimate

1. Issuer term sheet for each held token: legal issuer, backing asset, conversion/coverage ratio, distribution policy, fees, and restrictions.
2. Record-date balance ledger and evidence that the wallet is an eligible beneficial holder.
3. Underlying corporate-action or fund-distribution notice, including gross amount and currency.
4. Verified on-chain distribution transaction or reconciliation to an off-chain entitlement ledger.
5. Tax and currency conversion treatment.

Until that package exists, presenting an APY, an annual dollar income, or a portfolio dividend yield would be invented precision.
