# 07 — How non-quoter fillers win UniswapX orders with zero capital (on-chain, Nov 22)

**Window:** last 6 h to ≈13:10Z Nov 22, covering every reactor `Fill` log on Base (`0x00000000…7ba0`, about 108k blocks at 0.2 s) and Arbitrum (`0xb274…a87c`). Each fill was classified by decoding its signed order (cosignerData `decayStartBlock`, `exclusiveFiller`, `exclusivityOverrideBps`) from the tx calldata.

**Scripts:** `evidence/uniswapx-fill-classifier-6h.py` and `evidence/uniswapx-nonquoter-tokenflow.py`. Raw rows: `evidence/uniswapx-fills-6h-20261122.json`.

## 1. How much flow is reachable without being a quoter

| Chain | Fills | Exclusive quoter | Override | Open | Post-exclusivity |
|---|---|---|---|---|---|
| Base | 104 | 99 (29 of them are `0xcb0c3e88` compressed calldata, counted as its own exclusive fills) | 2 | 2 | 1 |
| Arbitrum | 32 | 32 | 0 | 0 | 0 |

- Override is 25 bps on every order.
- The exclusivity window lasts about 25 blocks on Base (≈ 5 s) and about 20 on Arbitrum.
- The median time from order to fill is 1 s on both chains (API sample of 50 per chain).

## 2. The five reachable fills, by token flow

All five are **zero-capital callbacks**: the swapper's input arrives first, the filler swaps it to the output in the same tx, and the leftover is profit. None used pre-held inventory or a flashloan.

| Tx | Class | Filler (also a quoter?) | Pair | Route | Gross | Gas | Net |
|---|---|---|---|---|---|---|---|
| `0xf27f47d1…` | OVERRIDE of `0xcb0c3e88` (21 blocks before decayStart) | `0xdeadc0de` (**yes**, 3 exclusive fills) | ANTc (tokenized stock) → USDC, $164 | 1 CL pool | +1.809 USDC (1.1%) | $0.07 | **+$1.74** |
| `0xbdb16aa4…` | OVERRIDE of `0xcb0c3e88` (22 blocks before) | `0xabc1e7a3` (**no**) | PLAZM → WETH, $157 | Multi-hop PLAZM→ESHARE/LSTEAK/CHEWY→WETH, 3 CL + 6 v4 swaps via router `0x939e398d` | +0.00042 WETH | $0.32 | **+$0.39** |
| `0x1e926ff1…` | OPEN (6 blocks after decayStart) | `0xabc1e7a3` (no) | BLUECHIP → ETH, $726 | 12-hop through NVDAc/USDC/WETH, CL + v4 | +0.000192 WETH | $0.32 | **≈ $0.00** |
| `0x1b4e11f5…` | OPEN | `0x9b824dd3` (yes) | USDC → WETH, $589 | 1 PcsV3 pool | 0 (all surplus paid as order fee outputs) | $0.014 | −$0.01 |
| `0x36321275…` | POST-EXCL (+1 block) | `0x9b824dd3` (yes) | USDC → cbBTC, $1,000 | ParaSwap Augustus v6.2 (`0x6a000f20`) | 0 | $0.31 | −$0.31 |

Each landed at tx index 2–3 with 0.02–0.34 gwei priority.

## 3. What the profitable ones have in common

1. **Long-tail tokens only.** The profit came from ANTc, PLAZM, and BLUECHIP, tokens the RFQ quoter (`0xcb0c3e88`) prices wide. On majors (USDC/WETH/cbBTC) the surplus was 0.
2. **Override within 3–4 blocks of the order appearing** (21–22 blocks before `decayStartBlock` on a ≈ 25-block window). They do not wait for the window to end; they pay the 25 bps premium when their route beats the quote by more than 25 bps plus gas.
3. **Deep multi-hop routing across Uniswap v3/Slipstream-style CL pools and v4**, through intermediate meme tokens. This is a route search the quoter does not do. Our filler only tries 1-hop/2-hop WETH/USDC hubs plus an aggregator.
4. **A callback executor contract** (`0xabc1e7a3` has 20 KB of code, owned by EOA `0x6b6a4d94`, nonce 37,178), the same shape as our `UniswapXFlashFiller`. Profit is swept to the EOA in the same tx.

## 4. Size of the prize

- The only pure non-quoter (`0xabc1e7a3`) made **≈ $0.39 net in 6 h**.
- The best single fill (`0xdeadc0de`, +$1.74) came from a quoter that also overrides other quoters.
- On Arbitrum there was nothing to win.
- Even with all 5 Base fills, the ceiling was ≈ $2.1 per 6 h, roughly **$2–8/day** on a quiet Sunday. More is expected in volatile hours, when quotes go stale faster.

## 5. Correction to prior evidence (provisional, owner to confirm)

- A Nov 22 04:46Z support-log entry (another session) called `0xdeadc0de` an "independent retail searcher" with "+$84.12 net".
- On-chain, `0xdeadc0de` is itself an exclusive filler on 3 of the 6 h orders, so it is an RFQ quoter. It is a 177-byte proxy with a vanity address, driven by an EOA with nonce 361,877.
- The $84 tx (`0x82153bfa…`, hash truncated in the log) was not in this window and remains **unverified**.

## 6. What to copy (build order for lane 6)

1. Read `exclusivityOverrideBps` from `encodedOrder` (25, not 100). See [file 06 §8](06-uniswapx-15usd-misattribution-and-no-fill-today.md).
2. Override path: on first sight of an order (≤ 3 blocks), quote the input through a **multi-hop router across CL + v4 pools**. Fire if `out ≥ quote × 1.0025 + gas`.
3. Restrict to long-tail and tokenized-stock tokens where quoters price wide. Skip USDC/WETH/cbBTC majors, where the surplus measured 0.
4. Poll the orders API at 4 RPS. Set Base priority ≈ 0.1–0.3 gwei to land at idx ≤ 3.
5. Run dry-run first, logging the shortfall in bps per order, and go live only after a measured positive rate.
