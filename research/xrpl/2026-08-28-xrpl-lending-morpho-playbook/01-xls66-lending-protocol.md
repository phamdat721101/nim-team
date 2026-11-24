# 01 — XLS-0066 Lending Protocol, deep spec

**Source:** `XRPLF/XRPL-Standards/XLS-0066-lending-protocol/README.md` (Draft, updated 2026-01-14, authors Vytautas Vito Tumas + Aanchal Malhotra, requires XLS-0065 + XLS-0064, implementation PR `rippled#5270`, proposal-from discussion #190).

## 1. The thesis in one line

> *"XRP Ledger-native protocol for issuing uncollateralized, fixed-term loans using pooled funds, enabling on-chain credit origination."*

The design is a **credit protocol**, not a collateralized money market. It decentralizes credit origination the way XRPL decentralizes payments: peers extend credit to each other off an on-ledger loan book, with pooled liquidity and a loss-buffer so the network can price and bear defaults.

## 2. Why "credit", not "DeFi collateral lending"

XLS-0066's own abstract frames DeFi lending as "peer-to-peer without banks, fostering financial inclusion, transparency, efficiency." But the concrete model it ships is closer to **on-chain private credit / securitized lending** than to Aave-style over-collateralization:

- **Uncollateralized, fixed-term markets** as a first-class primitive (credit decision, not LTV).
- **Pooled loan funds** (a "LoanBroker" pool) so multiple lenders contribute to one credit line.
- **First-loss capital ("Cover")** so a pool always has skin-in-the-game to absorb the first defaults.
- **Loan terms on a loan book** (principal, interest-in-arrears, maturity) rather than instantaneous variable-rate borrow.

This is the exact axis that makes a **Morpho mindset** mapping interesting: Morpho is a neutral *collateralized* markets base; XLS-0066 is a neutral(ish) *credit* base.

## 3. Core objects

| Object | What it is | Notes from spec |
|---|---|---|
| **LoanBroker** | A **pseudo-account** that holds pooled loan funds + first-loss cover for a given loan asset | Identified by `LoanBrokerID` (HASH256); created/controlled by the loan **Issuer** |
| **Vault** | The Single-Asset Vault (XLS-0065) that backs the pool / collateral | `LoanBroker.VaultID` points at the backing vault; `Vault.Asset` is XRP, an IOU, or an MPT |
| **Cover (First-Loss Capital)** | Deposited first-loss capital that absorbs defaults before lenders | Spent via `LoanBrokerCoverWithdraw`; clawed back via `LoanBrokerCoverClawback` |
| **Loans** | The loan-book entries (fixed-term, interest-in-arrears) | Created/issu'd by the borrowing flow; owner + term + amortization |
| **Pseudo-accounts** | XLS-0064 primitive that lets protocol logic own a ledger identity without a real key | Each LoanBroker/Vault gets a pseudo-account whose balances are managed by transactions |

## 4. Represented transaction surface (from the spec's §3.x)

The spec details pseudo-account-managed transactions around the CreditPool ("LoanBroker"):

- **LoanBrokerCoverWithdraw** — lets a caller pull first-loss capital out of a LoanBroker pool. `Amount` moves the RippleState/MPToken balance between the submitter (or Destination) account and the **Issuer** pseudo-account. Example JSON shown with `LoanBrokerID`, `Amount {currency, issuer, value}`, `Fee`, `Sequence`.
- **LoanBrokerCoverClawback** — the **Issuer** of the loan asset can claw back first-loss capital, up to the *minimum cover* required for current loans (i.e. protection can only be reduced to a floor dictated by outstanding debt). Uses `LoanBroker.DebtTotal` and `LoanBroker.CoverRateMinimum`.

These two are the risk-settings: **CoverRateMinimum** (a configurable minimum loss-buffer rate) and **DebtTotal** (outstanding credit). That is the "cover ratio" knobs that a permissionless market layer would let each market issuer set.

## 5. Conservative, honest calibration

- XLS-0066 is a **Draft**: fields + transaction set are real per the current spec file, but will iterate in review, validators, and the `rippled#5270` implementation PR.
- Our daily research tracks **Lending Protocol validator support at >37%** (Aug 11) heading to the 80% activation bar — a recent, independently-monitored number, not a guarantee.
- What we can rely on *right now*: the object model (LoanBroker / Vault / Cover / pseudo-accounts) and the credit-vs-collateral framing. The exact RPC/tx names may shift.

## 6. Why this matters for the Morpho play

The "best lending solution on XRPL" can't just clone Morpho verbatim, because the native primitive is **credit**, not over-collateralized markets. The Morpho *mindset* (thin neutral base + permissionless/isolated markets + external risk curation) fits perfectly as a **layer over XLS-0066/0065**: each asset issuer spins up their own Vault + LoanBroker + Cover with *their* risk decisions (cover rate, term, interest), and the protocol itself (or an intermediary SDK like n-payment) stays neutral and permissionless.