# Session — XRPL trust lines in practice (2026-11-24)

How trust lines work on XRPL, checked against live Mainnet behaviour: the protocol model and amendment state, one hour of line churn and failures, the trust models of the main issuers, a bounded holder census, and what the defi-workspace and products should change.

**Core filter:** this serves HyperMove *pay* and OpenX *hire* on XRPL (RLUSD settlement needs correct line and issuer handling) through the n-payment RAIL and the defi-workspace execution core.

## Headline takeaways

1. **Every trust-line control is enabled on Mainnet**, including DeepFreeze and AMMClawback. They are used rarely but really: one deep-frozen line each for RLUSD and USDC among the first ~10k lines.
2. **Issuers fall into three trust models**: RLUSD (clawback + 25-of-26 multisig), USDC (freeze, no clawback, 2-of-4), and blackholed memecoins (no controls).
3. **Line churn is memecoins plus reserve recovery** (about +720/−350 lines per hour). Stablecoin lines barely grow.
4. **Stablecoin "holders" are mostly dust**: 84–92% of funded lines hold under 1 unit, and the top 10 hold 96–99% of the balance read.
5. **Line failures are rare. Path failures are a bot storm**: 2,241 `tecPATH_DRY` are partial self-payment sells from 512 accounts.
6. **The defi-workspace's single `blacklistable` flag cannot express this.** Six changes (T1–T6) are specified for approval.

## Files

| # | File | State |
|---|---|---|
| 00 | [TL;DR](00-tldr.md) | All four |
| 01 | [How trust lines work](01-how-trust-lines-work.md) | Context |
| 02 | [Live trust-line activity](02-live-trust-line-activity.md) | Signals |
| 03 | [Issuer trust models and holder census](03-issuer-trust-models.md) | Signals + Impact |
| 04 | [DeFi workspace and product moves](04-defi-workspace-and-product-moves.md) | Build-with-products |

## Sources and reproduction

- Capture: [`.nim/xrpl-trustlines-20261124-capture.py`](../../../.nim/xrpl-trustlines-20261124-capture.py), 148 s, public JSON-RPC. It reuses the helpers in [`.nim/xrpl-onchain-activity-20261124-capture.py`](../../../.nim/xrpl-onchain-activity-20261124-capture.py). The evidence JSON is in `.nim/` (gitignored).
- Anchor: ledger 108,531,468 (`C4E005E53B9BACFC182A72278364127E3058D7A89998788415D7E1D01D347110`).
- Code: `defi-workspace/mcp-server/src/{types.ts,config/registry.ts,sim/guard.ts}`, `config/registries/xrpl_issuers.json`.
- Related: [XRPL activity and use-case map (same day)](../2026-11-24-onchain-liquidity-activity-and-flashloan-mcp/README.md) · [Nov 18 JIT vault rule](../../cross-product/2026-11-18-cross-chain-intent-business/03-xrpl-sui-jit-vault.md) · [AI-native DeFi workspace spec](../../all-defi-protocol/2026-11-22-ai-native-defi-workspace-spec/README.md)

## Comms audit

No external writes. No code changed. T1–T6 need owner approval.

## Locked sentence

*"On XRPL a trust line is a consent-gated credit line, and what you are really trusting is the issuer's key setup: RLUSD can claw back under a 25-of-26 multisig, Circle's USDC can freeze but not claw back, and memecoins blackhole themselves to prove they can do neither."*
