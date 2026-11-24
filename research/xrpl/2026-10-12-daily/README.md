# XRPL Daily Research — 2026-10-12

**Date:** 2026-10-12 (Monday — in-cadence primary)
**Topic:** [XRPL](../README.md)
**Prompt:** v4.61 → **v4.62** (Rules #77–#78, 114 surfaces)
**Quality:** Gstack F2 **4 effective unlocks**, Grade **A-**
**Size:** L

---

## Headline takeaways

1. **Batch + PermissionDelegation are primary-verified live** on mainnet (`feature` RPC, ledger 107,606,733, xrpld 3.4.1).
2. **None of our products use them yet.** The Oct 10 "unquarantined in n-payment/HyperMove" claim is retracted. `xrpl@4.6.0` already ships the types, so no new dependency is needed.
3. **`fixCleanup3_4_0` countdown:** 26/32, ETA ~Oct 23. Check node versions.
4. **Votes moved:** Lending 17/32, SingleAssetVault 19/32, ConfidentialTransfer 17/32. None live.
5. **RLUSD on XRPL = $1.143B** (the all-chain figure was mislabelled). Evernorth XRPN lists today; Standard Chartered RLUSD custody (secondary).
6. **Dev-tools:** wallet connectors growing, Crossmark falling, x402-xrpl SDK tiny. There's a first-mover slot for an x402 + Batch + delegated-key client.

## Files

| File | Type | Description |
|---|---|---|
| [`00-tldr.md`](./00-tldr.md) | Synthesis | 3 KILLER signals, sustained signals, metrics, F2, actions, locked sentence |
| [`01-build-with-all-products.md`](./01-build-with-all-products.md) | Build | Code-reality baseline, 13-product matrix, 5 compositions with SDK-verified snippets, Day-1 list |
| [`02-evidence-ledger.md`](./02-evidence-ledger.md) | Evidence | Live RPC results, validator tallies, 8 corrections to Oct 10, secondary-source register |
| [`03-dev-tools-trend.md`](./03-dev-tools-trend.md) | Analysis | npm/PyPI/GitHub adoption trends for XRPL dev tooling |
| [`PROMPT-UPGRADE-2026-10-12.md`](./PROMPT-UPGRADE-2026-10-12.md) | Spec | v4.61 → v4.62 |

## 4-state coverage

- **Context:** product-state refresh + repo grep → [`01`](./01-build-with-all-products.md) §1
- **Signals:** [`00`](./00-tldr.md) §2–3, [`03`](./03-dev-tools-trend.md)
- **Impact:** [`02`](./02-evidence-ledger.md) §3 corrections, [`00`](./00-tldr.md) §4
- **Build-with-products:** [`01`](./01-build-with-all-products.md) §2–4

## Cross-references

- Previous session: [`2026-10-10-daily`](../2026-10-10-daily/README.md) (partly superseded, see [`02`](./02-evidence-ledger.md) §3)
- Canonical prompt: [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md)
- Product mirror: [`_brain/product-state.md`](../../../_brain/product-state.md)

## Locked sentence

*Batch and permission delegation are verifiably live on XRPL mainnet, but none of our products can use them yet — the edge this week belongs to whoever ships the first Batch-plus-delegated-key x402 client, and xrpl.js 4.6 already gives us every type we need.*
