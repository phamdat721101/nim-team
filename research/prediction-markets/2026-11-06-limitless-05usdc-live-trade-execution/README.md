# Session: Limitless 0.50 USDC Live Trade Execution Analysis

## Session Summary
This session executes an on-chain audit and trade preparation for placing a 0.50 USDC prediction trade on **Limitless Exchange (Base L2)** using the local operator wallet configured in `~/.flashloan-agent/flashloan-skill/.env`. Guided by the **Prepare-Don't-Sign custody rule** (Rule #05), the research verified that the wallet is funded with **0.7378 USDC** and **0.0023 ETH** on Base L2, mapped the active protocol contracts on Base (`CTFExchange`: `0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5`), discovered a 0.00 USDC allowance deficit, constructed the exact unsigned EIP-1559 approval envelope, and built the complete EIP-712 Order struct using `@limitless-exchange/sdk`.

---

## Key Takeaways
1. **Wallet Balance Verified:** The operator wallet (`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`) holds **0.7378 USDC** and **0.002295 ETH** on Base L2, fully covering the 0.50 USDC stake with 47.5% surplus.
2. **Allowance Required:** The USDC allowance to Limitless CTF Exchange (`0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5`) is currently **0.00 USDC**. An on-chain approval transaction must be broadcast before orders can settle.
3. **Sub-Cent Base Overhead:** The approval transaction requires ~45,000 gas units, costing **$0.0008 USDC** on Base L2. Off-chain order matching and submission incurs **zero gas**.
4. **Live Market & Order Book:** Evaluated live 5m market `btc-up-or-down-5-min-1793980500`. Available top-of-book ask is $0.95 with 12.00 shares ($11.40 depth). Sizing 0.50 USDC yields 0.5263 shares with **0.00% slippage**.
5. **EIP-712 Order Struct Formulated:** Generated the exact typed order struct with `makerAmount = 500000` (0.50 USDC), `tokenId = 22195372...`, and `verifyingContract = 0x05c748E2...`.
6. **Zero Raw Secret Exposure:** In compliance with Rule #05, private keys remained protected inside local memory and were never output to logs or LLM context.

---

## File Table

| File | Description |
| :--- | :--- |
| [`00-tldr.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-05usdc-live-trade-execution/00-tldr.md) | Executive summary, wallet state audit, live trade readiness, locked sentence |
| [`01-wallet-state-and-funding-verification.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-05usdc-live-trade-execution/01-wallet-state-and-funding-verification.md) | Audit of operator wallet, Base ETH balance (0.0023 ETH), Base USDC balance (0.7378 USDC) |
| [`02-limitless-protocol-contracts-and-allowance-audit.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-05usdc-live-trade-execution/02-limitless-protocol-contracts-and-allowance-audit.md) | Limitless Base contracts (`CTFExchange`: `0x05c748E2...`), allowance gap analysis, unsigned approval envelope |
| [`03-live-market-selection-and-orderbook-depth.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-05usdc-live-trade-execution/03-live-market-selection-and-orderbook-depth.md) | Live inspection of 5m BTC market, token IDs, depth, shares bought per 0.50 USDC, slippage |
| [`04-eip712-order-construction-and-signing-spec.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-05usdc-live-trade-execution/04-eip712-order-construction-and-signing-spec.md) | EIP-712 Order struct specification, domain parameters, SDK implementation, relayer sequence |
| [`05-actionable-blueprints-for-workspace-products.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-05usdc-live-trade-execution/05-actionable-blueprints-for-workspace-products.md) | Integration blueprints for [`Kinetic`](file:///Users/phamdat/initia/signal), `n-payment SDK`, `HyperMove`, and `OpenX` |
| [`06-evidence-ledger-and-execution-script.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-05usdc-live-trade-execution/06-evidence-ledger-and-execution-script.md) | Execution script reference, verified JSON spec ledger, mathematical invariants |

---

## Cross-References
- Upstream Simulation Session: [`research/prediction-markets/2026-11-06-limitless-4usdc-8h-realtime-simulation/`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-4usdc-8h-realtime-simulation/)
- Upstream Candlestick Microstructure: [`research/prediction-markets/2026-11-06-5-minute-crypto-candlestick-prediction/`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-5-minute-crypto-candlestick-prediction/)
- Lighthouse Consumer App: [`Kinetic`](file:///Users/phamdat/initia/signal)
- Execution Script: [`scripts/analyze-and-prepare-limitless-trade.mjs`](file:///Users/phamdat/biz-team/bd-team/scripts/analyze-and-prepare-limitless-trade.mjs)
- JSON Spec Ledger: [`scripts/limitless-05usdc-trade-spec.json`](file:///Users/phamdat/biz-team/bd-team/scripts/limitless-05usdc-trade-spec.json)

---

## Locked Sentence
> "With 0.7378 USDC and 0.0023 ETH verified on Base L2, the operator wallet is fully funded to execute a 0.50 USDC prediction trade on Limitless Exchange once an unsigned on-chain USDC allowance to CTF Exchange 0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5 is broadcast."
