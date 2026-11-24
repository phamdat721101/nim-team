# Mechanics and Architecture by Network: Kalshi, Base, Solana, and Arbitrum

Prediction market implementations vary dramatically depending on whether they operate on centralized clearinghouses, EVM Layer 2 rollups, high-throughput SVM chains, or peer-to-pool protocol backends.

This document examines the specific smart contract interfaces, cryptographic mechanics, fee formulas, and execution flows for Kalshi, Limitless (Base L2), Drift BET (Solana), and Azuro Protocol (Arbitrum/Base).

---

## 1. Kalshi: Centralized Clearinghouse & The Parabolic Fee Curve

Kalshi does not use smart contracts; all contracts are registered as derivative event contracts under CFTC regulation, matched off-chain, and cleared by Kalshi's Derivatives Clearing Organization (DCO).

```
+-----------------------------------------------------------------------------------+
|                            KALSHI FEE FORMULATION                                 |
|                                                                                   |
|  Taker Fee Formula:                                                               |
|         Fee_taker = ceil[ M * 0.07 * C * P * (1 - P) ]                            |
|                                                                                   |
|  Maker Fee Formula:                                                               |
|         Fee_maker = ceil[ M * 0.0175 * C * P * (1 - P) ]   (or $0 on key books)   |
|                                                                                   |
|  Where:                                                                           |
|    P = Contract Price ($0.01 to $0.99)                                            |
|    C = Contract Count                                                             |
|    M = Contract Multiplier (Default = 1)                                          |
+-----------------------------------------------------------------------------------+
```

### 1.1 The Mathematical Magic of the $P(1 - P)$ Parabola
Because fees are scaled by the quadratic term $P(1 - P)$, Kalshi's fee structure heavily favors trading near the probability boundaries ($0.01$ or $0.99$):
- **At the Midpoint ($P = \$0.50$):**
  $$P(1 - P) = 0.50 \times 0.50 = 0.25$$
  $$\text{Taker Fee} = 0.07 \times 0.25 = \$0.0175 \quad (1.75 \text{ cents per contract})$$
- **Near the Boundaries ($P = \$0.95$ or $P = \$0.05$):**
  $$P(1 - P) = 0.95 \times 0.05 = 0.0475$$
  $$\text{Taker Fee} = 0.07 \times 0.0475 = \$0.0033 \quad (0.33 \text{ cents per contract})$$
- **Strategic Impact:** Institutional market makers pay over **$80\%$ lower fees** when trading high-probability resolution compression events (e.g., FOMC rate cuts trading at $95\%$), making late-stage basis trades enormously profitable.

---

## 2. Limitless on Base L2: EIP-4844 Blob Execution & Custom CTF

Limitless operates on **Base (Chain ID 8453)**, leveraging Ethereum Layer 2 data blobs to execute high-velocity binary markets with sub-cent overhead.

```mermaid
sequenceDiagram
    autonumber
    actor Trader as Algorithmic Trader
    participant Router as Limitless Router (0x8b39414...)
    participant CTF as Base CTF Contract
    participant USDC as Native Circle USDC (0x83358...)

    Trader->>USDC: approve(Router, amount)
    Trader->>Router: createPosition(marketId, outcome, amount)
    Router->>USDC: transferFrom(Trader, CTF, amount)
    Router->>CTF: mintOutcomeShares(Trader, marketId, outcome)
    Note over CTF: Mints ERC-1155 Outcome Shares
    Note over Trader: Gas Cost: $0.0008 (Base Blob EIP-4844)
```

### 2.1 Core Base Contract Functions
```solidity
// Interface representation of Limitless Base Core
interface ILimitlessRouter {
    function createMarket(
        string calldata question,
        uint256 expirationTimestamp,
        address collateralToken,
        address oracle
    ) external returns (bytes32 marketId);

    function splitShares(bytes32 marketId, uint256 collateralAmount) external;
    function mergeShares(bytes32 marketId, uint256 sharesAmount) external;
    function claimWinnings(bytes32 marketId) external;
}
```

