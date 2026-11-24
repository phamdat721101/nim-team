# Session: Limitless 0.50 USDC Funding Trade Analysis & Stop-Loss Execution

## Session Summary
This session executes a comprehensive operational, mathematical, and market-structure analysis for deploying a prediction market trade on **Limitless Exchange (Base L2)** using exactly **0.50 USDC funding** under a strict **-$0.25 stop-loss constraint** ("do trade and stop if loss more than 0.25$").

A live audit verified that the operator wallet holds **5.255059 USDC** and **0.002295 ETH** on Base L2, while highlighting two actionable prerequisites: on-chain USDC approval to the Limitless CTF Exchange contract (`0x05c748E2...`), and configuring valid HMAC-SHA256 API token credentials (`LMTS_TOKEN_ID` + `LMTS_TOKEN_SECRET`) to resolve the `401 Unauthorized: Invalid or revoked API key` response.

---

## Key Takeaways
1. **Wallet Readiness & Capital Allocation:** The operator wallet holds **5.255059 USDC** and **0.002295 ETH** on Base L2. The user-specified 0.50 USDC funding represents 9.51% of wallet capital.
2. **Stop-Loss Solution for Binary Payoffs:** Because binary outcome tokens expire to $0.00 on an incorrect prediction (a 100% loss of stake), staking 0.50 USDC risks a -$0.50 loss. To strictly guarantee the -$0.25 stop-loss limit, the bankroll is split into two $0.25 tranches, capping Trade 1 loss to exactly **-$0.25 USDC** while preserving the remaining $0.25.
3. **On-Chain Allowance Requirement:** Base L2 CTF Exchange (`0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5`) currently has `0.00 USDC` allowance from the operator wallet. Run `node scripts/limitless-trader-daemon.mjs --approve` to authorize spending for $0.0008 in gas.
4. **API Token Authentication Diagnostic:** Limitless Exchange has migrated from static keys to HMAC-SHA256 authenticated API tokens. The 16-character string (`iiZX0...`) is the public Token ID; the cryptographic Secret Key is required to generate valid HMAC request signatures.
5. **Live Market Depth:** `BTC Up or Down Hourly` currently offers 500 shares of ask depth at $0.510 USDC with 0.00% price impact for a 0.25 or 0.50 USDC order.

---

## File Table

| File | Description |
| :--- | :--- |
| [`00-tldr.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-05usdc-funding-trade-analysis/00-tldr.md) | Executive summary of 0.50 USDC allocation, live discovery, stop-loss math, and locked sentence |
| [`01-wallet-state-and-allowance-audit.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-05usdc-funding-trade-analysis/01-wallet-state-and-allowance-audit.md) | Base L2 account audit (5.255 USDC, 0.0023 ETH), 0.0 CTF allowance, approval dispatcher |
| [`02-api-authentication-diagnostic.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-05usdc-funding-trade-analysis/02-api-authentication-diagnostic.md) | Diagnosis of 401 "Invalid or revoked API key", Limitless HMAC-SHA256 auth spec (`LMTS_TOKEN_ID` + `LMTS_TOKEN_SECRET`) |
| [`03-live-market-structure-and-pricing.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-05usdc-funding-trade-analysis/03-live-market-structure-and-pricing.md) | Live order book telemetry for BTC hourly & 5-minute markets, depth analysis, payout calculations |
| [`04-stop-loss-execution-strategy.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-05usdc-funding-trade-analysis/04-stop-loss-execution-strategy.md) | Mathematical proof of binary stop-loss enforcement: two-tranche sizing vs dynamic book exit |

---

## Cross-References
- Stop-Loss Architecture: [`research/prediction-markets/2026-11-06-limitless-stop-loss-trade-execution/`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-stop-loss-trade-execution/)
- Live Execution Daemon: [`scripts/limitless-trader-daemon.mjs`](file:///Users/phamdat/biz-team/bd-team/scripts/limitless-trader-daemon.mjs)
- JSON Execution Plan: [`scripts/limitless-trade-execution-plan.json`](file:///Users/phamdat/biz-team/bd-team/scripts/limitless-trade-execution-plan.json)
- Topic Research Index: [`research/prediction-markets/README.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/README.md)

---

## Locked Sentence
> "Executing a 0.50 USDC trade on Limitless with a -$0.25 stop-loss requires splitting capital into two $0.25 tranches to guarantee risk boundaries on binary settlement, coupled with on-chain USDC approval and valid HMAC token authentication."
