# 02 — Zero-capital fill profit when UniswapX has no public slot

**Question:** how can a relayer/filler earn with $0 capital when UniswapX (and similar venues) give retail no public slot?
**Evidence:** last 50 filled orders per chain from the UniswapX API at 03:40Z Nov 21, plus every fill receipt (`evidence/uxa.py`, `evidence/ux-*-filled.json`). Builds on [Nov 20 file 05](../2026-11-20-engine-log-forensics-and-flashloan-product-packaging/05-prd-relayer-flashloan-fill-upgrade.md); it does not repeat the Across no-go.

## 1. "No public slot" is not quite true — measured

| | Base (Dutch V3) | Arbitrum (Dutch V3) | Ethereum (Dutch V2) |
|---|---|---|---|
| Orders with a cosigned `exclusiveFiller` | 47 / 50 | 49 / 50 | 47 / 50 |
| **Open (no exclusive filler)** | **3** | **1** | **3** (+3 open right now) |
| **Exclusive order filled by a *different* filler (override path)** | **1** | **1** | **3** |
| Create → fill, exclusive, median | 1 s | 1 s | 7 s |
| Create → fill, open, median / max | 2 s / 6 s | 0 s | 12 s / 13 s |
| Open-order winners | 3 different contracts, 0.16 gwei | 1 | 2 |
| Top filler | `0x225a38bc` 26/50 | `0x225a38bc` 29/50 | `0x225a38bc` 22/50 |
| Priority-order type | none in sample | none | n/a |

Nov 20 measured 100% exclusive on Base and Arbitrum. Today's sample shows ≈2–6% open orders and ≈1–6% override fills. Both are permissionless.

## 2. Why zero capital is already solved on UniswapX

The reactor transfers the swapper's **input to the filler first**, calls `reactorCallback`, then pulls the outputs. The filler swaps input → output on a DEX inside the callback. No flashloan and no inventory is needed. The engine's Morpho-flashloan wrapper (`lib/uniswapx-filler-service.ts:144`) adds gas and a failure point without adding capability.

The one real capital need is **gas float**: the sender pre-pays `gasLimit × maxFee` in ETH. That is cents on Base/Arb for fills. It is not zero for liquidation priority auctions ([01 §4](01-live-cascade-engine-autopsy.md)).

## 3. Why the engine's lane has never filled

| # | Defect | Where |
|---|---|---|
| 1 | Waits for `decayStartBlock` (12–25 blocks ahead); orders are filled in ≈1 s, long before | `uniswapx-filler-service.ts:87-92` |
| 2 | Never evaluates the `exclusivityOverrideBps` path, which is how the 5 override fills above happened | absent |
| 3 | Uses `startAmount` / `outputOverrides[0]`, not the decayed amount at the current block | `:100-101` |
| 4 | Encodes only `outputs[0]`; orders with fee outputs revert | `:101` |
| 5 | Polls the public API every 800 ms, which lists almost nothing as `open` on Base/Arb | `:55-68` |
| 6 | Heartbeat `ordersDetected` stays 0 while the radar logged 143 orders | counter wiring |

## 4. Paths to profit with zero capital, ranked

| Rank | Path | Permission | Measured size | Verdict |
|---|---|---|---|---|
| 1 | **Become a UniswapX RFQ quoter** (quote from DEX routes minus a margin; fill via callback) | Uniswap Labs onboarding | ≈$138k/h Base+Arb order flow (Nov 20). At an assumed 2 bps edge, the whole market is ≈$660/day; a 10% share ≈$66/day *(edge unverified)* | The only path to volume. The gate is onboarding + uptime SLA, not money. |
| 2 | **Override sniping**: fill another filler's exclusive order when `DEX_out ≥ decayed_out × (1 + overrideBps/1e4) + gas` | none | 5 of 150 orders today | Fires when RFQ quotes go stale in fast markets (like 03:31Z). Small. Build shadow-mode first. |
| 3 | **Fade catching**: fill open / post-decay orders | none | 7 of 150; 2–13 s race against ≥3 bots at 0.16 gwei | Needs decay math + faster discovery. Small. |
| 4 | **1inch Limit Order Protocol public limit orders** (`takerInteraction` receives maker asset before paying) | none (Fusion/Fusion+ need staked resolver; CoW needs a bonded solver) | verified in [03](03-1inch-order-fill-verification.md) | Zero-capital confirmed; Fusion post-whitelist window needs only the KYC Resolver Access Token. |
| — | Across / deBridge DLN / other cross-chain fills | none | Across ≈$13/21 h (Nov 20) | Not zero-capital: repayment arrives later on another chain. |

## 5. Honest bound

Even with every defect in §3 fixed, paths 2–3 are a few dollars a day today. The money in "zero-capital" execution today was the **public liquidation leftover** ($73k net in one minute, [01](01-live-cascade-engine-autopsy.md)), which needs a gas float and an uncapped, net-proportional priority fee, not a relayer slot. Path 1 is the only relayer path that scales, and it is a business-development step (apply as a quoter), not a code step.

## 6. Proposed next steps (need owner approval)

1. **Liquidation lane first:** block-driven trigger + parallel dispatch + net-proportional priority fee, funded by a capped ETH gas float the owner chooses.
2. **UniswapX shadow mode:** log, per order, decayed output, override cost and a live DEX quote; report how many would have been profitable over 24 h before broadcasting anything.
3. **RFQ quoter application** for Base/Arbitrum, if shadow mode shows a positive edge.
4. Verify 1inch LOP public order volume on Base/Arb before building.
