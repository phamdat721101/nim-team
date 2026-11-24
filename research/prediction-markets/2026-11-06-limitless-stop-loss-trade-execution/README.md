# Session: Limitless Trade Execution with Stop-Loss Protection (-$0.25 Max Loss)

## Session Summary
This session establishes the operational and automated stop-loss architecture for executing a prediction trade on **Limitless Exchange (Base L2)** using the operator wallet from `~/.flashloan-agent/flashloan-skill/.env` under the user-defined constraint: **"do trade and stop if loss more than 0.25$"**. 

A re-audit of the wallet verified an increased balance of **5.255059 USDC** and **0.002295 ETH** on Base L2. To resolve the mathematical dilemma of stop-losses in discontinuous binary prediction markets (where holding to expiration on a $0.50 bet results in a -$0.50 loss), the daemon implements deterministic $0.25 position risk capping alongside dynamic order book liquidation logic.

---

## Key Takeaways
1. **Wallet Capital Re-Audit:** Operator wallet holds **5.255059 USDC** (more than 10x the $0.50 initial stake) and **0.002295 ETH** on Base L2. A -$0.25 loss constitutes just 4.75% of bankroll.
2. **Binary Stop-Loss Resolution:** Because binary options pay strictly $1.00 or $0.00 at expiration, staking $0.50 carries a -$0.50 loss risk. To strictly obey the -$0.25 loss boundary, the daemon caps position stake at **$0.25 USDC** (or triggers a dynamic 50% limit exit before expiration).
3. **Automated On-Chain Approval:** Engineered automated approval dispatcher in [`scripts/limitless-trader-daemon.mjs`](file:///Users/phamdat/biz-team/bd-team/scripts/limitless-trader-daemon.mjs); run with `--approve` to authorize 10 USDC on Base L2 for $0.0008 in gas.
4. **Off-Chain API Requirement:** Limitless CLOB matching requires an API key (`LIMITLESS_API_KEY`). Users generate the key in 30 seconds on [limitless.exchange](https://limitless.exchange) under Profile -> API Keys.
5. **Execution Command:** Running `node scripts/limitless-trader-daemon.mjs --live` executes during the 4-Minute strike window with automated stop-loss guardrails.

---

## File Table

| File | Description |
| :--- | :--- |
| [`00-tldr.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-stop-loss-trade-execution/00-tldr.md) | Executive summary, wallet state audit ($5.255 USDC), stop-loss math, locked sentence |
| [`01-stop-loss-mechanics-in-binary-markets.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-stop-loss-trade-execution/01-stop-loss-mechanics-in-binary-markets.md) | Discontinuous binary option payoffs, why holding $0.50 breaches -$0.25 stop, Deterministic vs. Dynamic exit |
| [`02-wallet-funding-and-approval-dispatch.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-stop-loss-trade-execution/02-wallet-funding-and-approval-dispatch.md) | Account re-audit, automated approval dispatcher mechanism (`--approve`), gas economics |
| [`03-limitless-api-auth-and-daemon-spec.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-stop-loss-trade-execution/03-limitless-api-auth-and-daemon-spec.md) | Limitless OME authentication (`LIMITLESS_API_KEY`), 30-second setup guide, daemon architecture |
| [`04-evidence-ledger-and-daemon-logs.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-stop-loss-trade-execution/04-evidence-ledger-and-daemon-logs.md) | Terminal execution logs, generated JSON execution plan, mathematical invariants |

---

## Cross-References
- Previous 0.50 USDC Setup: [`research/prediction-markets/2026-11-06-limitless-05usdc-live-trade-execution/`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-05usdc-live-trade-execution/)
- Microstructure & Timing: [`research/prediction-markets/2026-11-06-5-minute-crypto-candlestick-prediction/`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-5-minute-crypto-candlestick-prediction/)
- Execution Daemon: [`scripts/limitless-trader-daemon.mjs`](file:///Users/phamdat/biz-team/bd-team/scripts/limitless-trader-daemon.mjs)
- JSON Execution Plan: [`scripts/limitless-trade-execution-plan.json`](file:///Users/phamdat/biz-team/bd-team/scripts/limitless-trade-execution-plan.json)

---

## Locked Sentence
> "To enforce a strict -$0.25 stop-loss on Limitless binary prediction markets, the daemon caps position risk to $0.25 deterministic exposure or executes a dynamic 50% order book exit before expiration, backed by 5.255 USDC on Base L2."
