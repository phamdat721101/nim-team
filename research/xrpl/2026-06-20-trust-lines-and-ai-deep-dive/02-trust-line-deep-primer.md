# 02 · Trust Lines on XRPL — Deep Technical Primer

> What a trust line is, how it works, why it exists, and how it differs from the EVM ERC-20 model. Source: `xrpl.org/docs/concepts/tokens/fungible-tokens/trust-line-tokens` + `xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/ripplestate` + n-payment source code.

## 2.1 The cardinal rule

> *"You cannot cause someone else to hold a token they don't want."* — `xrpl.org/docs/concepts/tokens/fungible-tokens/`

This is **the inverse of the EVM ERC-20 model**.

### EVM ERC-20 (push model)
On Ethereum, anyone can call `transfer(yourAddr, 1_000_000_000)` against any ERC-20 contract, and now you "hold" 1 billion of their scam token whether you asked for it or not. Your wallet's UI displays it. Your transaction history is polluted with it. Refusing is impossible at the protocol layer; only off-chain "spam filters" save you.

### XRPL (opt-in pull model)
The recipient must first **explicitly create a trust line** before any non-XRP token can land in their account. No trust line, no incoming token. **Period.** This is enforced at the protocol layer, not by tooling.

The trade-off: every token-receiving account must do an active opt-in step. The win: **zero unsolicited tokens, ever**.

## 2.2 The ledger object — `RippleState`

A trust line is a `RippleState` entry in the XRPL ledger. **One shared object per pair of accounts per currency** (not two — the two accounts share state).

Schema (simplified):

```
RippleState {
  LowLimit:    { currency, issuer, value }    // limit set by Low account (canonical-sorted addresses)
  HighLimit:   { currency, issuer, value }    // limit set by High account
  Balance:     { currency, issuer, value }    // signed; positive = LowAccount holds, negative = High holds
  Flags:       0x00010000                     // bitmask
  LowNode:     0
  HighNode:    0
  PreviousTxnID: ...                          // tx that last modified
  PreviousTxnLgrSeq: ...
}
```

Three load-bearing facts:

1. **Limit is per-side** — each account independently sets the max it'll hold. The two limits can differ.
2. **Balance is one shared signed integer** — viewed from low-account perspective. If LowAccount holds 100 RLUSD, Balance is +100; if HighAccount holds 100, Balance is -100.
3. **A trust line in fully-default state is auto-deleted** — no balance, no non-zero limit, no non-default flags → ledger removes the RippleState object → 0.2 XRP reserve released.

**Why the canonical sort (Low/High)?** XRPL sorts the two account addresses lexicographically before constructing the ledger object key. This guarantees there's exactly one RippleState per (account_a, account_b, currency) regardless of order — no race conditions, no duplicate state.

## 2.3 The `TrustSet` transaction

The only way to create / modify / close a trust line is the `TrustSet` transaction.

Anatomy:

```json
{
  "TransactionType": "TrustSet",
  "Account": "rUserAddress...",
  "LimitAmount": {
    "currency": "RLUSD",
    "issuer": "rMxC9aujH92Aqgw99cGmqwEZQA9pPpRrer",
    "value": "1000"
  },
  "Flags": 131072,
  "Fee": "12",
  "Sequence": 42
}
```

Field walkthrough:
- **`Account`**: who is creating/modifying the trust line. Their wallet.
- **`LimitAmount.currency`**: 3-letter ISO-style code OR 40-character hex for non-standard codes (e.g., FUZZY = `4655...`).
- **`LimitAmount.issuer`**: the counterparty account (the issuer of the IOU).
- **`LimitAmount.value`**: max units of `currency` the `Account` is willing to hold from `issuer`. **Set to 0 to close the trust line** (will auto-delete if balance is also 0).
- **`Flags`**: bitmask combining `tfSetNoRipple` (0x20000) / `tfSetfAuth` (0x10000) / `tfSetFreeze` (0x100000) / etc.

**Idempotency rule**: re-submitting `TrustSet` with same params is a no-op. **Submit blindly, agents should rely on this.** (Our n-payment SDK does — see `src/xrpl/payments.ts:25`.)

## 2.4 The 4 critical flags

| Flag | Value | Effect | Set by |
|---|---|---|---|
| **`tfSetNoRipple`** | 0x00020000 | Blocks rippling — this trust line cannot be a pass-through hop in a cross-currency XRPL DEX route. **MUST be set on every individual user trust line.** | holder (user) |
| **`asfDefaultRipple`** | account flag | When issuer enables this on their own account, ALL incoming holder trust lines default to "ripple-allowed." Inverse of the above. | issuer |
| **`tfSetfAuth`** | 0x00010000 | Issuer-side authorization for the holder. Only takes effect when issuer has `asfRequireAuth` set. | issuer |
| **`asfRequireAuth`** | account flag | Issuer requires explicit per-line authorization before the line can hold any balance. Used for KYA/regulated tokens (e.g., permissioned RLUSD, future MPT-equivalent rollouts). | issuer (one-time) |
| **`tfSetFreeze`** | 0x00100000 | Issuer freezes a specific trust line. Holder can't spend; can still receive; can return to issuer. **Global Freeze** is a separate account flag for emergency-mode-all-holders. | issuer |

