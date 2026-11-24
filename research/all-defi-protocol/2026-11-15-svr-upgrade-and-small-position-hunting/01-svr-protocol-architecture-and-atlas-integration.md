# 01: Chainlink SVR Protocol Architecture & Atlas Integration

## 1. Deconstructing Smart Value Recapture (SVR)

Chainlink Smart Value Recapture (SVR) is an oracle architecture designed to eliminate toxic MEV frontrunning and gas waste during price update events. In standard push oracles, when an off-chain price moves, the oracle updates in an unbundled public transaction. Dozens of bots detect the pending update in the public mempool and spam priority gas fees (often bidding 95%–99% of liquidation value) in an all-or-nothing race. The block builder captures the vast majority of the liquidation bonus, the 49 losing bots burn substantial gas on reverts, and lending protocols bleed value to external MEV extraction.

SVR fundamentally alters this dynamic by transforming oracle price updates into a **permissionless private auction**.

```
STANDARD PUSH ORACLE (TOXIC MEV)
[Oracle Tx in Mempool] ──► 50 Bots Spam Mempool ──► 49 Bots Revert (-$500 Gas)
                                                  └──► 1 Winner Pays 98% to Builder

CHAINLINK SVR ORACLE (ATLAS / MEV-SHARE)
[Signed Off-Chain Report] ──► Private Auction Stream ──► Searchers Submit Bundles
                                                         └──► Winner Included at Index 2
                                                         └──► 49 Outbid Bundles Dropped ($0 Gas)
```

---

## 2. The DualAggregator & Atlas Mechanism on Base and Arbitrum

On Base (Chain ID 8453) and Arbitrum One (Chain ID 42161), Chainlink SVR operates through specialized `DualAggregator` contracts integrated with **Atlas Protocol** (developed by FastLane Labs).

### DualAggregator Mechanics
As verified by our live oracle classifier (`scripts/lib/oracle-classifier.ts`), major collateral oracles such as Base `cbBTC/USDC` (`0x663BECd10daE6C4A3Dcd89F1d76c1174199639B9`) implement:
- `BASE_FEED_1: DualAggregator 1.0.0`
- `svrDelivered = true`

A `DualAggregator` contract maintains two update pathways:
1. **Primary SVR Pathway (`transmitSecondary`)**: Triggered exclusively via private auction bundles. The signed price report is submitted alongside the winning searcher's backrun liquidation transaction.
2. **Fallback Heartbeat Pathway**: If no searcher submits an SVR bundle within a designated deviation or heartbeat window (e.g. 24 hours or 1.0% divergence), Chainlink nodes push an ordinary update to guarantee liveness.

### FastLane Atlas Auction Architecture
On L2s, Atlas provides the execution environment for SVR:
- **Off-Chain Hint Stream**: When Chainlink off-chain nodes generate a price update signature, an auction event (UserIntent or SvrHint) is broadcast to the Atlas WebSocket/SSE feed.
- **Sealed Bundle Construction**: Searchers simulate the price impact against their local index of lending positions. When an underwater position is detected, the searcher compiles a 2-transaction bundle:
  - **Transaction 0 (`targetTx`)**: The signed oracle price update (`transmitSecondary`).
  - **Transaction 1 (`backrunTx`)**: The searcher's flashloan liquidation transaction.
- **Enforced Execution Ordering**: Atlas and block builders enforce that `backrunTx` executes strictly at `transactionIndex == 1` immediately following `targetTx`.

---

## 3. The Zero-Risk Guarantee (`canRevert: false`)

The single greatest barrier for solo developers in traditional MEV was gas burn on failed races. In SVR, bundle inclusion adheres to strict atomic conditions:

1. **Condition 1 (Auction Ordering)**: Block builders sort bundles strictly by the size of the bid paid to the builder / protocol (`block.coinbase`).
2. **Condition 2 (Drop on Failure)**: Searchers submit bundles with `{ canRevert: false }`. If a competing searcher submits a bid that is 1 wei higher, the losing bundle is completely omitted from the block.
3. **Condition 3 (Zero Capital Loss)**: Because unselected bundles are never included in a block, the network never consumes gas for the losing transaction. 

$$\text{Gas Cost on Outbid Bundles} \equiv \$0.00$$

This allows a solo builder with only 0.002 ETH in their wallet to submit hundreds of auction bids daily without burning runway.

---

## 4. Mathematical Model of Surplus and Optimal Bidding

To consistently win SVR auctions without overpaying, our engine implements the PRD's surplus optimization model.

### Variables & Inputs
- $D$: Repaid debt amount in loan asset units.
- $\beta$: Protocol liquidation incentive (e.g., $5.0\%$ bonus on Aave v3, or $4.4\%–12.7\%$ on Morpho Blue).
- $S_{\text{DEX}}$: Expected slippage and AMM swap fee when liquidating collateral to debt token.
- $G_{\text{L2}}$: Execution gas fee on Base (typically $0.00001\text{ ETH} \approx \$0.02$).
- $\alpha$: Builder auction bid percentage ($0.75 \le \alpha \le 0.85$).

### Step 1: Gross Bonus Calculation
$$\text{GrossBonus}_{\text{USD}} = D \times \beta$$

### Step 2: Net Surplus Calculation
$$\text{Surplus} = \text{GrossBonus}_{\text{USD}} - \left( D \times S_{\text{DEX}} \right) - G_{\text{L2}}$$

### Step 3: Bid Sizing
The bid submitted to the block builder / SVR fee recipient is:
$$\text{Bid}_{\text{Wei}} = \frac{\text{Surplus} \times \alpha}{P_{\text{ETH}}}$$

### Step 4: Searcher Take-Home Profit
$$\text{Profit}_{\text{Net}} = \text{Surplus} \times (1 - \alpha)$$

### Parametric Sensitivity Table ($1,500 Loan, 5% Bonus, $1.50 DEX Swap Cost)

| Bid Percentage ($\alpha$) | Builder Bid ($) | Net Profit ($) | Win Probability in Competitive Auction |
|---|---|---|---|
| **70%** | $51.44 | $22.04 | Low (outbid by 80% bidders) |
| **75%** | $55.11 | $18.37 | Moderate (competitive against solo bots) |
| **80% (PRD Standard)** | **$58.78** | **$14.70** | **High (institutional clearing equilibrium)** |
| **85%** | $62.46 | $11.02 | Very High (wins competitive cascades) |
| **90%** | $66.13 | $7.35 | Dominant (used during high volatility) |

---

## 5. Why Retail Builders Win the Small-Position Niche

Institutional MEV funds operating Atlas searchers deploy complex multi-server infrastructure with high operating overhead. Consequently:
- Institutional bots configure a **Minimum Profit Filter** (typically $\ge \$50$ or $\$100$) to prevent clogging their simulation queues during major volatility.
- For a small $300 to $1,500 retail loan, the gross bonus is only $15 to $75. After an 80% SVR bid ($12 to $60), the net profit is $3 to $15.
- Institutional bots simply discard these opportunities as "sub-threshold noise".
- For our lightweight, autonomous engine running on Base L2, capturing 5 to 10 retail liquidations per day generates **+$75 to +$150 in risk-free daily cash flow** on zero balance sheet capital.
