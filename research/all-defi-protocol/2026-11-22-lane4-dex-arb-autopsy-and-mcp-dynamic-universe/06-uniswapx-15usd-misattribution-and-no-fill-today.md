# 06 — "$15 UniswapX fill" yesterday vs no fill today

Window: Nov 21 00:00Z → Nov 22 12:23Z. Sources: `scripts/logs/unified-alpha-engine.log` (72,424 lines), Arbitrum and Base receipts, reactor `Fill` logs, and `pmset -g log`.

## 1. The $15 trades were lane 4 DEX arbitrage, not UniswapX

- Lane 6 (UniswapX) has **never broadcast a fill**. The log has 0 `FILL BROADCASTED` or `NATIVE CALLBACK PASSED` lines.
- Base and Arbitrum reactor `Fill` logs over the last 60 h show 0 fills by any of our addresses: filler V1 `0x2e01…`, V2 Base `0x5c45…`, V2 Arb `0x43d4…`, or the operator. Script: `evidence/uniswapx-our-fills-scan.py`.
- The operator's Base nonce stayed at 78 for 60 h, so it sent no Base transactions at all.
- The "$15" is lane 4: `[ARB DEX ARBITRAGE BROADCAST] Pair: WETH/USDC | Flash: 15 USDC`. That is the smallest rung of the size ladder in `lib/dex-arbitrage-scanner.ts:448`, and it is the only rung that ever passes simulation.

### Lane 4 P&L, all 25 broadcasts (ETH $1,699)

| | Value |
|---|---|
| Broadcast | 25 (17 on Nov 21 13:45–17:02Z, 8 on Nov 22 02:45–04:54Z) |
| Landed / reverted | 20 / 5 |
| USDC earned | +$0.041 |
| Gas | −$0.343 |
| **Net** | **−$0.30** |

Script and hashes: `evidence/lane4-receipts-pnl-25tx.py` and `evidence/lane4-arb-txhashes-25.txt`. This extends the 18-tx result in [file 01](01-engine-log-and-onchain-autopsy.md).

## 2. Why nothing was "filled" today

| Window (UTC) | Engine | Lane-4 detects | Sim passes | Cause |
|---|---|---|---|---|
| 02:41–04:54 | up | ≈2,750 | 8 | Tick gaps of 4–7 bps |
| 04:54–06:35 | up | ≈1,645 | **0** | 115 × `InsufficientProfit(0, 1)`. The $15 round trip returned ≤ 0 |
| 06:35–12:15 | **down** | — | — | The Mac was in Sleep/DarkWake cycles until 19:10 local |
| 12:15–12:23 | up (new build) | 91 | 0 | Short window. 1 public UniswapX order reverted in simulation |

- `InsufficientProfit(0, 1)` occurred 645 times in total, and it is the only arb revert. The executor requires profit ≥ 1 wei and floors the observed profit at 0, so these are just gaps that the 2 × 1 bp pool fees erase. Nothing is broken.
- A pass needs a transient gap between the thin fee-100 Uni and Pancake pools. Those show up during volatility, and Sunday morning was quiet. When a pass did land, it earned ~$0.002 against ~$0.014 of gas.
- **Conclusion:** "filled yesterday, nothing today" comes from market quietness plus ~5.7 h of host sleep. It is not a regression. Yesterday's fills lost money anyway.

## 3. Why lane 6 (UniswapX) cannot fill as built

The market was active, but every fill went to professional RFQ quoters:

| Chain | Fills | Window | Fillers |
|---|---|---|---|
| Base | 47 | 24 h | 5 fillers; `0x225a38bc…` 19, `0xcb0c3e88…` 16 |
| Arb | 29 | 6 h | 4 fillers; `0x225a38bc…` 17, `0x302649cc…` 8 |

Script: `evidence/uniswapx-market-fillers.py`.

Code reasons, all in `lib/uniswapx-filler-service.ts`:

1. **Override mode pays +100 bps.**
   - Every V2 radar line is `Mode: OVERRIDE(+100bps)`. The filler must deliver output × 1.01 and still source it zero-capital from a DEX swap of the input.
   - RFQ orders are priced at market, so the DEX route is ~1% short. Every override sim reverts.
   - Override reverts are **never logged**: only public-window reverts are logged (line ~627), and radar lines are sampled at 25% (line ~571).
2. **Public window is too late.**
   - The exclusive quoter fills in ~1 s, before `decayStartBlock`. The engine polls `api.uniswap.org/v2/orders?orderStatus=open` every 400 ms.
   - The one PUBLIC order today (`0x83762cd7`, 1,000 USDC→cbBTC) reverted in simulation on the ParaSwap route.
3. **Fake profit accounting.**
   - `unified-alpha-engine.ts:2207/2225` would credit `max($10, 1% × notional)` as "realized" on any fill. It does not read the receipt. Any future "UniswapX +$X" log line is not P&L.

This matches the Nov 21 finding ([2026-11-21 session](../2026-11-21-live-cascade-engine-autopsy-and-zero-capital-fill-paths/)): quoter onboarding, not capital, is the gate.

## 4. What would change the result

1. **Uptime first.** Today 5.7 h of 10 h were lost to sleep. Use `caffeinate -dimsu` or move the engine to a VPS.
2. **Lane 4:** stop broadcasting $15 rungs. Require expected profit > gas: at ~$0.013 gas that needs ≥ 9 bps at $15. Better, follow [file 03](03-zero-capital-profit-estimate-live.md): a sequencer-feed backrun, or nothing.
3. **Lane 6:**
   - Log override reverts with the shortfall in bps, so the gap is measurable.
   - Replace the fake `estProfit` with receipt-based P&L.
   - The only scalable path is registering as a UniswapX RFQ quoter (Base/Arb), not polling.

