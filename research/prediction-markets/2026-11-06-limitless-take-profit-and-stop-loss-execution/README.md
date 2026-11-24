# Session: Limitless Take-Profit & Stop-Loss Prediction Execution

## Session Summary
This session verifies the newly configured Limitless Exchange credentials, details the dual-address topology between the local operator wallet and the API key account, and formalizes the execution finite state machine for **0.50 USDC funding** under the user's combined mandate: **"stop if having profit, or loss more than 0.25 USDC"**.

Live cryptographic testing confirmed that the configured `LMTS_TOKEN_ID` and `LMTS_TOKEN_SECRET` are **100% active and verified** by Limitless Exchange (User ID `1446392`, username `nim25`, `trading` scope).

---

## Key Takeaways
1. **HMAC Authentication Verified:** Live testing against Limitless API confirms the API token (`iiZX0AdlpkXpbHml`) is valid and active with the `trading` scope under account `0x8600eFb7156B8c034F69c759467c79a712e5BA03`.
2. **Account Topography Linkage:** Capital (**5.255 USDC**) currently resides in `0xc75aAeBD...`, while the Limitless API Key belongs to `0x8600eFb7...`. To trade, either fund `0x8600eFb7...` with 0.50 USDC from `0xc75aAeBD...` and set its private key in `.env`, or generate an API key from `0xc75aAeBD...`.
3. **Take-Profit + Stop-Loss FSM:** Staking **$0.250 USDC** (Tranche 1) at ~$0.510 ask establishes a deterministic absorbing Markov state:
   - On Win: Settlement pays **$0.490 USDC** (+96.1% profit, +$0.240 net), triggering the **Take-Profit HALT** (Total Capital: **$0.740 USDC**).
   - On Loss: Position settles to $0.00, realized loss is **exactly -$0.250 USDC**, triggering the **Stop-Loss HALT** (Total Capital: **$0.250 USDC** liquid reserve preserved).
4. **Zero-Slippage Math:** By dedicating exactly $0.25 to the binary position and keeping $0.25 in liquid reserve, maximum portfolio drawdown cannot mathematically exceed -$0.25 even under total contract failure.

---

## File Table

| File | Description |
| :--- | :--- |
| [`00-tldr.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-take-profit-and-stop-loss-execution/00-tldr.md) | Executive summary, HMAC authentication verification, take-profit/stop-loss logic, locked sentence |
| [`01-verified-hmac-auth-and-account-linkage.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-take-profit-and-stop-loss-execution/01-verified-hmac-auth-and-account-linkage.md) | Live cryptographic confirmation, user ID 1446392, dual-address topology on Base L2, Maker invariant |
| [`02-take-profit-and-stop-loss-finite-state-machine.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-take-profit-and-stop-loss-execution/02-take-profit-and-stop-loss-finite-state-machine.md) | Discrete Markov state machine, transition rules, mathematical proof of stop-loss invariance |
| [`03-live-order-pricing-and-execution-envelope.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-take-profit-and-stop-loss-execution/03-live-order-pricing-and-execution-envelope.md) | Live order book parameters, EIP-712 typed order struct, two-step execution checklist |

---

## Cross-References
- Previous 0.50 USDC Analysis: [`research/prediction-markets/2026-11-06-limitless-05usdc-funding-trade-analysis/`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-05usdc-funding-trade-analysis/)
- Stop-Loss Risk Capping: [`research/prediction-markets/2026-11-06-limitless-stop-loss-trade-execution/`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-stop-loss-trade-execution/)
- Live Execution Daemon: [`scripts/limitless-trader-daemon.mjs`](file:///Users/phamdat/biz-team/bd-team/scripts/limitless-trader-daemon.mjs)
- Topic Research Index: [`research/prediction-markets/README.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/README.md)

---

## Locked Sentence
> "Trading 0.50 USDC with simultaneous take-profit on win and a -$0.25 stop-loss on loss forms a deterministic single-trade absorbing barrier that banks a +96% gain on success or halts with exactly 50% capital preserved on failure."
