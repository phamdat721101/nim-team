# Prompt Upgrade — 2026-10-21 (v4.66 → v4.67)

## New rule

### Rule #86 — Cross-Layer Authorization-Gap Pattern Tracker

When an independent third-party critique of *any* named XRPL-ecosystem agent-payment product (a wallet, a facilitator, a protocol amendment, a dApp) identifies the same structural gap Rule #80 already tracks for XLS-75 — "a spending limit / amount cap / pre-approval is a fence, not judgment" — log it as **corroborating evidence that the gap is industry-wide and recurring**, not as an isolated new finding scoped only to our own designs. Do not re-derive the argument from scratch each time; cite the prior occurrence and note which layer this new instance applies to (protocol-level permission type, wallet-level spending limit, facilitator-level pre-approval, etc.).

**Trigger case (this session):** an independent builder (ScriptMasterLabs, `@relayos/mcp-paywall`) published a critique of T54's Oct 3 agentic wallet launch arguing its complete authorization stack (spending limits + pre-approval + KYA + Mastercard Verifiable Intent + dispute/chargeback) still has zero per-payment judgment layer — structurally the same "cap ≠ judgment" gap Rule #80 identifies for XLS-75's missing native amount caps, just applied to T54's wallet UX layer instead of the protocol layer.

**Escalation:** Low/informational on each individual occurrence (does not change our build priorities by itself); escalates to Moderate if 3+ independent sources make the same observation about 3+ different products within a 90-day window, suggesting the gap is a recognized market opportunity rather than a one-off critique — at that point it becomes a competitive-positioning signal worth a dedicated session.

## Metric/trend additions

- **RLUSD chain=xrpl supply, 3-session trend tracker**: $1.0598B (Oct 15, approx) → $1.0294B (Oct 18) → $0.9219B (Oct 21). Three consecutive sessions show a declining chain-scoped balance (−$30.4M, then −$107.6M). Track as a running series going forward rather than re-deriving the delta from a single prior session each time; re-evaluate whether the all-chain aggregate shows the same contraction or whether this is XRPL-specific.

## Surface status update

- **Surface #127 (`xrpl-ai.org`)**: promoted from "pending verification" (Oct 18) to "confirmed live via search snippet, full primary fetch still outstanding." The site's own homepage title ("XRPL AI Hub — the live index of agentic payments on the XRP Ledger") was captured via search result, not a direct `web_fetch`. Next session should do a full direct fetch of `xrpl-ai.org` to independently verify the merchant-count/concentration figures it currently displays, rather than continuing to cite the July `techtimes.com` snapshot.

## Correction / hygiene note

- **Path correction**: prior sessions' repo-grep commands referenced `openx-rollover/src` as if it were a path relative to the bd-team workspace. The actual absolute path (confirmed via `_brain/product-state.md`) is `/Users/phamdat/openx/openx-rollover`. Both forms happen to return the same (empty) grep result for the batch/dvp/xls-75 check, so no prior finding changes — but future sessions should use the absolute path from `_brain/product-state.md` directly rather than a remembered relative path.
- **RLUSD issuer address correction**: this session's first `gateway_balances` attempt used an incorrect issuer address and returned an empty result. The correct RLUSD issuer is `rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De` (verified via currency-hex decode to "RLUSD" in the returned obligations). Caught before being reported as a finding — logging the correct address here so future sessions query it directly rather than re-deriving or re-guessing it.

## Daily queries added

- Has `xrpl-ai.org` been directly fetched (not just search-snippet-cited) in the last 7 days? If not, do so.
- Does the RLUSD chain=xrpl supply trend (3-session decline) continue, reverse, or stabilize? Track as a running series.
- Has any third source (beyond the one dev.to post) independently raised the "limit ≠ judgment" critique against a different named XRPL agent-payment product in the last 30 days? (Rule #86 escalation check.)

## Preflight (extends v4.66 §8)

*"...and — new — when an independent third-party critique of a different XRPL-ecosystem agent-payment product identifies the same limit-vs-judgment authorization gap Rule #80 already tracks, is it logged as corroborating evidence with the specific layer named (Rule #86), rather than re-derived as a standalone finding each time?"*