### NoRipple — the silent footgun

**The default is ripple-allowed.** Without `tfSetNoRipple`, your trust line can be used by the XRPL DEX as a pass-through liquidity hop. Concretely: someone could route a payment Alice→YouTrustLine(USD)→Bob, and your USD balance changes (transitively zero net change but counterparty moves through your line).

For users this is unwanted (silent counterparty risk). For issuers it's necessary (they want their tokens to be liquid in the DEX).

**Convention**: holders set NoRipple on every trust line; issuers enable `asfDefaultRipple` so they don't have to ask each new holder to manually un-set. Per `xrpl.org/docs/concepts/tokens/fungible-tokens/stablecoins/configuration`:

> *"Before asking customers to create trust lines to its issuing address, an issuer should enable the Default Ripple flag on that address. Otherwise, the issuer must individually disable the No Ripple flag for each trust line that other addresses have created."*

This is **the #1 stablecoin issuer mistake** — and a perfect AI-as-DevRel target (see `04-eight-ai-applications.md` §4.6).

### RequireAuth — the compliance gate

Used by regulated stablecoins / permissioned tokens. Two-step ceremony:

1. **Holder** submits TrustSet for the token (creates the RippleState in unauthorized state — balance 0, no transfers in)
2. **Issuer** submits TrustSet with `tfSetfAuth` referencing the holder (sets the authorized flag → holder can now receive balance)

Until step 2, the holder's trust line exists but is unusable. **AI auth bots automate both sides** (see §04 verb #4).

### Freeze — compliance-grade rug pull avoidance

Issuer can freeze any individual holder's trust line. Frozen holder:
- Cannot send the held tokens to anyone
- Can still receive (e.g., if issuer wants to refund)
- Can send tokens back to the issuer (always allowed, even when frozen)

Used for: sanctioned addresses, reported-stolen funds, compliance investigations. **Also sometimes triggers buyer panic** — AI freeze monitors detect early (see §04 verb #5).

## 2.5 The 0.2 XRP reserve — economics

From `dcentwallet.com` Jun 19 + `xrpl.org/docs/concepts/tokens/fungible-tokens/authorized-trust-lines`:

```
Account base reserve:        1 XRP   (just for the account to exist on-chain)
Per-trust-line reserve:    0.2 XRP   (each open trust line locks this)
First-2-line waiver:           ✓     (new accounts: first 2 trust lines free)
```

**Practical implications:**
- A wallet with 30 open trust lines locks **6 XRP (~$7)** of reserve permanently
- Closing an unused trust line releases the 0.2 XRP back to spendable balance
- The waiver helps onboarding but exhausts after 2 lines

**Schwartz's design rationale**: the reserve prevents spam (you can't create 1M trust lines to bloat the ledger). It's a proof-of-stake-like cost. The cost is small enough to not block legitimate users but large enough to deter ledger-spam attacks.

