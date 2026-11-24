# 04 — DeFi workspace and product moves

**Code ground truth:** `defi-workspace/` in this repo. I read only the sections cited.

| Verified dependency | Location | Today |
|---|---|---|
| Token registry type | `mcp-server/src/types.ts:41-49` | XRPL IOU risk is a single `flags.blacklistable: boolean` |
| Registry validation | `mcp-server/src/config/registry.ts:35-40` | Requires `issuer` for `xrpl-iou`. Nothing about issuer policy. |
| RLUSD entry | `config/registries/xrpl_issuers.json` | `blacklistable: true`, `decimals: 15`, `verifiedBy: "docs"`. **No USDC-on-XRPL entry.** |
| XRPL simulation guard | `mcp-server/src/sim/guard.ts:153-177` | Autofills, then rippled `simulate`. Every non-`tesSUCCESS` result becomes one code, `XRPL_SIM_NOT_TESSUCCESS`. |

## Gaps the live data exposes

1. **One boolean cannot express XRPL issuer risk.** RLUSD (clawback, multisig 25/26, dest-tag), USDC (freeze, no clawback, multisig 2/4) and blackholed memecoins (no controls at all) all fit `blacklistable` badly ([03](03-issuer-trust-models.md)).
2. **The RLUSD entry is docs-verified.** It should be probed on chain. The 13 EVM tokens were probed once during M0 ([M0/M1 status](../../all-defi-protocol/2026-11-22-ai-native-defi-workspace-spec/09-m0-m1-implementation-status.md)), but no probe runs at startup today.
3. **`decimals: 15` is a modelling shortcut.** An XRPL IOU has 15 *significant digits* with a floating exponent, not 15 fixed decimals. Converting to fixed-point micro-units must round explicitly.
4. **One failure code hides the cause.** `tecPATH_DRY` (no liquidity), `tecNO_LINE`/`tecNO_AUTH`/`tecFROZEN` (line state) and `tecINSUF_RESERVE_LINE` (reserve) need different responses ([02](02-live-trust-line-activity.md)).
5. **Reserve is not accounted for.** Each line the workspace opens locks 0.2 XRP of treasury, and the ledger does not count it as spend.

## Proposed changes (spec for owner approval; no code changed in this session)

| # | Change | Where | Behaviour |
|---|---|---|---|
| T1 | **`xrplIssuerPolicy` on `xrpl-iou` entries** | `types.ts` `TokenRegistryEntry` (optional field, so EVM entries are unchanged) | `{ defaultRipple, requireAuth, clawback, noFreeze, globalFreeze, requireDestTag, transferFeeBps, keyControl: 'multisig'|'regular'|'master'|'blackholed', signerQuorum? }`. Keep `blacklistable` as derived (`clawback || !noFreeze`) for backward compatibility. |
| T2 | **On-chain issuer probe at startup** | `config/registry.ts` `loadRegistry` (new XRPL-only step; the EVM M0 probe was a one-off and is not in this file) | `account_info` + `signer_lists` for each IOU issuer. **Fail closed** if the live policy differs from the registry. Then set `verifiedBy: 'onchain-probe'`. Add the USDC entry `rGm7WCVp9gb4jZHWTEtGUr4dd74z2XuWhE` with its observed policy. |
| T3 | **Line preflight before any IOU send or receive** | `sim/guard.ts` XRPL path, before `simulate` | Check that the recipient line exists, the limit leaves headroom, the line is not frozen or deep-frozen, the line is authorized if the issuer requires it, and the issuer is not globally frozen. Check the sender has its own line for receipts, and the dest tag when paying an issuer with `RequireDestTag` (RLUSD redemptions). |
| T4 | **Typed failure reasons** | `guard.ts:175` `writeTrace` reason | Map `tec*` to `PATH_DRY` · `LINE_MISSING` · `LINE_FROZEN` · `LINE_UNAUTHORIZED` · `RESERVE_LINE` · `UNFUNDED` · `DEST_TAG`. Keep `XRPL_SIM_NOT_TESSUCCESS` as the fallback, so existing traces stay comparable. |
| T5 | **Reserve ledger** | `control-plane/reconcile` | Book +0.2 XRP locked when a line is created and −0.2 XRP when it is deleted, using the `RippleState` Created/Deleted nodes from the receipt. |
| T6 | **IOU amount handling** | registry and amount conversion | Mark `xrpl-iou` amounts as `significantDigits: 15`. Convert with explicit rounding and reject anything that would lose precision. |

Ordering: T2 needs T1. T3 and T4 can follow independently. The changes keep EVM output byte-identical (WR-05): the new fields are optional and the probe applies only to `xrpl-iou` entries.

## Product moves (Core filter)

| Product | Move | Why the data supports it |
|---|---|---|
| **n-payment (RAIL)** | Before an RLUSD send, call `xrplLinePreflight(recipient, asset)` and return a typed reason (T3/T4 shared logic) | Real line failures are rare, but they are fatal and confusing for agents. The real failures are mostly `tecPATH_DRY`. |
| **HyperMove (pay)** | Paid XRPL endpoints publish the accepted IOU and **its issuer policy** in `.well-known/webmcp.json`, so a calling agent knows whether it is accepting clawback-capable money | Issuer controls differ sharply between RLUSD and USDC |
| **OpenX (hire)** | Settlement in RLUSD on XRPL: the seller-onboarding check confirms the seller has a funded RLUSD line, and the receipt binds currency + issuer + dest tag | Builds on the [Nov 18 JIT-vault rule](../../cross-product/2026-11-18-cross-chain-intent-business/03-xrpl-sui-jit-vault.md): require a valid line and capacity before quoting |
| **Onboarding (use case #4 in [06](../2026-11-24-onchain-liquidity-activity-and-flashloan-mcp/06-ecosystem-use-case-map.md))** | One AllOrNothing Batch: `TrustSet` (with NoRipple) + first `Payment` | 73 of 90 lines are opened empty, a separate step that users abandon |

## Ecosystem contributions (only an owner-approved outward step)

- **An issuer-policy badge** for explorers and wallets: multisig, clawback, freeze or blackholed, from one `account_info` + `signer_lists` call. It is open data and helps users tell RLUSD, USDC and memecoins apart.
- **A trust-line adoption metric that excludes dust**: funded lines above a threshold instead of raw line counts ([03](03-issuer-trust-models.md)).
