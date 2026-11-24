# Stop-Loss Mechanics in Binary Prediction Markets

## 1. The Binary Option Payoff Dilemma

In spot trading, an asset's price is continuous, allowing stop-loss orders to execute at a defined price point. In **binary prediction markets**, outcome tokens are digital options governed by a discontinuous step-function at expiration $T$:

$$\Pi(T) = \begin{cases}
Q \times 1.00 - C_0, & \text{if Outcome = TRUE} \\
-C_0, & \text{if Outcome = FALSE}
\end{cases}$$

Where:
- $C_0$ is the initial USDC capital staked.
- $Q = \frac{C_0}{P_{\text{entry}}}$ is the quantity of binary shares purchased.
- $P_{\text{entry}} \in (0, 1)$ is the price paid per share.

### The Stop-Loss Contradiction:
If the user specifies **"stop if loss more than $0.25$"** while deploying **$0.50 USDC funding**:
- If the trade is held until the 5-minute candle expires and resolves against the position, the payout is **$0.00**.
- The realized loss is:
  $$\text{Loss} = -C_0 = -\$0.50 \text{ USDC}$$
- This **violates the user's -$0.25 loss boundary by 100%**.

---

## 2. Two Methods for Capping Loss at $0.25

```mermaid
flowchart TD
    User["User Mandate: Stop if Loss > $0.25 USDC"] --> Decision{"Choose Implementation"}

    Decision -->|Option A: Deterministic Sizing| OptA["Size Stake C_0 = $0.25 USDC<br/>(Deterministic Risk Cap)"]
    OptA --> A1["Max Binary Loss = $0.25<br/>Remaining $5.00 in wallet is 100% safe<br/>Zero Slippage / Zero Execution Risk"]

    Decision -->|Option B: Dynamic CLOB Exit| OptB["Size Stake C_0 = $0.50 USDC<br/>(Active Stop-Loss Order)"]
    OptB --> B1["Monitor Book Every 1s<br/>Trigger Side.SELL if Bid <= $0.146<br/>Locks in -$0.25 loss before expiration"]
    B1 --> B2["Vulnerable to Bid Gaps & Slippage near t=290s"]
```

---

### Option A: Deterministic Position Sizing ($0.25 Stake) — *RECOMMENDED*
Instead of placing $0.50 into a binary bet and relying on off-chain liquidity to exit, set the trade stake to **$0.25 USDC**:
- **Maximum Loss:**
  $$\text{Loss}_{\max} = -C_0 = -\$0.25 \text{ USDC}$$
- **Safety:** 100% deterministic. Even if the market snaps violently or the RPC goes offline, the loss can never exceed $0.25.
- **Wallet Preservation:** The operator wallet retains **$5.005 USDC** intact.

---

### Option B: Dynamic CLOB Limit Exit (Active Stop-Loss)
If the user insists on staking the full **$0.50 USDC** (buying $Q = 1.706$ shares at $P_{\text{entry}} = \$0.293$):
- **Stop Trigger Price:**
  $$P_{\text{stop}} = P_{\text{entry}} \times \left(1 - \frac{L_{\max}}{C_0}\right) = 0.293 \times \left(1 - \frac{0.25}{0.50}\right) = 0.293 \times 0.50 = \$0.1465 \text{ USDC}$$
- **Execution Mechanism:**
  - The daemon streams order book updates via WebSocket or 1-second REST polling.
  - If the best bid $P_{\text{bid}} \le \$0.1465$, the daemon cancels resting orders and submits an immediate market sell order (`Side.SELL`, `orderType: "FAK"`).
- **The Risk:** In late-candle volatility (seconds 260–295), order book bids frequently thin out. An aggressive seller might gap the bid from $\$0.18$ down to $\$0.05$, causing slippage that exceeds the $-\$0.25$ target.

> [!IMPORTANT]
> Because binary markets exhibit extreme liquidity evaporation in the final 30 seconds of a candle, **Option A (Deterministic $0.25 Sizing)** provides mathematically guaranteed stop-loss protection, whereas Option B carries order book gap risk.
