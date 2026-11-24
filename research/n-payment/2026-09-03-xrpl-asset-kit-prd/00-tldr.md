# 00 — TL;DR: XRPL Asset Kit for n-payment

**One sentence:** n-payment v0.28 ships `xrpl-asset-kit` — a Universal Asset Abstraction SDK that normalizes XRP/IOU/MPT token interactions into a single `AssetClient` class, integrates x402 for AI-agent micropayments, and wraps XRPL native DeFi primitives (AMM, Vault, Lending, Oracle) for builders.

## Why now

1. **MPTs activated** (Oct 2025) — 3rd token class creates fragmentation for every XRPL builder
2. **XLS-65/66 in voting** — vault + lending primitives need SDK support before activation
3. **1M+ x402 payments** — agent micropayment demand proven; needs clean SDK wrapping
4. **n-payment already has 80% plumbing** — trust-line management, RLUSD payments, preflight diagnostics

## What ships

| Module | Key Functions | LOC estimate |
|--------|--------------|-------------|
| `AssetClient` core | `balanceOf()`, `transfer()`, `approve()`, `preflight()` | ~800 |
| Asset resolver | Auto-detect XRP vs IOU vs MPT from any identifier | ~300 |
| DeFi primitives | `vault.deposit()`, `amm.swap()`, `lending.borrow()`, `oracle.getPrice()` | ~1,200 |
| x402 integration | `payFor()`, `createPaywall()`, `settleX402()` | ~500 |
| Pre-flight engine | TrustSet checks, TransferFee compute, partial-payment guard | ~400 |
| Builder DX | CLI scaffolding, examples, migration guide | ~600 |
| **Total** | | **~3,800 LOC + 1,500 test** |

## Target timeline

- **Week 1 (Sep 8-14):** AssetClient core + asset resolver + tests
- **Week 2 (Sep 15-21):** DeFi primitives (vault/AMM/oracle) + x402 integration
- **Week 3 (Sep 22-28):** Builder DX (CLI, examples, docs) + Gstack review
- **Week 4 (Sep 29-Oct 5):** Ship v0.28 to npm + announce

## Success metrics

- `balanceOf(any_xrpl_asset)` returns correct balance in ≤1 ledger close
- `transfer(any_xrpl_asset)` auto-routes correct tx type with 0 builder config
- x402 settlement completes in ≤5s for RLUSD micropayments
- Builder can go from `npm install n-payment` to paid XRPL API endpoint in ≤15 minutes
