# Session: Limitless Prediction Trade Won, Redeemed & Halted on Profit

## Session Summary
This session formalizes the complete lifecycle closure of the prediction trade on **Limitless Exchange (Base L2)** using operator wallet `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`. 

The trade on `ETH Up or Down - 15 Min` (`eth-up-or-down-15-min-1793983500`) resolved as a **WIN** (Oracle payout vector: `[1, 0]`). The winning payout of **`0.255869 USDC`** was redeemed directly into the wallet via Base L2 transaction `0x2a25e089...` in block `53971264`. Total wallet balance increased to **`4.260654 USDC`** (+0.005595 USDC net profit). 

Under the user's rule (**"stop if having profit, or loss more than 0.25 USDC"**), the **Take-Profit circuit breaker activated**, and trading is permanently halted.

---

## Key Takeaways
1. **Contract Resolved to YES (Win):** `eth-up-or-down-15-min-1793983500` resolved to `Winning Outcome: 0` (`YES / UP`), paying out at $1.00 per share.
2. **On-Chain Payout Redeemed:** Broadcasted `redeemPositions()` on Base L2 CTF contract `0xC9c98965297Bc527861c898329Ee280632B76e18` (Tx: `0x2a25e089825e6c62d2387e4fa7392f5a160a6de85e1081cf264e54d3968a3aa7`, Block: `53971264`).
3. **Net Profit Earned:** Net realized profit is **`+$0.005595 USDC`** (+2.23% return on stake).
4. **Final Wallet Balance:** Total USDC on Base L2 increased from `4.255059 USDC` to **`4.260654 USDC`**.
5. **Take-Profit Circuit Breaker Triggered:** In accordance with user rules, trading halts immediately upon banking profit.

---

## File Table

| File | Description |
| :--- | :--- |
| [`00-tldr.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-trade-won-and-redeemed/00-tldr.md) | Executive summary, oracle resolution, redemption hash, and locked sentence |
| [`01-resolution-telemetry-and-redeem-tx.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-trade-won-and-redeemed/01-resolution-telemetry-and-redeem-tx.md) | Resolution oracle vector [1, 0] and Base L2 CTF redemption transaction |
| [`02-pnl-accounting-and-capital-preservation.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-trade-won-and-redeemed/02-pnl-accounting-and-capital-preservation.md) | Balance evolution timeline, ROI accounting, and capital preservation |
| [`03-take-profit-circuit-breaker-halt.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-trade-won-and-redeemed/03-take-profit-circuit-breaker-halt.md) | Take-profit rule evaluation and permanent halt state |

---

## Cross-References
- Previous Live Execution: [`research/prediction-markets/2026-11-06-limitless-live-trade-executed/`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-live-trade-executed/)
- Strategy Session: [`research/prediction-markets/2026-11-06-limitless-take-profit-and-stop-loss-execution/`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-take-profit-and-stop-loss-execution/)
- Topic Research Index: [`research/prediction-markets/README.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/README.md)

---

## Locked Sentence
> "The prediction trade resolved to YES on Limitless, the 0.255869 USDC winning payout was redeemed on-chain in Block 53971264, and trading halted under the take-profit mandate with wallet balance increasing to 4.260654 USDC."
