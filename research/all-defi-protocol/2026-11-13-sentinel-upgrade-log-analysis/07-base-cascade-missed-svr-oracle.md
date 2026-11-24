# 07 — The Base cascade the sentinel watched and missed (2026-11-14 02:28–02:31 UTC)

**Measured:** 2026-11-14, 02:40–03:10 UTC. Read-only: logs, code, Morpho API, `cast` on `base-rpc.publicnode.com`, Sui GraphQL. No process was stopped or changed. Follows [06](./06-new-daemons-false-positives-and-dust.md).

## 1. What changed since 06
| Item | 06 (Nov 13 15:50 UTC) | Now |
|---|---|---|
| EVM sentinel | PID 23495 | Restarted twice: 16:40 UTC, then **01:57 UTC** (PID 30529). The script was edited at 01:57 |
| Executor call | `executeLiquidation`, not in ABI (9,153 more aborts until 16:40) | **Fixed:** `executeMorphoMarketLiquidation` (`fast-multicall-evm-sentinel.ts:335`) |
| Pre-sim check | none | Reads Morpho `position` + `market` and skips repaid or dust debt (`:286-312`) |
| HF estimate | `lastUpdatedHf × live/baseline` | **Unchanged** (`:265-269`). The baseline is the oracle price when the process started |
| Sui sniper | running | Stopped (last line 16:39 UTC, still abort 1502) |
| Sui sentinel | logging to file | PID 29024 has run since 16:40 UTC, but **nothing written to `logs/fast-sui-sentinel.log` since 16:40**. Its output goes to a terminal pipe I can't read |
| Nami lane | — | One alert at 17:26 UTC: "NVDAc BUY_AERO_SELL_NAMI $2,500, +$4.55". Not re-quoted |

Nothing was broadcast. There is no `TX BROADCASTED` line in the log.

## 2. Ground truth: 15:45 UTC Nov 13 → 02:40 UTC Nov 14
| Chain | Liquidations | Gross |
|---|---|---|
| **Base (Morpho)** | **293 in 02:28–02:31 UTC** (62 txs) | **≈ $417k** |
| Arbitrum (Morpho) | 1 (GLV, $28 repaid) | ≈ $2 |
| Robinhood (Morpho) | 1 (CASHCAT, dust) | ≈ $0 |
| Sui, 02:00–03:00 | NAVI 11, Suilend 5, Scallop 0 (not priced) | — |

The largest Base events:
| Tx (block, index) | Time | Liquidator | Events | Gross |
|---|---|---|---|---|
| `0xebc1ce84` (57164692, idx 2) | 02:28:34 | `0xD12810B1` | 11 cbBTC, including **`0x5A73669A` with $3.72M repaid**, the top target named in [06 §4](./06-new-daemons-false-positives-and-dust.md) | $205k |
| `0x1fce9796` (57165592, idx 2) | 02:31:34 | `0x9cBb82b9` | 28 cbBTC, including `0xC76E50b0` ($1.40M repaid) | $99k |
| `0x127b71a2` (57164843, idx 2) | 02:29:04 | `0x91D68269` | 34 cbBTC | $33k |
| `0xe7cd352d` (57165571, idx 2) | 02:31:29 | `0xD12810B1` | 5 JitoSOL | $32k |
| `0xb616a5ad` (57165065, idx 2) | 02:29:48 | `0xD12810B1` | 34 cbXRP | $28k |

Every big winner sits at **transaction index 2**. That is the first user slot of a Base block, after the L1-attributes tx and one system tx. Winners paid a 15 gwei priority fee.

## 3. Why the sentinel got nothing
### Cause 1: the oracle price only exists inside the winner's transaction (Chainlink SVR)
- The cbBTC/USDC Morpho oracle `0x663BECd1…` read the same price at blocks 57164600 through 57164691. It dropped 0.50% at block **57164692**, the block of the winning tx.
- That oracle's BTC/USD feed aggregator is `DualAggregator 1.0.0`, which is Chainlink's SVR (Smart Value Recapture) design.
- The winning tx's logs include the BTC/USD aggregator `0xe5ec87a3…`, so the price update and the liquidations were in one transaction.
- **6 of the 8 cascade markets use a `DualAggregator` feed: cbBTC, cbXRP, WETH, cbDOGE, SOL and cbADA. Together they are 91% of the $417k.** cbETH uses a normal `AccessControlledOCR2Aggregator`. JitoSOL's feed didn't answer `BASE_FEED_1`.
- So when the sentinel simulated, the position really was healthy on-chain. That makes `POSITION_HEALTHY` a correct answer, not a bug.
- By the time the new price was readable, the same transaction had already liquidated the position.
- A bot that polls public state and sends a normal transaction can't win these markets at any speed. The right to go first is sold through the SVR auction. *Provisional:* the auction mechanics and access on Base weren't verified in this session.

