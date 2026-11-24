# 02 — Liquidity and product activity

All values are from validated ledgers on 2026-11-24 between 02:05 and 02:16 UTC. The AMM, book and issuer reads used ledger 108,530,847. The Flashloan MCP discovery was at ledger 108,530,727 (`BD63570E…8094`, proof HS256/v2, content hash `ac654f0d…5a00`).

## Stablecoin supply on XRPL

| Issuer | Obligations now | Prior reading | Change |
|---|---|---|---|
| RLUSD `rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De` | **756,222,947.81** | 763,103,635.22 ([Nov 23 daily](../2026-11-23-daily/00-tldr.md)) | **−6.88M (−0.9%) in about 20 h** |
| USDC `rGm7WCVp9gb4jZHWTEtGUr4dd74z2XuWhE` | 3,741,123.05 | — | RLUSD is about 200× larger on XRPL |

RLUSD is the stablecoin that matters on XRPL. The large issued balance has not reached the DEX: **118 accounts** sent the 372 RLUSD payments in the sample, and **the top five sent 98% of the value**. RLUSD transfers are therefore large, infrequent movements by institutions or treasuries, not retail flow. The first, discarded capture run shows the same lumpiness: different sampled ledgers gave 11.3M RLUSD of volume.

## The two core AMMs

| Pool | AMM account | XRP | Stable | Implied price | Fee | Vote slots |
|---|---|---|---|---|---|---|
| XRP/RLUSD | `rhWTXC2m…cS3` | 1,992,118 | 1,885,576 RLUSD | 0.9465 | 0.315% | 8 |
| XRP/USDC | `rM7cHVPf…GWE` | 139,045 | 131,529 USDC | 0.9450 | 0.097% | 6 |

- XRP/RLUSD TVL is about **$3.77M**. On Nov 2 the pool held 2.33M RLUSD at ledger 108,064,895 ([Nov 2 blueprint](../2026-11-01-applying-adams-pattern-to-xrpl-lending-tools/08-tier-1-and-2-collaboration-blueprint-flashloan-skill-and-mcp.md)). It now holds 1.886M, **−19% on the stable side in 22 days**.
- **0.163% is the gap between the two pools' prices.** The XRP/USDC fee is 0.097% and the XRP/RLUSD fee is 0.315%, so the round-trip fee is about 0.41%. This is not an arbitrage opportunity. It is the band that searchers watch.
- Both auction slots have owners (`r4uKh2rH…ttw`, `rwr8aKSd…5gZ`). Arbitrageurs who own a slot pay a discounted fee, which squeezes the margin for everyone else (see [03](03-how-xrpl-works-lessons.md)).

## Order books (top 100 funded offers per side, `book_offers` server cap)

| Book | Asks (XRP offered) | Bids (stable offered) |
|---|---|---|
| XRP/RLUSD | 74,557 XRP | 95,679 RLUSD |
| XRP/USDC | 89,604 XRP | 24,651 USDC |

The CLOB depth on XRP/RLUSD (about $165k) is about **4% of the AMM's TVL**. In the Flashloan MCP snapshot, the best RLUSD→XRP offer pays 1.0589 XRP per RLUSD and the AMM mid is 0.9447 RLUSD per XRP (1.0585 XRP per RLUSD). The two venues are aligned to within a few basis points.

## Flashloan MCP live result

`xrpl_discover_arbitrage_routes` (XRP ↔ RLUSD, hypothetical 1,000 XRP, which it samples as 100 XRP):

| Route | In | Out | Est. profit |
|---|---|---|---|
| AMM XRP→RLUSD → book RLUSD→XRP | 100 XRP | 99.7127 | **−0.287 XRP** |
| book XRP→RLUSD → AMM RLUSD→XRP | 100 XRP | 99.5356 | −0.464 XRP |

There was no positive cycle on the core pair. This matches the lesson from Nov 21 that discovery takes whole XRP, not drops (lesson `xrpl-mcp-whole-xrp-vs-holder-drops-20261121`).

## AMM activity: where swaps actually happen (live window)

The sample shows **376 swap touches** (AMM `AccountRoot` modifications with `AMMID`) spread over **121 distinct pools**. Pools ranked by touches:

| Pool | Touches | XRP reserve | Fee |
|---|---|---|---|
| XRP/BEAR `rBEARG` | 40 | 100,381 | 1% |
| **XRP/USDC** | 18 | 139,045 | 0.097% |
| XRP/VGB | 18 | 399 | 1% |
| **XRP/RLUSD** | 16 | 1,992,118 | 0.315% |
| XRP/XPUMP | 13 | 70 | 0.19% |
| XRP/BLACKSWN | 12 | 154 | 0.019% |
| XRP/SEAL | 12 | 35,013 | 1% |
| XRP/PLX | 9 | 33,548 | 0.517% |
| XRP/WARP | 9 | 1,220 | 0.007% |
| XRP/NVIDIA (meme IOU) | 9 | 332 | 1% |
| XRP/PHNIX | 8 | 192,462 | 0.218% |
| XRP/DROP `rszenF` | 8 | 115,008 | 0.461% |

**How to read it:** most AMM activity is in long-tail memecoin pools priced in XRP, many with less than 1,000 XRP of depth. The two stablecoin pools hold about 82% of the XRP depth among these 12 pools but get 9% of all 376 swap touches. DROP, the token in the Batch probe in [01](01-network-and-user-activity.md), is one of the pools here. The Batch searchers are cycling the long tail.

## Product and amendment activity map

| Product | Status | Activity in the window |
|---|---|---|
| DEX CLOB (OfferCreate/Cancel) | Live | 43% of transactions; 77.9% from the top 10 senders. 260 fills against 10,744 creates. |
| AMM (XLS-30) | Live | 121 pools touched. Almost no LP changes (5 deposit/withdraw/vote). |
| Batch (XLS-56, BatchV1_1) | Live since Sep 29 | 28% of transactions; atomic arbitrage probes |
| Payments | Live | 23%. XRP 2,285, RLUSD 372, about 7% cross-currency |
| NFT (XLS-20) | Live | about 1% (offers ≫ mints) |
| Price Oracle (XLS-47) | Live | 6 OracleSet |
| Checks | Live | 14 |
| PermissionedDEX | Enabled | Not seen in the sample |
| MPT (XLS-33) | Live | 0 new holders |
| SingleAssetVault / LendingProtocol (XLS-65/66) | **Disabled on Mainnet** | — ([Nov 23 lending status](../2026-11-23-native-lending-status/README.md)) |
