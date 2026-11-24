# 04 — The blueprint: a permissionless, isolated, neutral lending layer for XRPL ("XMRPH" / xLending)

## 0. Position statement

**The best lending solution on XRPL is not another Aave/Compound clone — it is Morpho's *mindset* applied in credit-native form:** a thin, permissionless, isolated market layer built on the XRPL's own lending primitives (XLS-0065 Single-Asset Vaults + XLS-0066 Lending Protocol), where **any asset issuer can create a lending market with their own risk parameters** and the base layer (an authored XLS + the n-payment SDK) stays **neutral, governance-minimized, and composable**.

## 1. The market unit (each market = one isolated credit market)

| Field (per market) | Maps to XRPL primitive | Who decides |
|---|---|---|
| Loan asset (what is lent) | The vault / LoanBroker loan asset (IOU, RLUSD, MPT, XRP) | Market creator (issuer) |
| Custody / collateral backing | Single-Asset Vault (XLS-0065) — vault shares are MPTs | Market creator |
| Cover / first-loss ratio | `CoverRateMinimum` on the LoanBroker (XLS-0066) | Market creator (risk) |
| Interest model & term | Fixed-term / interest-in-arrears on the loan book | Market creator |
| Price / health oracle | Curation layer (XLS-0070 Credentials / third-party oracle) | Curator |
| Who may participate | Permissions via Credentials (XLS-0070) | Market creator |

Because XLS-0065 vaults are **single-asset + isolated by design** and XLS-0066 **LoanBroker/Cover** per-asset, the *isolation* Morpho sells is native — no multi-collateral pooling, no cross-market contagion.

## 2. The base layer we author: "XLS-xmrphlend" (draft scope)

An XLS that:
1. **Defines the "lending-market" as a first-class composed object**: one Vault (0065) + one or more LoanBrokers (0066) + a market manifest (cover rate, interest, term, oracle, credential policy).
2. **Formalizes market-creation as permissionless** (any issuer) with per-market risk, mirroring XLS-0066's "issuer decides" model but systematizing it.
3. **Defines the neutrality invariant**: the base layer must never sweep fees, must never force an oracle/interest, must never re-allocate a market's Cover except the CoverClawback floor already in the spec.
4. **Adds the agentic surface**: a `quote`/`borrow`/`repay` envelope that x402 (one of our authored standards) can call to originate credit autonomously.

> This is the same *standards-authoring* spine as XLS-x402-on-XRPL: the workspace ships standards as its "contribution unit" for XRPLF/Xahau org membership.

## 3. The SDK surface we ship in n-payment (Anchor 1)

Reuse the already-shipped `XrplVaultClient` (returns `sharesMPTId`) and add a thin **lending-market module**:

```ts
createLendingMarket({           // one call, any issuer
  loanAsset,                    // RLUSD | XRP | IOU | MPT
  backing: 'vault',             // Single-Asset Vault (XLS-0065)
  vaultShare: { issue: true },  // mint vault-share MPTs
  cover: { rateMin, seed },     // LoanBroker CoverRateMinimum (XLS-0066)
  terms: { interest, term },    // fixed-term credit
  oracle,                       // market-chosen price/health source
  credentials,                  // XLS-0070 gate (institutional perms)
})
creditQuote(marketId, amount)   // x402-settleable quote
borrow(marketId, amount, cred)  // origination with cover check
```

Design goals: **one call to create a market** (F10 convenience moat), **everything configurable per market** (isolation), **agentic surface** (compose with x402), **no protocol fee capture** (neutral base).

## 4. What it does NOT reinvent

- Not a new ledger / not a sidechain — rides XLS-0065/0066 on XRPL.
- Not a Collateral-LTV clone — keeps XRPL's credit/cover model, adopting Morpho's isolation and neutrality only.
- Not a validator/token — no F13 token claim.

## 5. The composition map (what this unlocks for the product family)

| Primitive we build on | Product it feeds |
|---|---|
| XLS-0065 Vault (shares=MPT) | n-payment (SDK), kinetic? no, hypermove (agent market ops) |
| XLS-0066 LoanBroker + Cover | n-payment lending module, payment-skill Lending tools |
| XLS-0070 Credentials | OpenX FHE underwriting, institutional-permissioned markets |
| x402 (our authored standard) | Agent-originated credit (borrow/repay autonomously) |
| MPT (XLS-0033) | Vault-share tokens, tokenized credit lines |
| Confidential MPT (XLS-0096) | private balances for institutional borrowers |

## 6. Execution order (first 60 days)

1. **W1-2** — n-payment: `createLendingMarket` + `creditQuote` (+unit tests on XRPL Testnet). Reuse `vault.ts`.
2. **W3-4** — Author "XLS-xmrphlend" draft in XRPLF/XRPL-Standards; open a discussion. (Mirrors XLS-x402 process.)
3. **W5-6** — HyperMove WebMCP tools: `market.create`, `loan.quote`, `borrow`.
4. **W7-8** — Credential-gated institutional demo (XLS-0070) for XRPLF/Xahau seat + one rippled-adjacent PR.

## 7. Locked sentence (blueprint)

"The best lending solution on XRPL is to apply the **same mindset as Morpho** — a thin, neutral, permissionless, isolated-market base layer with per-market risk — but in XRPL-native **credit** form: each market is one Single-Asset Vault (XLS-0065) plus one LoanBroker credit pool (XLS-0066) with issuer-chosen Cover, interest, term, oracle, and Credentials; and n-payment's already-shipped XLS-65 vault client (returns MPTokenIssuanceID) becomes the first SDK to spin these markets with a one-call `createLendingMarket`, with a follow-on XLS ('XLS-xmrphlend') authored by us to make the layer neutral and permissionless."