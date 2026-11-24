# 2026-11-21 — Live cascade engine autopsy & zero-capital fill paths

**Topic:** [all-defi-protocol](../README.md) · **Window:** 2026-11-20 15:35Z → 2026-11-21 03:40Z
**Builds on:** [Nov 20 engine forensics](../2026-11-20-engine-log-forensics-and-flashloan-product-packaging/README.md) · [Nov 19 run-log forensics](../2026-11-19-engine-run-log-forensics-and-profit-path/README.md)

## Headline takeaways

1. The engine was awake for a $940k Base cascade and still caught $0. It detected 12.9 s late and swept serially, and its 15-gwei cap could never beat the public winners' 198–1,650 gwei.
2. The public (non-SVR) leftover was $73k net in about one minute. That is the largest zero-capital-reachable pool measured so far, and it is a priority-fee auction.
3. UniswapX filling needs no capital, because of the callback. The scarce thing is order access: about 95% of orders are exclusive. The override path and fades are permissionless but small. The RFQ quoter role is the only path that scales.

## Files

| File | Content |
|---|---|
| [00-tldr.md](00-tldr.md) | Context · Signals · Impact · Build-with-products |
| [01-live-cascade-engine-autopsy.md](01-live-cascade-engine-autopsy.md) | Uptime, ground truth, engine timeline during 03:31Z, ranked root causes |
| [02-zero-capital-fill-paths-without-a-public-slot.md](02-zero-capital-fill-paths-without-a-public-slot.md) | Measured exclusivity/override/fade, engine lane defects, ranked zero-capital paths |
| [03-1inch-order-fill-verification.md](03-1inch-order-fill-verification.md) | 1inch LOP v4 fill mechanics verified in code + 1 h on-chain decode: zero-capital via takerInteraction; Fusion post-whitelist window open to Resolver Access Token (KYC NFT) holders (~70% of decoded Fusion fills) |
| [04-lifi-integration-for-zero-capital-fills.md](04-lifi-integration-for-zero-capital-fills.md) | LI.FI: aggregator API rejected (25 bps fee, −7…−30 bps vs alternatives); LI.FI Intents same-chain `openForAndFinalise` is input-first zero-capital (deployed code) but ≈$1.5k/6 h; cross-chain flow ≥$730k/6 h is 100% exclusive (90 s), self-serve solver seat, capital locked ≈35 s, ≈1 bps spread |
| [evidence/](evidence/) | `m.py` (Morpho GT, paginated), `cls.py` (SVR vs public + gas), `uxa.py` (UniswapX fillers), raw JSON |

No code, config or on-chain state was changed in this session.

## Locked sentence

*"The engine was awake for a $940k cascade and still caught nothing. SVR took the first $855k, and the $73k public remainder went to bots paying up to 1,650 gwei, while our 15-gwei, 13-second-late, one-at-a-time engine was simulating positions that had already been liquidated. Zero capital is not the constraint. Speed, fee policy and order access are."*
