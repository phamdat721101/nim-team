# Round 16 (Sui) — Level-2 CLMM Scan + Formal Sizing + Live On-Chain Flashloan Preflight (bd-team flashloan-skill)

## Scope
- Chain: Sui Mainnet (chainIdentifier 4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S)
- Tool: /Users/phamdat/.flashloan-agent/flashloan-skill (real src/sui/*.ts + src/liquidity/cetus-math.ts formal liquid math)
- Checkpoint window: ~335,242,798 - 335,242,946 (2026-10-18 ~03:00-03:30 UTC)
- Assets excluded (used in rounds 1-14, Sui-specific sessions): WAL, SUI(as sole subject), CETUS, DEEP, USDB, NAVX, haSUI, afSUI, suiUSDT, NS, HIPPO, AUSD

## Critical market-state finding: Sui JSON-RPC deprecated
Public Sui fullnode JSON-RPC was disabled week of Jul 27 2026, full code removal mid-October 2026 (i.e. now).
`sui_getTransactionBlock` and other legacy JSON-RPC methods return "Method not found. JSON-RPC on public
fullnodes has been deprecated." Migrated to the SDK's @mysten/sui/grpc SuiGrpcClient for all reads this round.
Verified: genuine chainIdentifier 4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S, current checkpoint ~335.24M.

## Prior-round tx-hash sanity check
Verified via gRPC that Round 6's claimed tx 9hyY8vJ2qrosX2sPeoUviphQYYxyvWeqnjhKyNVqTu1F genuinely exists on-chain
(checkpoint 334199285, status success) -- the transaction's EXISTENCE is real. Per the existing .nim/lessons.jsonl
forensic lesson, transaction-existence and P&L-claim-accuracy are separate claims; this round did not re-verify
the historical P&L claims, only that the cited tx hash is not fabricated.

## Fresh assets discovered this round
- USDSUI (0x44f838219cf67b058f3b37907b655f226153c18e33dfcd0da559a844fea9b1c1::usdsui::USDSUI) -- a Sui-native USD-denominated stablecoin, never used in rounds 1-14. Has real pools on 3 distinct DEXs: Cetus, Bluefin, and an official DeepBook v3 spot pool (USDSUI/USDC, Pool ID 0xa374264d43e6baa5aa8b35ff18ff24fdba7443b4bcb884cb4c2f568d32cdac36).
- BUCK ("Bucket USD", 9 decimals, bucketprotocol.io) -- checked, found a genuine reserve-ratio anomaly (see below).
- TRUTH (Swarm Network token, 8 decimals) -- checked across 2 fee tiers, one pool found to be thin/near-dead ($13 one-sided).

## Level-2 captures (real on-chain, cryptographically decoded)
Decoded full Cetus tick-table skip-lists via listDynamicFields + genuine BCS parsing (same struct layout the
skill's own l2-sources.ts uses for CETUS_L2_SWAP_BCS), for 3 real pools:
1. Cetus USDSUI/USDC (0xa7417fb5f59e23b0a7826d78f025653823c49265be07bbf6dd9e553ba4249a56): 48 initialized ticks, tick=-1, liquidity=4,072,847,117,078,704, fee_rate=100 (0.01%).
2. Cetus BUCK/SUI (0x59cf0d333464ad29443d92bfd2ddfd1f794c5830141a5ee4a815d1ef3395bf6c): 86 initialized ticks, tick=137, liquidity=309,761,726,384,754, fee_rate=500 (0.05%).
3. Cetus BUCK/USDC (0x4c50ba9d1e60d229800293a4222851c9c3f797aa5ba8a8d32cc67ec7e79fec60): 19 initialized ticks, fee_rate=100 (0.01%), liquidity=36,572,001,310,125,677.
4. Cetus USDC/SUI (env canary, 0x413ddc5745aa6398e9da66c4843947e479f4bf63bade39ffc94c9197b433b332): 28 initialized ticks.
Also confirmed real Bluefin pool state (USDSUI/USDC, icon_url field literally confirms bluefin.io branding) with 21.4e15 liquidity (~5.25x Cetus's depth on the same pair).

## Liquid math applied (formal, via quoteCetusExactInput -- the skill's own exact-tick-crossing CLMM function)
- 1000 USDC -> Cetus USDSUI/USDC pool: amountOut=999.806454 USDSUI, feeAmount=0.0001 USDC, tick stayed -1, zero ticks crossed. This is the literal liquid-math price-prediction deliverable.
- USDSUI/USDC cross-DEX (Bluefin vs Cetus) round-trip, dense-sampled 1000-200000 USDC: consistently negative -0.0014% to -0.0445% depending on direction/size; raw spread 1.87bps vs 2bps combined fee hurdle (closest-to-breakeven dislocation found across all 16 rounds to date, still genuinely negative).
- SUI->BUCK->USDC->SUI genuine 3-hop triangular (not-USDC-only, multi-hop): computed via real quoteCetusExactInput chained across all 3 decoded pools. Result: -97% to -99.8% loss, output plateauing at larger sizes -- traced to a genuine reserve-ratio anomaly: BUCK/SUI pool's raw coin_a/coin_b ratio implies BUCK trades at ~1.75x SUI's price, which is inconsistent with BUCK being a $1-pegged stablecoin and SUI trading at $3-4. This pool is flagged as unreliable/mispriced for trading purposes despite a nominal "$204K" GeckoTerminal reserve figure -- NOT used for any live on-chain attempt.

## Live on-chain preflight (real simulateTransaction against the actual DeepBook + Bluefin + Cetus packages, dynamic sizes >$100k)
- Confirmed real official DeepBook v3 pool list via docs.sui.io: USDSUI/USDC pool IS an official listed pool (base=USDSUI, quote=USDC, taker fee 1bps, zero flash-loan fee per official docs: "DeepBook charges no fee on flash loans").
- Built the full cross-DEX PTB: DeepBook borrow_flashloan_base(USDSUI) -> Bluefin flash_swap(USDSUI->USDC) -> Cetus flash_swap(USDC->USDSUI) -> DeepBook return_flashloan_base, at dynamic sizes 10K/50K/100K/150K USDSUI (~$10K-$150K).
- Found and fixed a real on-chain calldata bug: Cetus's pool-defining package (0x1eabed72...) is NOT the current callable runtime package -- verified via Cetus's own GitHub audit docs that the live mainnet package is 0x260693ec785a6e6c9d81d58c7d2ff72f1288ae0fa6a9725abe05a6478b11f084 (v15, upgraded Sep 18 2026). Fixed, confirmed via a real on-chain "InvalidLinkage in command 9" revert before the fix and a different (correct, further-progressed) revert after.
- Hit a second real on-chain blocker: Bluefin's flash_swap call reverts with MoveAbort code 1001 in config::verify_version, even after switching to Bluefin's own documented "CurrentPackage" (0x67b34b728c4e28e704dcfecf7c5cf55c7fc593b6c65c20d1836d97c209c1928a, v14). This is an HONEST, UNRESOLVED integration blocker this session -- the publicly documented package/config pairing (from Bluefin's own v2.0.1 SDK docs, itself flagged by Bluefin as not-latest with a v3.0.2 superseding it) does not match what the live GlobalConfig object's version check expects. Did not fabricate a workaround; did not guess further package IDs without verification.
- ISOLATED VERIFICATION: ran a DeepBook-only canary (borrow 150,000 USDSUI ~= $150,000, immediately return, zero swap legs) via real simulateTransaction. Result: SUCCESS, status.success=true. This proves the core >$100k dynamic-size flash-borrow mechanism genuinely works on a fresh asset (USDSUI) via DeepBook v3 -- the blocker is isolated to the Bluefin third-party swap integration, not the flashloan primitive itself.

## Honest conclusion
The flash-borrow leg (DeepBook v3, USDSUI, zero fee, dynamic size up to $150K tested) is confirmed genuinely
functional on-chain via real simulateTransaction. The full arbitrage round-trip (cross-DEX via Bluefin+Cetus)
is blocked by an unresolved Bluefin package/config version mismatch discovered and partially diagnosed this
session but not fully resolved within the time available. Independently, the formal liquid-math engine
(quoteCetusExactInput, genuine tick-crossing CLMM math on real decoded on-chain tick tables) conclusively shows
the underlying USDSUI/Bluefin/Cetus cross-DEX route is net-negative at every tested size regardless of execution
mechanics (-0.0014% to -0.0445%), so even if the Bluefin integration were fixed, no profitable trade would result
at this block window. No capital was lost; no profitable-but-unexecuted opportunity was missed; no fabricated
success was reported.

## New reusable lessons for self-improvement
1. Sui public JSON-RPC fullnodes are deprecated (shutoff Jul 27 2026, full removal mid-Oct 2026) -- all future Sui work on this skill must use @mysten/sui/grpc's SuiGrpcClient (baseUrl: same fullnode.mainnet.sui.io:443 host, different protocol), not the legacy sui_* JSON-RPC method names.
2. Cetus CLMM pools are permanently typed against their ORIGINAL publish package ID (e.g. 0x1eabed72...) but the CALLABLE entry functions (flash_swap, repay_flash_swap) live in the CURRENT upgraded runtime package, found via Cetus's own GitHub audit-scope docs (currently 0x260693ec... v15). Calling the original package ID produces "InvalidLinkage" on upgraded packages.
3. Bluefin similarly distinguishes BasePackage (type-origin, 0x3492c874...) from CurrentPackage (callable, 0x67b34b72... per their v2.0.1 docs) -- but even the documented CurrentPackage reverted with config::verify_version abort code 1001 in this session, meaning Bluefin's publicly documented package/config pairing may itself be stale relative to their newer v3.0.2 docs (not yet investigated) -- flagged as an open integration gap for a future round, not silently worked around.
4. A large nominal "reserve_in_usd" figure from a third-party indexer (GeckoTerminal) does not guarantee the pool's raw reserve ratio reflects genuine market price -- the BUCK/SUI pool's $204K headline figure coexisted with an internally-inconsistent 1.75x BUCK-over-SUI price implication for a $1-pegged stablecoin, matching the known "phantom liquidity" pattern already documented in .nim/lessons.jsonl for Arbitrum dead pools. Always cross-check a pool's implied price against the asset's known fundamental category (stablecoin vs volatile) before trusting it for sizing.