## 5. Decode of the owner-cited tx `0x95cf7046…4af7`

Arbitrum block 526413923, index 3, sent 03:58:13Z Nov 22. The log line is `ARB DEX ARBITRAGE BROADCAST … Flash: 15 USDC`. The receipt's 16 logs show:

| Step | What happened |
|---|---|
| 1 | Morpho (`0x6c247b1f…`) flash-lends 15.000000 USDC to executor `0xb1aAc207…D60f` |
| 2 | USDC → WETH on the PancakeSwap v3 pool `0x7fcdc354…` (router `0x1b81d678…`) |
| 3 | WETH → USDC on the Uniswap v3 pool `0x6f38e884…` (SwapRouter `0xe5924…`). This returns 15.000050 USDC |
| 4 | Profit of 114 units = **$0.000114** is sent to the operator, then the flashloan is repaid |

- There is no UniswapX reactor call and no `Fill` event.
- Gas was ≈ $0.0116, so this tx netted ≈ **−$0.0115**.
- "Uniswap" appears in the tx only as the v3 pool used for the second leg.

## 6. Reachability of upgrades #2 and #3: last 50 filled orders per chain (API `orderStatus=filled`)

Script: `evidence/uniswapx-filled-orders-classify.py`.

| Chain | Span | Exclusive quoter filled | Open | Post-exclusivity | Override |
|---|---|---|---|---|---|
| Arbitrum | 12.5 h | 50 ($483k) | 0 | 0 | 0 |
| Base | 2.5 h | 47 ($128k) | 1 ($589) | 1 ($1,000) | 1 ($100k) |

- **Case study, `0x83762cd7`** (Base, 1,000 USDC → cbBTC):
  - The exclusive quoter `0xcb0c3e88` faded the order.
  - `0x9b824dd3` filled it at block 60797629, **1 block after `decayStartBlock`**, taking 6.2 bps of decay (≈ $0.16).
  - Our engine first saw it at block 60797632, 3 blocks too late. Its "SIM REVERT" was simply an already-filled order.
- **Open order `0xd51c2fe8`:** filled 1 s after creation by the same `0x9b824dd3`.
- **Implication:** winning reachable orders requires pre-building the route during the exclusivity window and firing at `decayStartBlock` exactly. The rate is ≈ 2 orders per 2.5 h on Base, ≈ $0.1–0.5 gross each, against one fast incumbent.
- **Correction:** the "Base 47 fills / 24 h" figure in §3 assumed 2 s Base blocks. Base blocks are about 0.2 s, so the scan actually covered about 2.4 h. That makes it consistent with the API (50 fills in 2.5 h), and Base runs at about 20 fills per hour.

## 7. RFQ quoter onboarding: requirements vs current system

Source: Uniswap developer docs (`developers.uniswap.org/llms.mdx/docs/liquidity/uniswapx/...`), pages `filling/mainnet/become-a-quoter`, `filling/dutch-v3-chains/filling-on-dutch-v3-chains`, `filling/faq`, and `concepts/uniswaprfq`. Read Nov 22. The old `docs.uniswap.org` paths now 404.

| Requirement (docs) | Current system | Gap |
|---|---|---|
| Vetted by Uniswap Labs: intake form `developers.uniswap.org/quoter`, contact `quoters@uniswap.org` | Not applied | Owner action (external comms) |
| Public HTTPS endpoint answers every request in < 500 ms; `204` when not quoting; timeouts can get the quoter disabled | None; the engine runs on a Mac that sleeps | **Blocking.** Needs an always-on VPS quote server |
| Firm quote: `amountOut` plus `filler` address | No pricing service | Build: DEX quote (QuoterV2 / pool state) minus gas minus margin |
| Fill during exclusivity (≈ 2–4 s, block-based on Arb/Base) or fade, which triggers a 15 min cooldown, growing exponentially and **applied across all chains** | Detection takes seconds via 400 ms polling | **Blocking.** Fill within 1–2 blocks of the cosigned order |
| Executor implementing `IReactorCallback` via `executeWithCallback` | `UniswapXFlashFiller.sol` V2 (Base `0x5c45…`, Arb `0x43d4…`) already does this | Ready. Report it as `filler` |
| Orders API polling ≤ 4 RPS (webhooks deprecated, no new sign-ups) | 2 chains × 400 ms = 5 RPS | Over the limit; drop to ≤ 4 |
| Beta: ≥ 5 exclusive fills **before `decayStartBlock`**, on mainnet orders, created with the private `uniswapx-tool` CLI plus a Uniswap API key | — | Small swapper-side funds for 5 test orders, plus gas |

## 8. Override is 25 bps, not 100 bps (engine bug)

- The `exclusivityOverrideBps` decoded from `encodedOrder` (cosignerData word after `exclusiveFiller`) is **25 on 100 of 100 recent filled orders** (Arbitrum 50, Base 50).
- The API JSON `cosignerData` omits this field. So `lib/uniswapx-filler-service.ts:518` (`?? 100`) falls back to its default, and every override simulation asks the filler to deliver 4× the real premium (+1.00% instead of +0.25%).
- **Fix:** decode the field from `encodedOrder` (UniswapX SDK `CosignedV3DutchOrder.parse`, or a word scan).
- The 25 bps override is the cheapest non-quoter path: during the ≈ 2–4 s exclusivity window, DEX output must be ≥ quote × 1.0025 + gas.
