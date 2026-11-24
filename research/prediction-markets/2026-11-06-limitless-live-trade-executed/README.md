# Session: Limitless Live Trade Executed & Filled

## Session Summary
This session executes and verifies the live placement of a prediction trade on **Limitless Exchange (Base L2)** using the operator wallet `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` from `~/.flashloan-agent/flashloan-skill/.env`. 

The trade was executed as a Fill-or-Kill (FOK) market order for **`$0.250 USDC`** on `ETH Up or Down - 15 Min` (`eth-up-or-down-15-min-1793983500`) and successfully **FILLED** (Order ID: `f5c1cfe8-bd7d-4be6-ba4b-c80025b70c75`). Two on-chain allowances (`CTFExchange` and `FeeModule`) were confirmed on Base L2, and the account mode was transitioned to native EOA.

---

## Key Takeaways
1. **Live Order Filled:** Order `f5c1cfe8-bd7d-4be6-ba4b-c80025b70c75` filled on Limitless CLOB, acquiring **`0.255869 YES shares`** on `ETH Up or Down - 15 Min` for **`$0.250274 USDC`**.
2. **Dual On-Chain Allowances Confirmed:**
   - `CTFExchange` (`0x05c748E2...`): Approved 10 USDC (Tx: `0xad789003...`, Block 53967053).
   - `FeeModule` (`0x7B6ffe5b...`): Approved 10 USDC (Tx: `0x4a796f69...`, Block 53968510).
3. **EOA Mode Resolution:** Executed authenticated `PUT /profiles` with `{ tradeWalletOption: "eoa" }` to resolve the smart wallet signer mismatch.
4. **Active Risk Protection:** 
   - On Win: Payout is **`$0.255869 USDC`** (Take-Profit triggers; halts trading to bank profit).
   - On Loss: Realized loss is **`-$0.250274 USDC`** (Stop-Loss triggers; halts trading, preserving **`$4.004785 USDC`** liquid reserve).

---

## File Table

| File | Description |
| :--- | :--- |
| [`00-tldr.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-live-trade-executed/00-tldr.md) | Executive summary, live fill receipt, on-chain allowance hashes, locked sentence |
| [`01-live-execution-receipt-and-position-ledger.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-live-trade-executed/01-live-execution-receipt-and-position-ledger.md) | Order telemetry, API response payload, and on-chain collateral deduction ($4.004 USDC balance) |
| [`02-onchain-approvals-and-eoa-mode-switch.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-live-trade-executed/02-onchain-approvals-and-eoa-mode-switch.md) | Dual allowance hashes on Base L2 and authenticated EOA mode switch |
| [`03-take-profit-and-stop-loss-monitoring-active.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-live-trade-executed/03-take-profit-and-stop-loss-monitoring-active.md) | Active position monitoring, Chainlink TWAP resolution, and payout states |

---

## Cross-References
- Previous Strategy Session: [`research/prediction-markets/2026-11-06-limitless-take-profit-and-stop-loss-execution/`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-take-profit-and-stop-loss-execution/)
- Stop-Loss Risk Capping: [`research/prediction-markets/2026-11-06-limitless-stop-loss-trade-execution/`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-limitless-stop-loss-trade-execution/)
- Live Execution Daemon: [`scripts/limitless-trader-daemon.mjs`](file:///Users/phamdat/biz-team/bd-team/scripts/limitless-trader-daemon.mjs)
- Topic Research Index: [`research/prediction-markets/README.md`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/README.md)

---

## Locked Sentence
> "The live prediction order was successfully filled on Limitless CLOB for 0.250 USDC of YES shares on ETH 15-Min after confirming dual on-chain allowances and switching to EOA mode, activating automated take-profit and -$0.25 stop-loss risk controls."
