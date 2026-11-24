# XRPL Lending Protocol — Deep-Dive: Mechanics + What the Tutorial Series Is Actually Teaching

> Source: [`xrpl.org/docs/concepts/tokens/lending-protocol`](https://xrpl.org/docs/concepts/tokens/lending-protocol) +
> paired [`single-asset-vaults`](https://xrpl.org/docs/concepts/tokens/single-asset-vaults) concept page +
> all 6 tutorials under `docs/tutorials/defi/lending/use-the-lending-protocol/`.
> Live-verified against mainnet `feature` RPC, 2026-10-18.

## 1. Live status (verified this session)

| Amendment | enabled | majority |
|---|---|---|
| `SingleAssetVault` | `false` | `None` |
| `LendingProtocol` | `false` | `None` |
| `LendingProtocolV1_1` | `false` | `None` |

All three are **not live on mainnet** and have **never reached the 80% supermajority** (consistent with the morning session's finding, re-confirmed). Everything below describes Devnet-testable, designed-but-not-yet-activated functionality — the tutorials run against `wss://s.devnet.rippletest.net:51233`, not mainnet.

## 2. What the Lending Protocol actually is

The one-sentence version from the docs: **"an XRP Ledger DeFi primitive that enables on-chain, fixed-term, uncollateralized loans using pooled funds from a Single Asset Vault."**

Three load-bearing design choices, stated explicitly by the docs, that define what this is and is NOT:

1. **Uncollateralized, not collateralized.** The current implementation has **no automated on-chain collateral or liquidation management**. It's "credit origination," not a lending-against-collateral system like Aave/Compound. Creditworthiness assessment happens **off-chain** — the protocol doesn't know or enforce anything about why a borrower was approved for a loan; it only enforces the *terms* once a loan exists.
2. **Peer-to-peer, not pooled-anonymous-borrower.** Despite funds being pooled from many depositors, a loan is created by **two specific named parties cosigning a transaction** (loan broker + borrower) — there's no permissionless "anyone can borrow against the pool" flow like a money-market protocol. The loan broker is the underwriter/originator; the borrower is a known counterparty they chose to lend to.
3. **First-loss capital, not insurance.** Defaults are covered first by a configurable buffer the loan broker personally puts up (`CoverAvailable`), which both protects depositors *and* creates a direct financial incentive for the broker to underwrite carefully, since their own capital is first in line to absorb losses. This is a skin-in-the-game mechanism, not a decentralized insurance pool.

## 3. The two-layer architecture (Vault + Lending Protocol)

This is the single most important structural fact, and it's why the docs ship *two* concept pages instead of one: **Single Asset Vaults is a separate, lower-level, general-purpose primitive; the Lending Protocol is one specific consumer built on top of it.**

```
┌─────────────────────────────────────────────────────┐
│  Single Asset Vault (general primitive)             │
│  - aggregates deposits of ONE asset type             │
│  - issues MPT "shares" representing ownership        │
│  - handles deposit/redeem exchange-rate math         │
│  - "The only supported use cases right now are       │
│     asset management and lending markets" (docs)      │
└───────────────────────┬───────────────────────────────┘
                         │ consumed by
┌───────────────────────▼───────────────────────────────┐
│  Lending Protocol (specific consumer)                 │
│  - LoanBroker: creates/manages loans against a vault  │
│  - Loan: the actual fixed-term debt instrument        │
│  - adds its OWN accounting layer on top of the vault's │
│    (DebtTotal, CoverAvailable, interest rates, fees)   │
└─────────────────────────────────────────────────────────┘
```

**Why this matters for anyone building on it**: the vault doesn't know it's being used for lending. It just tracks `AssetsTotal`/`AssetsAvailable` and issues/burns shares. All of the *lending-specific* state (debt, interest, fees, cover, grace periods) lives in a separate `LoanBroker` ledger entry and per-loan `Loan` entries that sit *beside* the vault, reading and writing its balance. This is a deliberate separation of concerns — the docs explicitly flag that vaults are reusable for other things ("Aggregators," "Yield-bearing tokens," "Asset management") even though lending is the only one actually shipped today.

### Pseudo-accounts: the mechanism that makes this work on an account-based ledger

XRPL is account-based, not contract-based — a `Vault` or `LoanBroker` ledger entry can't directly *hold* assets the way a smart contract's internal state can. So each gets a **pseudo-account**: a special account that exists solely to hold assets and (for the vault) issue shares, and which **cannot receive funds via a normal transaction or send transactions on its own**. This is the quiet, clever piece of plumbing that lets a "protocol" exist on a ledger whose fundamental unit is still just accounts and balances.

### Vault shares are real, tradeable MPTs

Every vault issues its shares as an actual on-ledger **MPT** (Multi-Purpose Token) from the pseudo-account. This has a non-obvious consequence: vault shares are **first-class, transferable assets** (if configured that way) — a depositor can send their shares to someone else via a normal `Payment` transaction, and that transfer is subject to all the same compliance machinery (freezes, permissioned domains, credentials) as the underlying asset. Shares can also be yield-bearing: if the vault earns interest, each share's *redemption value* rises without the share count changing — a classic ERC-4626-style vault-share accounting pattern, native to XRPL.

## 4. The three parties and the full loan lifecycle

| Party | Role |
|---|---|
| **Loan Broker** | Creates vaults, creates and manages loans, posts first-loss capital, collects fees |
| **Depositor** | Deposits assets into the vault, receives shares, earns yield if the pool performs |
| **Borrower** | Cosigns a loan, receives principal, makes scheduled repayments |

The full lifecycle, exactly as the docs state it:

1. Loan broker creates a vault (`VaultCreate`).
2. Depositors add assets (`VaultDeposit`), receiving shares in return.
3. *(Optional)* Loan broker deposits first-loss capital (`LoanBrokerCoverDeposit`) into their own pseudo-account-held buffer.
4. Loan broker **and** borrower cosign a `LoanSet` transaction defining the loan's terms; principal is transferred to the borrower.
5. If a payment is missed, the loan enters a grace period; once that expires, the broker *may* default it (`LoanManage` with `tfLoanDefault`).
6. The loan is deleted (`LoanDelete`) once matured or defaulted.
7. *(Optional)* Broker withdraws remaining first-loss capital (`LoanBrokerCoverWithdraw`).
8. Once all loans are gone, broker deletes the `LoanBroker` entry, then the `Vault` entry.

## 5. The accounting mechanics (the genuinely non-obvious parts)

### 5.1 First-loss capital — worked example, verified against the docs' own numbers

Three parameters: `CoverAvailable` (actual buffer deposited), `CoverRateMinimum` (% of debt that must be covered), `CoverRateLiquidation` (max % of the *required* cover that actually gets used per default). The docs' own worked example, independently re-checked:

```
DebtTotal = 1,090 · CoverRateMinimum = 10% · CoverRateLiquidation = 10%
Default amount = 1,000 principal + 90 interest = 1,090

DefaultCovered = min((DebtTotal × CoverRateMinimum) × CoverRateLiquidation, DefaultAmount)
               = min((1,090 × 0.10) × 0.10, 1,090)
               = min(10.9, 1,090) = 10.9

Loss = DefaultAmount − DefaultCovered = 1,090 − 10.9 = 1,079.1
```

The design-intent reading of this: **first-loss capital is deliberately NOT sized to absorb a single large default in full.** `CoverRateLiquidation` caps how much of the buffer gets drawn down per event (only 10% of the *required* minimum cover, in this example), which means the mechanism's real job is to (a) create skin-in-the-game so the broker underwrites carefully, and (b) take a bite out of losses over many small defaults, not to function as a full default-insurance fund for a single blown-up position. A broker who wants near-complete coverage would have to set `CoverRateLiquidation` much closer to 100% — the protocol gives them the dial, it doesn't pick a safe default for them.

A second, equally important consequence: **once `CoverAvailable` falls below the minimum required, the broker is locked out of issuing new loans, and ALL future fees get redirected into rebuilding the cover** instead of being paid out — an automatic, protocol-enforced "stop digging" circuit breaker tied directly to solvency.

### 5.2 Cash-basis accounting (the `LendingProtocolV1_1` change) — this is the most consequential single design decision in the whole protocol

Before `V1_1`: **instant interest recognition** — the moment a loan originates, the vault's books immediately count the *entire* scheduled interest for the loan's full term as income, even though none of it has been paid yet. If the borrower later stops paying, that phantom income has to be unwound.

After `V1_1`: **cash-basis** — interest only counts when a payment actually delivers it.

Three concrete effects the docs name explicitly:
- Vault share prices track *realized* income only — a freshly-originated loan doesn't instantly mark up the vault's share value on income that hasn't arrived yet.
- Losses on default are smaller in cash-basis terms, since there's no phantom interest income to also write off — only the actual unpaid principal is at risk in the loss calculation.
- Because `DebtTotal`/`DebtMaximum` only count realized amounts (not all scheduled future interest), a broker can issue **more** loans against the same vault under cash-basis accounting than under instant-recognition, for the same risk tolerance.

**And a quiet but important detail**: which accounting model a vault uses is **locked in permanently at creation time**, determined solely by whether `LendingProtocolV1_1` happens to be active at that moment — there's no migration path, no toggle, no "upgrade an old vault to cash-basis." This is a one-way fork in protocol history baked into every vault's immutable identity.

### 5.3 Closed-ended vaults — the other `V1_1` addition, and why it exists specifically for lending

An **open-ended** vault lets depositors deposit/withdraw whenever they want — fine for general asset management, bad for lending, because a depositor yanking funds mid-loan would break the pool's ability to honor outstanding loan commitments. `V1_1` introduces **closed-ended** vaults with three fixed, immutable-once-set phases:

1. **Subscription** — fundraising window, free deposit/withdraw.
2. **Investment** — lockup; assets are now committed to loans; `VaultDeposit`/`VaultWithdraw` both disabled.
3. **Redemption** — wind-down; loans have matured/repaid, no new loans, depositors withdraw their share of proceeds.

The genuinely clever design choice: **`LendingProtocolV1_1` restricts ALL new loans to closed-ended vaults only.** Open-ended vaults become lending-incompatible going forward (though — per the permission table in the docs — existing *loan-related* transactions on an open-ended vault's pre-existing loans still work; only *new* `LoanBrokerSet` is blocked. This is explicitly a backward-compatibility carve-out for loans that were created in the pre-`V1_1` window, not a signal that open-ended lending is a supported ongoing pattern.)

Why this matters architecturally: the whole point of a fixed, public, immutable phase schedule is that **every party — depositor, broker, borrower — can independently verify, before depositing a single unit, exactly when the lockup starts and ends.** That's a trust-minimization property you cannot get from an open-ended pool with discretionary broker-controlled withdrawal gates.

### 5.4 The deposit/redeem exchange-rate math and the "unrealized loss" attack it exists to prevent

The vault tracks a value called `LossUnrealized` — losses that have happened economically but haven't been formally crystallized on-chain yet (e.g., a loan that's gone impaired but not yet defaulted). This matters because of a real, specific attack the docs walk through explicitly:

> A vault worth $1.0M with 1.0M shares has a $900K unrealized loss. The naive exchange rate (ignoring the loss) is still 1.0 — so a new depositor could put in $100K, get 1.0M *new* shares (diluting themselves to look tiny relative to the pool, but actually owning 50% once the loss clears)... and once the loss is formally recognized and the vault's "true" value re-asserts itself, that depositor's $100K deposit is suddenly worth $1.0M.

The fix: **two separate exchange rates**, one for deposits (protects *new* depositors from being diluted into absorbing *pre-existing* losses they didn't cause) and one for withdrawals/redemptions (ensures *existing* shareholders share losses proportionally, calculated off the vault's *actual* current value net of all losses). This is the same economic problem every share-based vault design (ERC-4626 included) has to solve, solved here with native protocol-level bookkeeping rather than leaving it to application-layer code.

### 5.5 Loan payment waterfall — four components, four payment-type classifications

Every payment is decomposed into **Principal / Interest / Fees / ValueChange**, and the protocol classifies the payment itself based on timing + amount + transaction flags into one of:
- **Sequential periodic** — applied to as many complete payment cycles as the amount covers.
- **Overpayment** — anything left over after covering full cycles, applied to principal — but **only if both the `Loan` entry's `lsfLoanOverpayment` flag AND the `LoanPay` transaction's `tfLoanOverpayment` flag are set**; otherwise the excess is silently dropped (the transaction still succeeds — it just doesn't apply the extra).
- **Full early repayment** — the `tfLoanFullPayment` flag plus an amount covering the entire remaining balance including fees.
- **Late payment** — must be for an *exact* calculated total (`periodicPayment + loanServiceFee + latePaymentFee + latePaymentInterest`) — overpayment logic is explicitly disabled on late payments; any excess is ignored, not applied or refunded.

The "excess is ignored, not refunded or applied, and the transaction still succeeds" behavior across multiple scenarios is a repeated, deliberate pattern worth flagging for anyone integrating this: **it is the caller's job to calculate the exact correct amount before submitting**, not the protocol's job to gracefully handle an approximately-right amount. This directly explains why every single tutorial in the series includes an explicit "read the live ledger_entry, compute the exact total, THEN build the transaction" step rather than hardcoding amounts.

## 6. Compliance machinery — built in, not bolted on

Two mechanisms, both operating at the *issuer* level (the entity that issued the underlying asset — e.g., a stablecoin issuer — not the loan broker or vault owner):

- **Clawback**: an issuer can force-redeem shares from a vault depositor's account, converting them back to the underlying asset and sending it directly to the issuer. Capped — the issuer can't claw back the entire buffer; a protocol-enforced minimum (`DebtTotal × CoverRateMinimum`) always stays protected for depositors, even against the issuer's own clawback rights.
- **Freeze / Deep Freeze / Global Freeze**: standard trust-line-token freeze mechanics extend naturally to vault shares and loan payments. A frozen borrower literally cannot make a loan payment (their obligation doesn't disappear — they just mechanically can't pay, and will eventually default), while a frozen loan broker pseudo-account can be blocked from creating new loans without touching existing ones — and a *deep* freeze on the broker's pseudo-account goes further and blocks existing loans from even being *repaid*.

This is the clearest evidence in the whole design that the Lending Protocol is built for **regulated-asset use cases** (stablecoins, tokenized real-world assets) rather than purely permissionless crypto-native lending — an issuer retaining this much unilateral power over a "DeFi" lending pool would be unusual in a fully trustless design, but is exactly the kind of lever a regulated stablecoin issuer or RWA tokenizer needs to retain for compliance.

## 7. What the 6-tutorial series is actually trying to teach

The tutorials are sequenced as a **complete operational playbook for the loan-broker role**, walking through every lifecycle transaction type in the order a real operator would hit them. Reading all six together, the pedagogical arc is:

| # | Tutorial | What it teaches (beyond "here's the API call") |
|---|---|---|
| 1 | **Create a Loan Broker** | How to stand up the broker identity itself (`LoanBrokerSet`) against an already-existing private vault, and that the resulting pseudo-account address is something you must capture and persist — it's not derivable, you get it back from transaction metadata. |
| 2 | **Claw Back First-Loss Capital** | The issuer-compliance path (not in the fetched set this session, but linked from both concept pages — the counterpart to Deposit/Withdraw). |
| 3 | **Deposit and Withdraw First-Loss Capital** | How a broker actually funds and later recovers their skin-in-the-game buffer — the mechanical complement to §5.1's math above. |
| 4 | **Create a Loan** | **The dual-signature cosigning pattern** — this is the tutorial's real teaching point, not the `LoanSet` fields. It explicitly shows: broker signs first → produces a signed-but-incomplete transaction object → that object is handed to the borrower → borrower signs *over* it into a `CounterpartySignature` field → only then is it submittable. This is a genuinely unusual XRPL transaction shape (most transactions have one signer) and the tutorial's structure (steps 4–5 are entirely about signature choreography, not loan terms) makes clear that's the hard part to learn. |
| 5 | **Manage a Loan** | The **impairment → grace period → default** state machine, demonstrated with a deliberately short 60-second grace period so the tutorial can be run start-to-finish without a multi-day wait. Teaches that a broker has an *active, optional* lever (`tfLoanImpair`) to accelerate the default clock the moment they judge a borrower won't pay — they don't have to passively wait out the full missed-payment cycle. |
| 6 | **Pay Off a Loan** | The "read exact current state before acting" discipline from §5.5 — `TotalValueOutstanding + LoanServiceFee`, computed live via `ledger_entry`, not assumed — followed by the full-repayment → `LoanDelete` cleanup sequence, and shows that *either* the broker *or* the borrower can submit the final `LoanDelete`. |

**The series deliberately does NOT teach**: vault creation itself (that's a separate "Use Single Asset Vaults" tutorial track, linked but not fetched this session), borrower-side credit assessment or underwriting logic (explicitly off-chain, out of scope by design), or anything resembling collateral/liquidation (because the current implementation has none).

**The underlying pedagogical thesis, stated plainly**: *this is not a tutorial about "how to build a lending dApp" in the generic DeFi sense — it's a tutorial about how to correctly operate the specific, narrow, compliance-aware uncollateralized-credit-origination primitive XRPL ships natively.* Every tutorial's code reads live on-chain state immediately before building the next transaction (loan status, grace period, exact amount due) rather than trusting cached or assumed values — reinforcing the protocol's own "excess amounts are ignored, not refunded" discipline from §5.5. The signature-choreography emphasis in tutorial #4 and the impair/default state machine in tutorial #5 are the two places genuine complexity lives that a developer couldn't guess from the transaction reference docs alone — which is presumably exactly why those two get the most explanatory prose in the series.

## 8. What this corrects from the morning's (2026-10-18) daily-research session

The morning session's prior-session-carried-forward claim (originally from a July session) that `vault_id`/`lending_pool` "are NOT real rippled sub-field names" and that the real objects need "index-based addressing" is now superseded with the actual field names, confirmed directly from the current docs: the real ledger entries are **`Vault`** and **`LoanBroker`** and **`Loan`**, with real, specific fields including `AssetsTotal`, `AssetsAvailable`, `LossUnrealized`, `DebtTotal`, `DebtMaximum`, `CoverAvailable`, `CoverRateMinimum`, `CoverRateLiquidation`, `TotalValueOutstanding`, `LoanServiceFee`, `NextPaymentDueDate`, `GracePeriod`, and `OutstandingAmount` (on the vault's share MPTokenIssuance). This is a materially more complete and current picture than the prior placeholder finding, and should replace it in any future XRPL session's working memory.

## See also (for build-move follow-up, not pursued this session)

- `docs/use-cases/defi/institutional-credit-facilities` — the business-use-case framing this is built for (the nav labels it "Lending (Open for Voting)").
- `docs/concepts/decentralized-storage/credentials` + `docs/concepts/tokens/decentralized-exchange/permissioned-domains` — the KYC/credential-gating mechanism referenced by private vaults in §3.
- `docs/concepts/accounts/pseudo-accounts` — the general pseudo-account primitive, not lending-specific.
- Halborn's independent security audit of Single Asset Vaults (Feb–Mar 2025), linked from the vault concept page — not fetched this session, flagged as a genuine follow-up if a build decision is ever made against this protocol.
