# 00 - TLDR: XRPL Lending deep-dive -> "Morpho mindset" lending blueprint

**Date:** 2026-08-28  ·  **Owner:** Pham  ·  **Method:** primary-spec review of XRPLF/XRPL-Standards XLS-0065 and XLS-0066, plus a Morpho architecture teardown, plus Gstack 15-frame  ·  **Builds on:** 2026-08-28 daily, 2026-07-30 Lending thesis, 2026-06-12 MPT/vault deep-dive

## Locked sentence

"XRPL Lending (XLS-0066) is a protocol-layer credit-origination suite - pooled, capped-first-loss loans, called via LoanBroker pools and Cover, standing on Single-Asset Vaults (XLS-0065) whose shares are MPTs (n-payment vault.ts already returns MPTokenIssuanceID). It is a credit rail, not a value-capturing money market. The best lending solution on XRPL is to apply Morpho's mindset - a thin, neutral, permissionless, isolated-market base layer where every market has its own risk parameters and no protocol governance - on top of XLS-0065 and XLS-0066, and make n-payment the first-class SDK + author the follow-on XLS."

## The single bet

Ethereum lending moved from protocol-governed pools (Aave/Compound) to a permission-less, neutral base layer (Morpho) because central risk-setting cannot keep up with a long tail of assets. XRPL is handing period builders the same pieces: Single-Asset Vaults (XLS-0065) and the Lending Protocol (XLS-0066), both in validator voting, on top of MPT, Credentials (XLS-0070), and the small-permission/URM stack. Nobody has applied the Morpho mindset to XRPL yet. That is the gap we should own with an authored XLS + a first-class SDK.

## Four anchors

1. n-payment becomes the reference SDK. One call creates a market: a vault (XLS-0065) plus vault-share MPT shares, plus the credit terms. Reuses the shipped vault.ts.
2. Author an XLS for isolated lending-markets over XLS-0065/0066 (thin, neutral, per-market risk). Mirrors the XLS-x402 move.
3. HyperMove exposes lending markets as WebMCP tools (create, vault.create, loan.quote, borrow) so agents can originate credit.
4. XRPLF/Xahau contribution: a Credential-gated marketplace (XLS-0070) + one reference implementation.

## Gstack

41/42 (2nd tier, honest). F10 convenience moat is the high point; F13 is N/A (no token); never fake a top score.

## Not done here

- No code (this is the blueprint; code lives in n-payment and HyperMove follow-ups).
- XLS-0066 status is Draft (updated 2026-01-14); treat fields as current spec, not final.
- This composes with the MPT / x402 / NBL pipelines rather than replacing them.

## Day-1 success

Session folder live; XLS-0066 + XLS-0065 spec captured; Morpho mindset mapped; blueprint written and Gstack-scored.