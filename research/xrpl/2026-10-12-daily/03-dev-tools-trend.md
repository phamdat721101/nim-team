# 03 — XRPL dev-tools trend (Oct 2026)

> **Session:** [2026-10-12 XRPL daily](./README.md) · **Method:** npm downloads API (30d window 2026-09-12→10-11 vs 2026-07-14→08-12), pypistats, GitHub API, GitHub repo search sorted by update — measured adoption first, press second.

## Headline

The SDK base is mature and flat-to-down; the growth is in **wallet connectors**, **x402 adapters**, and **apps built on Batch**. Hooks tooling is fading.

## 1. Core SDKs

| Package | Last 30d | Jul–Aug 30d | Δ | Note |
|---|---|---|---|---|
| `xrpl` (xrpl.js) | 1,790,923 | 2,095,068 | −15% | v4.6.0 ships `Batch` + `DelegateSet` models; repo pushed Oct 12 |
| `@xrplf/isomorphic` | 1,345,387 | 1,507,905 | −11% | transitive of xrpl.js |
| `@xrplf/secret-numbers` | 1,144,305 | 1,348,706 | −15% | transitive |
| `ripple-lib` (legacy) | 135,470 | 139,854 | −3% | migration audience |
| `xrpl-py` (PyPI) | 90,034 / month | — | — | 20.2K last week |
| `xrpl-go`, `xrpl4j` | — | — | — | active (pushed Oct 12 / Oct 7) |

The Jul–Aug baseline coincided with Batch/PermissionDelegation rewrite news; the dip is more likely spike normalisation than attrition (inference).

## 2. Wallet connectors

| Package | Last 30d | Jul–Aug 30d | Δ |
|---|---|---|---|
| `@xrpl-wallet-standard/core` | 798 | 537 | **+49%** |
| `@gemwallet/api` | 23,819 | 19,217 | **+24%** |
| `xumm-sdk` (Xaman) | 33,669 | 32,664 | +3% |
| `xumm` | 25,570 | 25,951 | −1% |
| `@crossmarkio/sdk` | 11,188 | 19,211 | **−42%** |
| `xrpl-client` | 4,445 | 2,638 | +68% |
| `xrpl-accountlib` | 3,178 | 1,603 | +98% |

## 3. Agent payments

| Tool | Signal |
|---|---|
| `x402-xrpl` (t54 reference) | 797 / 30d, down from 1,056; docs call it early-stage — pin versions ([xrpl.org](https://xrpl.org/docs/agents/agentic-payments-x402)) |
| `mpcp-protocol/x402-xrpl` | new x402 v2 settlement adapter, pushed Oct 12 |
| XRPL AI Starter Kit (Docs MCP + Claude skills, Jun 10) | no public package to measure ([Ripple](https://ripple.com/insights/xrpl-ai-starter-kit/)) |

**Gap:** ~13M x402 txs reported (secondary) vs <1K SDK installs/month → volume is concentrated in a few heavy agents; the integration layer for everyone else is thin.

## 4. Infra and adjacent stacks

- **xrpld 3.4.1 + Clio** — both pushed Oct 12; matters for `fixCleanup3_4_0` (~Oct 23).
- **XRPL EVM sidechain** (`xrplevm/node` 1.4K★, pushed Oct 8) — standard Hardhat/Remix/QuickNode tooling ([xrplevm.org](https://www.xrplevm.org/), [QuickNode](https://www.quicknode.com/blog/quicknode-launches-support-for-xrpl-evm-sidechain)).
- **Hooks** — `@transia/hooks-toolkit` 467 → 224; `xrpl-wasm-std` last pushed Nov 2025 ([Rumble Fish](https://www.rumblefish.dev/blog/post/the-xrpl-hooks/)).

## 5. What builders are shipping (GitHub, updated Oct 12)

- `SecondWave` — secondary market for locked vault positions using atomic Batch
- `xrpl-wave-router` — payment-path routing engine
- `xrpl-input-credit` — restricted-spend credit (testnet)
- `xrpld-sentinel` — node monitoring
- assorted DEX/grid bots

## 6. Implications

1. **n-payment / payment-skill:** nobody on npm combines x402 + Batch + XLS-75 delegated keys → first-mover slot ([01 §K1–K2](./01-build-with-all-products.md)).
2. **HyperMove:** support Wallet Standard + GemWallet next to Xaman; deprioritise Crossmark.
3. **DevRel:** `ripple-lib` → xrpl.js 4.6 migration tutorial (135K monthly installs) — Vietnamese mirror for sqrDAO / Superteam VN.
