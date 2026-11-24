# 04 — Can LI.FI improve the relayer fill service with zero capital? (verified)

**Question:** how could LI.FI be integrated to make the fill service earn with $0 capital?
**Method:** live LI.FI API quotes (`li.quest/v1/quote`) compared with ParaSwap and Uniswap v3 QuoterV2 at the same moment. I read the deployed LI.FI Intents settler `InputSettlerEscrowLIFI` at `0x00fC00ed…223e` (Sourcify-verified, same address on Base, Arbitrum and Ethereum) and OIF `main`. I decoded every `Open`/`Finalised` log on that settler over ≈6 h (Base 108k blocks, Arbitrum 86.4k, Ethereum 1.8k) ending ≈05:00Z Nov 21. Docs were read by a fetch agent (sources below). Evidence is in `evidence/lifi/`. This builds on [02](02-zero-capital-fill-paths-without-a-public-slot.md) and [03](03-1inch-order-fill-verification.md).

LI.FI offers two different products; they are assessed separately.

## A. LI.FI aggregator API as the swap leg inside a fill: reject

| Measure | Value |
|---|---|
| Fee on every quote | **"LIFI Fixed Fee" 0.25%**. Not removable with `integrator=` / `fee=0`. Docs: 25 bps default; lower rates only through an enterprise or volume deal |
| Quote latency | 0.96–1.9 s (UniswapX exclusive fills land in ≈1 s) |
| Net output vs direct Uniswap v3 0.05% pool, same moment, Base WETH→USDC | **−7 to −17 bps** (1 and 10 WETH, 6 samples) |
| Net output vs ParaSwap, same moment | **−13 to −30 bps** |
| Cross-chain USDC Base→Arb $1k | $997.50 out (the fee), 1,080 s, via Polymer |

Fill edges are 0–5 bps ([02](02-zero-capital-fill-paths-without-a-public-slot.md)), so a 25 bps toll wipes them out. My first single-sample read said LI.FI was "+26 bps better than v3". That came from quotes taken seconds apart while ETH moved, and was corrected by the simultaneous sampling above.

## B. LI.FI Intents (OIF-based): the relevant product

### B1. Zero-capital mechanism: verified in deployed code

`InputSettlerEscrowLIFI.openForAndFinalise(order, sponsor, signature, destination, call)` is LI.FI's addition on top of OIF, for same-chain intents only:
1. Validates the order and pulls the user's input with their Permit2 / ERC-3009 signature.
2. **`_resolveLock` pays the inputs to the solver's `destination`.**
3. **Calls `IInputCallback(destination).orderFinalised(inputs, call)`**. The solver swaps and fills the output on `OutputSettlerSimple` here.
4. **Only then `_validateFillsNow(...)`** checks that the output was filled now by `msg.sender`. Otherwise the whole transaction reverts.

This is the same atomic, input-first shape as UniswapX `reactorCallback` and 1inch `takerInteraction`, so no capital is needed. The plain OIF `finalise()` (on `main` and inherited) validates **before** the callback. Only the LIFI-specific `openForAndFinalise` is input-first, which matches the docs ("runs after the inputs are paid … before the output proofs are validated").

### B2. Who may fill

| Gate | Finding |
|---|---|
| Contract | `openForAndFinalise`: any `msg.sender` holding a user-signed order. Output exclusivity is enforced by `OutputSettlerSimple`: `if (startTime > block.timestamp && exclusiveFor != solver) revert ExclusiveTo` |
| Order types live | **342/342 orders were `EXCLUSIVE_LIMIT_ORDER` (0xe0)** |
| Exclusive window | **90 s** after `Open` (median, all chains) |
| Who actually filled | The exclusive solver in **326/329** finalised orders, inside the window (median ≈35 s) |
| How to become the exclusive solver | Publish **standing quotes** (`POST /quotes/submit`). The order server matches orders to quotes; there is no per-order RFQ. **Self-serve API key** from the solver UI (intents.li.fi). The docs mention no bond or whitelist. There is a reliability/reputation system (pauses, trials, miss counts) |
| Discovery | `wss://order.li.fi` order stream, or on-chain `Open` events. The integrator routes endpoint is open (3,211 routes quoted today) |

Unlike UniswapX (exclusivity via partner RFQ onboarding) and 1inch Fusion (KYC NFT), **the LI.FI solver seat is self-serve.**

### B3. Where the flow is (≈6 h)