### 2.2 Why Base L2 Beats Polygon for High-Frequency Micro-Markets
1. **Sub-Cent Predictability:** Base gas fees consistently fluctuate between **0.005 and 0.02 Gwei**, translating to less than $\$0.001$ per trade.
2. **Native Circle USDC:** Base uses native Circle USDC (`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`), eliminating the bridge risk and de-peg concerns associated with Polygon’s legacy `USDC.e`.
3. **Coinbase Smart Wallet Integration:** Supports passkey-based account abstraction, allowing users to trade without seed phrases or gas tokens.

---

## 3. Drift BET on Solana: Unified Margin & The Hybrid DLOB

Drift BET on Solana breaks completely away from EVM paradigms by eliminating isolated prediction market balances.

```mermaid
flowchart TD
    subgraph User_Solana_Account["Unified Margin Account (Drift UserAccount)"]
        A["Staked SOL ($50,000)<br/>Earns 7.2% Staking Yield"]
        B["Deposited USDC ($30,000)<br/>Earns 8.5% Lending APR"]
        C["Total Collateral Value = $80,000"]
    end

    User_Solana_Account --> D["Perpetual Futures Position<br/>(Long SOL-PERP: $25,000 margin)"]
    User_Solana_Account --> E["Drift BET Prediction Position<br/>(Buy YES on Fed Cut: $15,000 margin)"]
    User_Solana_Account --> F["Free Excess Collateral = $40,000"]

    G["Pyth Network Oracle (~400ms)"] -->|Health Checks| User_Solana_Account
```

### 3.1 The Three Pillars of Drift's Hybrid DLOB
1. **Virtual AMM (vAMM):** A continuous algorithmic curve anchored to dynamic oracle midpoints. Ensures every market has baseline liquidity, even if external limit orders are empty.
2. **Decentralized Limit Order Book (DLOB):** Limit orders are submitted as Solana program instructions, indexed by decentralized off-chain nodes, and settled deterministically on-chain.
3. **Just-In-Time (JIT) Keeper Auctions:** When a market order is placed, it triggers a 5-slot (~2 second) Dutch auction. Automated keeper bots compete to fill the order at tighter spreads than the resting book, delivering zero slippage to retail users.

### 3.2 Pyth Network Oracle Safeguards
Drift incorporates Pyth's real-time **confidence intervals** into margin checks:
$$\text{Margin Value} = \text{Price} \pm \text{Confidence Interval}$$
If high volatility expands the confidence interval, Drift's risk engine dynamically restricts new prediction borrowing, preventing flash-loan attacks or oracle exploit liquidations.

---

## 4. Azuro Protocol: B2B Peer-to-Pool Shared Liquidity

Unlike order book exchanges, Azuro on Arbitrum and Base uses a **Peer-to-Pool** architecture inspired by Uniswap and traditional reinsurance pools.

```mermaid
flowchart LR
    LP["Liquidity Providers (LPs)"] -->|Deposit USDT/USDC| POOL["Azuro Pooled Core (Core.sol)"]
    POOL -->|Underwrites Bets| BETTORS["Bettors on 30+ dApps (Bookmaker.xyz, etc.)"]
    BETTORS -->|Pay Spread & Losses| POOL
    POOL -->|Yield Distributions (15-35% APR)| LP
    FRONTEND["Frontend Operator"] -->|Routes Bets via Azuro SDK| POOL
    POOL -->|1.5% - 3.0% Guaranteed Commission| FRONTEND
```

### 4.1 Core Contract Architecture
- **`Core.sol`:** Holds the primary liquidity reserve and manages overall risk exposure across all sports and event categories.
- **`LP.sol`:** ERC-4626 compliant liquidity vault. LPs deposit stablecoins and receive yield-bearing `AzuroLP` tokens.
- **`AzuroBet.sol`:** When a user places a bet, `AzuroBet.sol` mints a non-fungible token (NFT) or ERC-1155 token representing the bet slip. Winning slips are redeemed directly from `Core.sol`.

### 4.2 Dynamic Odds Calculation Formula
Azuro calculates real-time odds based on the pool's net exposure:
$$\text{Multiplier} = \text{Base Odds} \times \left( 1 - \frac{\text{Net Exposure}}{\text{Max Pool Risk Parameter}} \right)$$
As bets heavily favor one side, the contract automatically skews the payout lower to disincentivize further one-sided accumulation, protecting LP capital from systemic risk.
