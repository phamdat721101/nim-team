# 01 — How trust lines work (protocol model, checked against the live amendment state)

Amendment states come from the live `feature` RPC at ledger ~108,531,430, read 2026-11-24. The mechanics are the XRPL protocol rules, and each one is tied to a field we observed in this session.

## The object

A trust line is a **`RippleState` ledger object** between two accounts for one currency code. It is not an address-to-balance entry inside a token contract.

| Field | Meaning |
|---|---|
| `Balance` | Net IOU balance, from the **low** account's perspective (low/high is the order of the account IDs) |
| `LowLimit` / `HighLimit` | How much each side agrees to be owed. The **holder's limit is consent**: no one can send you an IOU you haven't opened a line for. |
| Flags | Per side: `NoRipple`, `Freeze`, `Auth`, `DeepFreeze`, `Reserve` |
| `QualityIn/Out` | Optional per-side valuation adjustment (rare) |

An IOU balance is a **credit claim on the issuer**. The issuer's view is the negative of the holder's (on the issuer side, `account_lines` shows `balance = -holder`). Amounts are XRPL decimals with 15 significant digits, not fixed-decimal integers.

## Lifecycle

| Step | How it happens | Live evidence (1 h sample, [02](02-live-trust-line-activity.md)) |
|---|---|---|
| **Open** | `TrustSet` with a positive limit (empty line) | 73 of 90 new lines |
| Open implicitly | `OfferCreate` that buys an IOU; `AMMDeposit` (LP token); `CheckCash` (`CheckCashMakesTrustLine`) | 16 OfferCreate, 1 AMMDeposit |
| No longer opened implicitly | NFT offers (`fixRemoveNFTokenAutoTrustLine` enabled) | — |
| **Use** | Payments and offers modify the balance | 2,326 Payment + 357 OfferCreate modifications |
| **Close** | Balance 0, limit 0 and default flags → the object is deleted | 31 lines deleted by TrustSet, 11 by Payment, 2 by OfferCreate |
| **Cost** | Each non-default line counts toward the holder's owner reserve, **0.2 XRP** (base reserve 1 XRP) | Closing a line frees the 0.2 XRP, which explains the clean-up churn |

## Rippling

When the issuer has `DefaultRipple` set, balances can **ripple through the issuer**. Holder A pays holder B by debiting A's line and crediting B's line, and the issuer is the middle hop. Without `DefaultRipple`, transfers between holders fail. Holders set **`NoRipple`** on their own side so their balance cannot be used as an intermediate hop between two of their lines in the same currency.

**Live:** RLUSD, USDC and 7 of the top 8 memecoin issuers set `DefaultRipple`. **99.8%** of the RLUSD lines read have holder-side NoRipple. In the hour, 64 of 114 TrustSets set `tfSetNoRipple`, the default in wallets.

## Issuer controls (all enabled on Mainnet now)

| Control | Mechanism | Amendment | Live use |
|---|---|---|---|
| **Authorized lines** | `lsfRequireAuth` + `TrustSet tfSetfAuth`: the issuer must approve each holder | (core), `TrustSetAuth` ✅ | No observed issuer requires auth |
| **Freeze an individual line** | Issuer sets `Freeze` on one line: the holder can only send back to the issuer | (core) | 1 frozen line among the first 10k for both RLUSD and USDC |
| **Global freeze** | `lsfGlobalFreeze` on the issuer | (core) | None |
| **Renounce freeze** | `lsfNoFreeze`, permanent | (core) | None of the observed issuers |
| **Deep freeze** | A frozen holder can **neither send nor receive** | `DeepFreeze` ✅ | The same RLUSD and USDC lines are deep-frozen |
| **Clawback** | Issuer pulls tokens back. `lsfAllowTrustLineClawback` must be set **before** the issuer has any trust lines. | `Clawback` ✅, `AMMClawback` ✅ (from AMM pools too) | **RLUSD has it. USDC on XRPL does not.** |
| **Transfer fee** | `TransferRate` on transfers between holders | (core) | 0% for every observed issuer |
| **Refuse incoming lines** | `lsfDisallowIncomingTrustline` | (core) | — |
| **Credential gating** | Credentials + Permissioned Domains + Permissioned DEX | ✅ ✅ ✅ | Not seen in the sample |

## Other enabled amendments related to trust lines

`fixTrustLinesToSelf` ✅ · `fixEnforceNFTokenTrustline` + `V2` ✅ · `fixAMMClawbackRounding` ✅ · `MPTokensV1` ✅ (the alternative to trust lines) · `DynamicMPT` ❌.

## Trust lines compared with alternatives

| | XRPL trust line (IOU) | XRPL MPT | Flare FXRP (ERC-20) |
|---|---|---|---|
| Holder consent | **Required** (limit) | Required (MPToken object) | None; anyone can send |
| Holder cost | 0.2 XRP per line | 0.2 XRP per MPToken | Gas only |
| Transfers between holders | Rippling through the issuer, path-finding | Direct | Direct |
| Issuer controls | Auth, freeze, deep freeze, clawback, fee | Auth, lock, clawback, fee | Contract-defined |
| On-ledger DEX/AMM | Native | Limited | DEX contracts |
| Adoption seen today | 90 new lines/sampled hour, about 10k+ RLUSD lines | 0 new holders in the earlier window | 55–65 active addresses/h ([05](../2026-11-24-onchain-liquidity-activity-and-flashloan-mcp/05-flare-and-connected-chains.md)) |
