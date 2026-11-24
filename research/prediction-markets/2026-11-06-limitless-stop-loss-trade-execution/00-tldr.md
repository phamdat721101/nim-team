# Executive Summary: Limitless Trade Execution with Stop-Loss Protection (-$0.25 Max Loss)

## Session Overview
This session establishes the operational and mathematical protocol to execute a prediction trade on **Limitless Exchange (Base L2)** using the operator wallet from `~/.flashloan-agent/flashloan-skill/.env` with **strict stop-loss protection capping maximum loss at -$0.25 USDC**.

The on-chain audit revealed that the operator wallet balance was recently augmented to **5.255059 USDC** (with **0.002295 ETH** for gas). An autonomous execution daemon was engineered in [`scripts/limitless-trader-daemon.mjs`](file:///Users/phamdat/biz-team/bd-team/scripts/limitless-trader-daemon.mjs), featuring automated on-chain USDC approval dispatch, 4-Minute strike window timing, and dual-mode stop-loss enforcement.

---

## Wallet State & Stop-Loss Parameters

| Parameter | Value / Status | Verification Details |
| :--- | :--- | :--- |
| **Operator Wallet Address** | `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` | Derived locally from `.env` |
| **Base Native ETH** | **0.002295 ETH** ($\approx \$6.00$ USD) | Sufficient for >2,500 transactions |
| **Base Circle Native USDC** | **5.255059 USDC** | **Funded (1,051% of $0.50 target)** |
| **Target Stake** | **$0.50 USDC** | Initial capital allocation |
| **Stop-Loss Cap** | **-$0.25 USDC** | Strict loss boundary |
| **Active Target Market** | `BTC Up or Down - 5 Min` (`btc-up-or-down-5-min-1793981100`) | Limitless live API |
| **Current Market Odds (UP)**| **$0.1955** (Best Ask: $0.293 USDC) | Limitless CLOB orderbook |
| **Approval Dispatch Command**| `node scripts/limitless-trader-daemon.mjs --approve` | Approves 10 USDC on Base L2 |
| **Live Execution Command** | `node scripts/limitless-trader-daemon.mjs --live` | Executes once API key is added |

---

## The Stop-Loss Binary Paradox & Resolution

In traditional equity/crypto spot markets, placing a stop-loss is straightforward. In **binary prediction markets**, however, contracts settle strictly at **$1.00 (Win) or $0.00 (Loss)**:
- If a trader enters a $0.50 position and holds to expiration on an incorrect candle, payout is **$0.00**, resulting in a **-$0.50 loss (100% wipeout)**, which breaches the user's -$0.25 limit.
- **The Two Rigorous Solutions:**
  1. **Option A (Deterministic Position Sizing):** Stake exactly **$0.25 USDC**. Even if the market completely collapses to $0.00 at expiration, the maximum loss is mathematically capped at **exactly -$0.25 USDC**. The remaining $5.00 USDC in the wallet is 100% safe.
  2. **Option B (Dynamic CLOB Limit Exit):** Stake **$0.50 USDC** (buying $\approx 1.70$ shares at $0.293$). The daemon monitors the live order book every second. If the best bid drops by 50% to $0.146, it triggers an immediate `Side.SELL` order to exit the trade for $0.25 USDC cash, locking in a loss of -$0.25.

---

## Next Steps for Immediate Execution

1. **Step 1 (On-Chain Approval):** Run the automated approval command on Base L2:
   ```bash
   node scripts/limitless-trader-daemon.mjs --approve
   ```
2. **Step 2 (API Key Generation):** Go to [limitless.exchange](https://limitless.exchange) -> Profile -> API Keys -> Create Key, and paste into `~/.flashloan-agent/flashloan-skill/.env`:
   ```bash
   LIMITLESS_API_KEY=lmts_xxxxxxxxxxxxxxxxxxxxxxxx
   ```
3. **Step 3 (Live Execution):** Run the daemon to strike during the 4-Minute window with automated -$0.25 stop-loss protection:
   ```bash
   node scripts/limitless-trader-daemon.mjs --live
   ```

---

## Locked Sentence
> "To enforce a strict -$0.25 stop-loss on Limitless binary prediction markets, the daemon caps position risk to $0.25 deterministic exposure or executes a dynamic 50% order book exit before expiration, backed by 5.255 USDC on Base L2."