### Cause 2: a 60-second re-check cooldown
- After any failed simulation, the borrower isn't re-checked for 60 s (`:278`, `:345`).
- For example, `0xE15d0f0D` ($286k repaid) was flagged at 02:28:17, 02:29:18 and 02:30:19, and each time the simulation correctly said "healthy". It was liquidated at 02:31:34.
- `0x63AD5596` was flagged at 02:28:26 ("healthy") and was already liquidated by its next check at 02:29:27.
- On the push-oracle markets (cbETH, about $5.4k), the price becomes public one block before a liquidation is possible. That leaves a race measured in 0.2 s Base blocks, which a 60 s cooldown can't enter.

### Cause 3: it flags the wrong borrowers
- The HF estimate scales the API's HF by the oracle move since process start, so 112 different Base borrowers were "actionable" overnight. 335 of those simulations returned healthy.
- On cbETH, it flagged `0x2A75AE3D`, `0x884406A2`, `0x1e2D377c` and others, which weren't liquidated.
- The cbETH borrowers that were liquidated (`0x531abB57` at $46k repaid, `0x500DBAc3`, `0xEf5C685a`, …) aren't in `logs/borrower-registry.json` at all.
- Of the 293 events, 108 (≈ $249k gross) belong to borrowers in the registry and 185 (≈ $168k) don't. That includes `0xC76E50b0` ($67k gross) and `0xBA7c0F51` ($26k gross). *Lower bound on coverage:* the registry was re-synced at 02:37 UTC, after the cascade, so some liquidated borrowers may have just dropped out.

### Also seen
- 21 `RATE_LIMIT` aborts. The classifier files any message containing "limit reached" under this class and cuts it to 80 characters (`:68`), so the real revert reason was lost.
- `minProfit: 0n` (`:329`) and the default priority fee. Even on a push-oracle market, a win would have had no profit floor and no fee bid.

## 4. What a fix looks like (code not changed; owner approval needed because Codex edits these files)
1. **Split Base markets by oracle type at startup.** Read each Morpho oracle's `BASE_FEED_1`/`QUOTE_FEED_1` → `aggregator()` → `typeAndVersion()`.
   - `DualAggregator` (SVR) markets: the only way in is the SVR auction. Mark them watch-only until that's researched. Polling them is wasted work.
   - Push markets (OCR2): the race is open.
2. **For push markets:**
   - Subscribe to the aggregator's `NewTransmission`/`AnswerUpdated` events.
   - On each event, recompute HF exactly for every borrower in that market. Morpho HF = collateral × oracle price × LLTV ÷ debt.
   - Send in the next block with a priority-fee bid sized to the bonus.
   - Drop the 60 s cooldown in favour of "re-check on each price event".
3. **Replace the estimated HF** with the exact on-chain formula. This also removes most of the 112 false flags.
4. **Registry coverage:** index every Morpho Base borrower with debt above a floor from on-chain `Borrow` events, not only the API's low-HF slice.
5. **Logging:** keep full revert text, and send the Sui sentinel's output to its log file again.
6. **Safety:** set a non-zero `minProfit`. The live signer is still armed, so the owner should confirm that is intended.

## 5. What this means
The engine finally saw a big event, while it was running, with the ABI bug fixed. It still couldn't have won: 91% of the value was behind SVR oracles, where the price and the liquidation arrive in the same transaction. The remaining 9% (cbETH, JitoSOL) went to bots that react within the block, not after a 60 s cooldown. "No potential points" is now a design limit, not a bug: the engine is looking at the wrong layer (public state after the fact) for the oracle type that holds most of the money.
