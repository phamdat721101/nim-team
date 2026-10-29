# 00 — TL;DR

- v7 ships the parts for native-ETH Robinhood routes (v4 resolver, native codec/encoder, `NativeV4FlashExecutor`, admission verifier) but **not the assembled path**. Eight blockers remain (B0–B7), five of them owner/config/on-chain and three code.
- **New defect found:** v7's inventory bridge resolves **0/23** real MCP rows (field drift: `providerPoolId`, `network`, `labels`); a 3-field adapter yields **23/23**, 7 native.
- Chain prerequisites are healthy at block 100905933: PoolManager pin matches, Morpho holds 25.93 WETH, signer has 0.002057 ETH, gas 0.02 gwei. Deploy + 2 config txs ≈ 0.0001 ETH.
- Deployment is designed but **gated** behind a fork test (B4, not yet written) and an explicit `approved` on a preflight.
- Success = correctly classified round, not a guaranteed trade.

**Status:** WIP — piece (a) of six. Next: (b) Gstack eng review.