**AI agent application**: trust-line garbage collection (§04 verb #8). At scale, an agent reclaiming 5 unused trust lines × 30 wallets = 30 XRP recovered.

## 2.6 The `account_lines` reverse query

Clients enumerate all active trust lines for an account via the WebSocket / RPC command:

```json
{
  "command": "account_lines",
  "account": "rUserAddress...",
  "ledger_index": "validated"
}
```

Response shape:

```json
{
  "result": {
    "account": "rUserAddress...",
    "lines": [
      {
        "account": "rIssuerAddress...",
        "balance": "150.123",
        "currency": "RLUSD",
        "limit": "1000",
        "limit_peer": "0",
        "no_ripple": true,
        "no_ripple_peer": false,
        "authorized": true,
        "freeze": false,
        "quality_in": 0,
        "quality_out": 0
      },
      ...
    ]
  }
}
```

**This is the primary read surface for any AI agent that needs to reason about an account's token holdings.** Every one of the 8 AI verbs in §04 uses `account_lines` as input.

n-payment uses this exact pattern in `src/xrpl/payments.ts:34`:

```ts
const lines = await client.request({ command: 'account_lines', account: address });
const exists = lines.result.lines?.some(
  (l) => l.account === opts.issuer && l.currency === (opts.currency ?? 'USD'),
);
```

## 2.7 Trust-line tokens vs MPT — the new fork (XLS-33)

XRPL mainnet activated XLS-33 Multi-Purpose Tokens on **Oct 1 2025 13:12 UTC** with 28/38 validator approvals. MPT is the modern alternative to trust-line tokens — and they coexist.

### Comparison matrix

| Property | Trust-line tokens (original) | MPT (XLS-33, mainnet Oct 2025) |
|---|---|---|
| Opt-in mechanism | TrustSet → RippleState | None — protocol-level (issuer issues to anyone) |
| Reserve cost | 0.2 XRP per line per holder | None |
| Issuer controls | Freeze, RequireAuth, DefaultRipple | CanLock, CanClawback, transfer-fee 0–50%, supply cap, TLN |
| On-chain JSON metadata | None (off-chain) | XLS-89: 1024-byte budget on-chain |
| Cross-currency routing (rippling) | ✓ Yes | ✗ No |
| Issuance ID format | currency code + issuer (compound) | 192-bit MPTokenIssuanceID (single) |
| Use case fit | RLUSD, USDC-bridged, DEX trading, cross-currency | RWA tokenization, compliance-heavy, KYC-permissioned |
| n-payment support | ✓ v0.22 (RLUSD via Wormhole NTT) | ✓ v0.26 ship Sep 7 (vault.ts already returns MPTokenIssuanceID) |

### When to use which?

Per Schwartz's Jun 17 Swell framing (*payments + tokenization + DeFi + interoperability + AI*):

- **Payments** (cross-currency, DEX routing) → trust lines (rippling required)
- **Stablecoins** (RLUSD, USDC bridges) → trust lines (DEX liquidity matters)
- **RWA tokenization** (T-bills, real-estate, private credit) → MPT (compliance + clawback + on-chain metadata)
- **Permissioned tokens** (regulated security tokens) → MPT (Permissioned Domains / KYA)
- **Vault shares** (XLS-65) → MPT (n-payment vault.ts already returns MPTokenIssuanceID)

For AI agents, this means: **before opening a trust line, AI should check if the same value can be acquired via MPT** (no reserve, simpler UX). Only fall back to trust line when DEX routing or rippling is required. See §04 bonus verb #9 (MPT migration assistant).

## 2.8 Quality In / Quality Out — the demurrage primitive

Each trust line has two optional fields:

```
QualityIn:  ratio of incoming balances per 1B units
QualityOut: ratio of outgoing balances per 1B units
```

A QualityIn of 990,000,000 means: every 1.0 incoming token is recorded as 0.99 in the ledger (1% goes... where? Vapor — it's a "soft burn" mechanism for issuers wanting demurrage / inflation-adjusted balances).

Default value 0 = treat at face value (no quality adjustment). Used rarely in practice but supports use cases like "this token represents 1 ounce of gold but we want a 0.1% annual storage fee."

Per `xrpl.org/trustset.html`:

> *"Value incoming balances on this trust line at the ratio of this number per 1,000,000,000 units. A value of 0 is shorthand for treating balances at face value."*

For AI agents: rare to set, but worth detecting. If issuer has non-default `QualityIn`, agent should warn user (effective balance will differ from displayed balance).

## 2.9 Why this exists — design rationale

XRPL launched 2012, 5+ years before Ethereum's ERC-20 spec. The XRPL trust-line model is the **first formal "opt-in token" primitive** in any major chain. Schwartz's design rationale (per multiple historical posts):

1. **Spam prevention**: opt-in by default means scammers can't pollute wallets
2. **Issuer-holder relationship is bilateral**: matches the IOU semantics it represents (Alice owes Bob X currency Y) — symmetric, both parties consent
3. **Cross-currency routing requires opt-in**: trust lines form a graph the DEX routes through; nodes that don't want to be in the graph stay out
4. **Compliance-ready by default**: Freeze + RequireAuth ship in the protocol; no need for ERC-20 extensions

The trade-off: UX cliff. Every token-receiving wallet must execute `TrustSet` per token, paying 0.2 XRP per line. **This is exactly the cliff AI agents flatten.**

## 2.10 Quick reference — n-payment's working trust-line code

For implementation reference (full deep-dive in `05-n-payment-source-anchor.md`):

```ts
// src/xrpl/payments.ts:25 — idempotent ensureTrustLine
export async function ensureTrustLine(connection, wallet, opts) {
  const lines = await client.request({ command: 'account_lines', account: address });
  if (lines.result.lines?.some((l) => l.account === opts.issuer && l.currency === opts.currency)) {
    return null;  // already exists, no-op
  }
  return submitTrustSet({
    Account: address,
    LimitAmount: { currency: opts.currency, issuer: opts.issuer, value: opts.limit },
  });
}
```

Three properties to internalize:
1. **Idempotent** — submit blindly; if exists, returns null (no on-chain tx)
2. **Limit-aware** — `opts.limit` defaults to 1,000,000 (high enough not to bounce most payments)
3. **Currency-aware** — handles both 3-letter codes (e.g., USD) and hex codes (e.g., FUZZY → `46555a5a59000000...`)

## 2.11 Closing — the 5-line summary

If you want to remember the trust line in 5 lines:

1. **Trust line = RippleState ledger object** (1 per account-pair-per-currency, canonical-sorted)
2. **Cardinal rule = "you cannot cause someone else to hold a token they don't want"**
3. **TrustSet** transaction creates / modifies / closes (limit=0 → auto-delete)
4. **4 flags matter**: NoRipple (block rippling) + RequireAuth (issuer-gated) + Freeze (compliance) + DefaultRipple (issuer-side)
5. **0.2 XRP reserve per line** (first 2 free) — economic spam prevention; AI garbage collection reclaims this

Everything else (rippling routing, quality in/out, authorized lines, MPT comparison) is downstream of these 5.
