# Actionable Blueprints for Workspace Products

## 1. Blueprint for [`Kinetic`](file:///Users/phamdat/initia/signal) (Lighthouse Consumer dApp)

[`Kinetic`](file:///Users/phamdat/initia/signal) is our consumer-facing signal and prediction market application. This research validates the operational feasibility of deploying **Micro-Wager Lightning Cards** directly backed by Limitless Exchange on Base L2:

```mermaid
flowchart TD
    K1["Kinetic Consumer UI<br/>(Swipe Left = DOWN / Swipe Right = UP)"] --> K2["Micro-Wager Engine<br/>($0.50 USDC Minimum Stake)"]
    K2 --> K3["Kinetic Smart Session Key<br/>(One-Time $5 USDC Allowance)"]
    K3 --> K4["Limitless CLOB Order Generator<br/>(@limitless-exchange/sdk)"]
    K4 --> K5["CTF Exchange on Base<br/>(0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5)"]
```

### Key Features to Implement:
1. **$0.50 Micro-Card Wagers:** Enable users to bet spare change ($0.50 to $2.00) on 5-minute crypto cards.
2. **One-Time Session Allowance:** Prompt the user once to approve $10 USDC to `0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5`, eliminating repeated MetaMask approval popups.
3. **The 4-Minute Strike Timer:** Visual countdown timer in the card UI highlighting seconds 210 to 250 as the "Golden Execution Zone" based on CVD momentum.

---

## 2. Blueprint for `n-payment SDK` & `HyperMove`

### A. `n-payment SDK` (Agentic Payment & Allowance Rails)
- **x402 Micro-Sponsorship:** Utilize `n-payment` to sponsor the initial $0.0008 Base approval gas for newly onboarded wallets.
- **Unified Signer Interface:** Abstract the EIP-712 Limitless Order signing into the `n-payment` EVM adapter:
  ```typescript
  import { NPayment } from 'n-payment';
  
  await nPayment.prediction.placeLimitlessOrder({
    network: 'base',
    marketSlug: 'btc-up-or-down-5-min-1793980500',
    outcome: 'YES',
    amountUsdc: 0.50
  });
  ```

### B. `HyperMove` (Autonomous Agent Prediction Tools)
- **WebMCP Tooling:** Expose Limitless market data to autonomous AI agents:
  - `limitless_get_active_markets(cadence: "5m" | "15m" | "1h")`
  - `limitless_prepare_order(slug: string, outcome: "UP" | "DOWN", amount: number)`
  - `limitless_get_orderbook_depth(slug: string)`

---

## 3. Blueprint for `OpenX Portal`

- **Position & Settlement Ledger:** Index user prediction positions across Limitless Base contracts (`0xC9c98965...` CTF tokens) and display real-time unrealized PnL alongside DeFi lending collateral.