| Origin | Orders | Same-chain | Cross-chain notional (stable/ETH inputs only, lower bound) | Top destinations |
|---|---|---|---|---|
| Base | 206 | 0 | $225k | 1672 (81), **Robinhood 4663 (40)**, BSC (26), Arb (19) |
| Arbitrum | 97 | 1 ($0.8k) | $345k | **Robinhood 4663 (44)**, Base (15), BSC (12), Eth (11) |
| Ethereum | 39 | 4 ($0.7k) | $159k | BSC (13), Arb (11), Robinhood (5) |

- **Same-chain, the zero-capital path:** 5 orders, about $1.5k in 6 h. Too small to matter today.
- **Cross-chain:** at least $730k in 6 h. Solvers deliver on the destination with their own inventory and are repaid on the origin after the oracle proof. This is not zero-capital, but **capital is locked only ≈35 s median** Open→Finalised (p90 52 s Base, 185 s Arb, 240 s Eth). Across ties it up for 60–120 min.
- **Robinhood route** (the engine already runs there): 89 orders, almost all delivering **USDG** (`0x5fc5360d…d168`, 6 decimals).
  - About $203k of stable→USDG notional at a **median spread of 1.1 bps**.
  - Five solvers; `0x94807fe4` filled 52%.
- **Solver spread, all stable→stable routes (156 orders):** median 0.9 bps, p90 19.7 bps. The gross for the whole market is about $60 per 6 h. That figure is order-implied, before gas and oracle costs.

## C. Answer: how LI.FI fits the zero-capital fill service

| Rank | Integration | Capital | Measured value | Verdict |
|---|---|---|---|---|
| 1 | **LI.FI Intents same-chain solver** via `openForAndFinalise` + `orderFinalised` (reuse the UniswapX/1inch callback swap code) | **$0** (gas only) | ≈$1.5k notional / 6 h | Mechanism proven, flow negligible. Cheap add-on because the seat is self-serve. |
| 2 | **LI.FI Intents cross-chain solver into Robinhood USDG** (standing quotes Base/Arb USDC → RH USDG) | float ≈ the largest order size (avg ≈$2.6k), recycled every ≈35 s | ≈$203k / 6 h at ≈1 bps → ≈$20 per 6 h for the entire route, shared by 5 solvers | Near-zero capital, real but small. Only worth it bundled with the existing RH stack. |
| 3 | LI.FI aggregator API inside fills / for rebalancing | $0 | −7 to −30 bps vs alternatives | **Reject.** The 25 bps fee exceeds every fill edge. |

**Bottom line:** LI.FI does not unlock new zero-capital profit today. It proves a fourth input-first venue and offers the only **self-serve** solver seat seen so far. Its cross-chain flow turns capital over in about 35 s, which makes a small float work. Every spread measured is about 1 bps, so the binding constraint is still order access and margin, not capital ([02 §5](02-zero-capital-fill-paths-without-a-public-slot.md)).

## Next steps (owner approval)

1. Register a **testnet** solver key at devintents.li.fi (self-serve). Run a shadow listener on `wss://order-dev.li.fi` and then production, logging the implied spread vs DEX quote per route for 24 h.
2. If the Robinhood USDG route stays ≥1 bps after gas and oracle cost, test a small-float cross-chain solver on testnet.
3. Fold same-chain `openForAndFinalise` into the shared callback-filler contract that [02](02-zero-capital-fill-paths-without-a-public-slot.md) and [03](03-1inch-order-fill-verification.md) propose. One contract, three venues.

## Sources

- [LI.FI fees FAQ](https://docs.li.fi/overview/faq) · [help: 25 bps default](https://help.li.fi/hc/en-us/articles/13304987014299-Can-you-share-some-insight-on-the-fees-structure-of-using-LI-FI-for-a-DApp) · [enterprise dynamic pricing](https://docs.li.fi/enterprise/dynamic-pricing) · [monetization](https://docs.li.fi/introduction/integrating-lifi/monetizing-integration)
- [LI.FI Intents intro](https://docs.li.fi/lifi-intents/introduction) · [architecture (same-chain intents, addresses)](https://docs.li.fi/lifi-intents/architecture/overview) · [solver intro](https://docs.li.fi/lifi-intents/for-solvers/intro) · [solver API](https://docs.li.fi/lifi-intents/for-solvers/api-overview) · [orderflow](https://docs.li.fi/lifi-intents/for-solvers/orderflow) · [settlement / callback](https://docs.li.fi/lifi-intents/for-solvers/settlement) · [authentication](https://docs.li.fi/lifi-intents/authentication)
- Code: [oif-contracts](https://github.com/openintentsframework/oif-contracts) (`InputSettlerEscrow.sol`, `OutputSettlerSimple.sol`, `FulfilmentLib.sol`); deployed `InputSettlerEscrowLIFI` via Sourcify chain 8453
