# 00 — TL;DR: how trust lines actually work on XRPL today

**Captured 2026-11-24, about 02:00–03:10 UTC, XRPL Mainnet.** Sources: 125 sampled ledgers, issuer `account_info` + signer lists, bounded issuer-side `account_lines` censuses, and the live `feature` state.

## Context
A trust line is a bilateral `RippleState` credit object. The holder's limit is consent, each line costs 0.2 XRP of reserve, and issuer settings (rippling, auth, freeze, deep freeze, clawback, transfer fee) define the risk. The defi-workspace models XRPL issuer risk as one `blacklistable` boolean ([04](04-defi-workspace-and-product-moves.md)).

## Signals
- **Every trust-line control is live on Mainnet**: DeepFreeze, Clawback, AMMClawback, TrustSetAuth, Credentials, PermissionedDomains, PermissionedDEX and MPTokensV1. DynamicMPT is off.
- **Churn is memecoin-driven.** There were about 720 new and about 350 deleted lines per hour (net about +370/h), mostly to FirstLedger-launched memecoins. Users close lines to recover the 0.2 XRP reserve. RLUSD gained 1 new line in the sample.
- **Three issuer trust models:**
  - RLUSD: clawback, freeze and dest-tag powers under a **25-of-26 multisig**.
  - USDC: freeze but **no clawback**, under a 2-of-4 multisig.
  - Memecoins: **blackholed** (master key disabled, regular key set to ACCOUNT_ONE), so supply is fixed and freeze or clawback is impossible.
  - One "USD" issuer lacks DefaultRipple, which blocks transfers between its holders.
- **Stablecoin line counts are mostly dust.** In the first ~10k lines, 84% of funded RLUSD lines and 92% of funded USDC lines hold under 1 unit. The median is 0.001 RLUSD, and the top 10 hold 96–99% of the balance read. One RLUSD line and one USDC line are frozen and deep-frozen.
- **Real line failures are rare.** No `tecNO_LINE`, `tecNO_AUTH` or `tecFROZEN` in the sample. The 2,241 `tecPATH_DRY` failures are a distributed bot (512 accounts) sending partial self-payments to sell memecoins for XRP.

## Impact
On XRPL, which issuer you trust matters more than whether a line exists. An agent or wallet must read issuer policy (key control, clawback, freeze, dest tag) and line state per asset. "Trust-line count" overstates stablecoin adoption.

## Build with products
In the defi-workspace (spec, owner approval needed):
- **T1** an `xrplIssuerPolicy` registry field;
- **T2** an on-chain issuer probe that fails closed, plus a USDC entry;
- **T3** line preflight in the simulation guard;
- **T4** typed `tec*` failure reasons;
- **T5** reserve accounting;
- **T6** IOU significant-digit handling.

In the products:
- n-payment line preflight;
- HyperMove publishes issuer policy in `webmcp.json`;
- OpenX checks seller lines and binds receipts to issuer and dest tag;
- one-Batch onboarding (TrustSet + Payment).
