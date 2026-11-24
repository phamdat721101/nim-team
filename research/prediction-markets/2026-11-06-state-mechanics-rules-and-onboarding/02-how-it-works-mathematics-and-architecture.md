# How It Works: Mathematics and Architecture of Web3 Prediction Markets

Decentralized prediction markets are built on a modular combination of financial mathematics, game theory, and smart contract engineering. Unlike conventional DeFi lending or automated market makers, prediction markets deal with bounded binary outcome claims where the final value strictly resolves to either $1.00 (True) or $0.00 (False).

This document deconstructs the core mathematical formulations, smart contract mechanics of the Gnosis Conditional Tokens Framework (CTF), the hybrid Central Limit Order Book (CLOB), and the UMA Optimistic Oracle (OOv3) resolution lifecycle.

---

## 1. Mathematical Formulations

```
+-----------------------------------------------------------------------------------+
|                              BINARY MARKET FORMULATION                            |
|                                                                                   |
|  Outcome Space:  Ω = { YES, NO }                                                  |
|  Market Prices:  P(YES) ∈ (0.00, 1.00),  P(NO) ∈ (0.00, 1.00)                    |
|  Conservation Invariant:  P(YES) + P(NO) = $1.00                                   |
|  Payout Vector:  R_YES = [1.00, 0.00],  R_NO = [0.00, 1.00]                       |
+-----------------------------------------------------------------------------------+
```

### 1.1 Implied Probability and Expected Value
In an efficient, liquid prediction market with zero transaction fees, the price of an outcome token represents the market's risk-neutral implied probability of that outcome occurring:
$$\mathbb{E}[V_{\text{YES}}] = P(\text{YES}) \times \$1.00 + (1 - P(\text{YES})) \times \$0.00 = P(\text{YES})$$
If a YES token trades at $\$0.64$, the collective consensus assigns a $64\%$ probability to the event occurring.

### 1.2 Binary Parity Arbitrage
Because $1.00$ collateral unit always mints exactly $1$ YES token and $1$ NO token, market prices must sum to $\$1.00$. Any deviation creates an immediate, mathematically guaranteed arbitrage opportunity:

#### Case A: Under-Parity Discount ($P(\text{YES}) + P(\text{NO}) < \$1.00$)
- **Condition:** Suppose YES trades at $\$0.47$ and NO trades at $\$0.49$ ($P_Y + P_N = \$0.96$).
- **Arbitrage Action:**
  1. Buy $10,000$ YES tokens on the order book for $\$4,700$.
  2. Buy $10,000$ NO tokens on the order book for $\$4,900$.
  3. Total capital expended: $\$9,600$.
  4. Call `mergePositions` on the Conditional Tokens contract, burning the $10,000$ pairs to redeem $10,000$ USDC collateral.
  5. **Risk-Free Profit:** $\$10,000 - \$9,600 = \$400$ ($4.17\%$ instant return).

#### Case B: Over-Parity Premium ($P(\text{YES}) + P(\text{NO}) > \$1.00$)
- **Condition:** Suppose YES trades at $\$0.53$ and NO trades at $\$0.51$ ($P_Y + P_N = \$1.04$).
- **Arbitrage Action:**
  1. Deposit $10,000$ USDC into `splitPosition` to mint $10,000$ YES and $10,000$ NO tokens.
  2. Sell $10,000$ YES tokens on the order book for $\$5,300$.
  3. Sell $10,000$ NO tokens on the order book for $\$5,100$.
  4. Total revenue received: $\$10,400$.
  5. **Risk-Free Profit:** $\$10,400 - \$10,000 = \$400$ ($4.00\%$ instant return).

Because high-frequency algorithmic bots continuously monitor both sides of the book, spreads rarely deviate from $\$1.00$ by more than $0.2\%$ for more than a few seconds.

---

## 2. Liquidity Mechanisms: CLOB vs. AMM vs. LMSR

```mermaid
graph TD
    A["Liquidity Mechanisms"] --> B["LMSR (Logarithmic Market Scoring Rule)<br/>Continuous subsidy; bounded loss; high math overhead"]
    A --> C["CPMM / AMM (x * y = k)<br/>Severe LVR; high slippage; illiquid near extremes"]
    A --> D["Hybrid CLOB (Modern Standard)<br/>Off-chain matching + on-chain EIP-712 settlement<br/>Zero-fee quote cancels, sub-cent spreads"]
```

### 2.1 Why Traditional AMMs Failed
Early decentralized prediction markets (such as Augur v2 and Omen) attempted to use Uniswap-style Constant Product Market Makers ($x \cdot y = k$). This model proved fundamentally ill-suited for binary options:
1. **Asymmetric Information & LVR:** Real-world news arrives discretely. When breaking news hits, informed traders immediately pick off passive LP liquidity before the pool price adjusts, creating massive Loss-Versus-Rebalancing (LVR).
2. **Capital Inefficiency at the Extremes:** When probability shifts to $98\%$, an AMM requires enormous capital reserves to push the price to $99\%$, resulting in severe slippage.

### 2.2 The Logarithmic Market Scoring Rule (LMSR)
Pioneered by Robin Hanson, LMSR provides continuous liquidity with bounded creator loss. The cost function $C(\vec{q})$ for outstanding token quantities $\vec{q} = (q_1, q_2, \dots, q_n)$ with liquidity parameter $b$ is:
$$C(\vec{q}) = b \ln \left( \sum_{i=1}^n e^{q_i / b} \right)$$
The instantaneous price of outcome $i$ is:
$$p_i(\vec{q}) = \frac{\partial C}{\partial q_i} = \frac{e^{q_i / b}}{\sum_{j=1}^n e^{q_j / b}}$$
- **Advantage:** Always provides liquidity regardless of market depth; maximum market creator subsidy is strictly bounded by $b \ln(n)$.
- **Disadvantage:** The market maker always loses money in aggregate to informed traders; requires an active subsidy to incentivize market creation.

### 2.3 The Hybrid CLOB Architecture (Polymarket Standard)
The prevailing standard is an off-chain Central Limit Order Book (CLOB) with on-chain cryptographic settlement:
- **Order Creation:** Traders sign limit orders off-chain using EIP-712 typed structured data.
- **Order Management:** Submitting, amending, and canceling orders occurs via HTTP REST / WebSocket APIs at microsecond latencies with zero gas fees.
- **Execution:** When two orders match, the matching engine submits both orders and signatures to the on-chain `CTFExchange.sol` contract, which executes the atomic token swap and updates balances.

---

## 3. Smart Contract Architecture: Gnosis CTF

The Gnosis Conditional Tokens Framework (`ConditionalTokens.sol`) is the universal smart contract foundation for prediction markets.

```mermaid
sequenceDiagram
    autonumber
    actor Maker as Trader / Market Maker
    participant CTF as ConditionalTokens.sol
    participant USDC as Collateral (USDC.e)
    participant Exchange as CTFExchange.sol
    participant Oracle as UMA OOv3

    Note over CTF: 1. Market Initialization
    Maker->>CTF: prepareCondition(oracle, questionId, 2)
    CTF-->>CTF: conditionId = keccak256(oracle, questionId, 2)

    Note over Maker,CTF: 2. Position Splitting
    Maker->>USDC: approve(CTF, $1000)
    Maker->>CTF: splitPosition(USDC, 0x0, conditionId, [1, 2], $1000)
    CTF->>USDC: transferFrom(Maker, CTF, $1000)
    CTF-->>Maker: Mint 1000 YES + 1000 NO (ERC-1155)

    Note over Maker,Exchange: 3. Off-chain Trading
    Maker->>Exchange: EIP-712 Signed Orders matched by Operator

    Note over Oracle,CTF: 4. Oracle Resolution
    Oracle->>CTF: reportPayouts(questionId, [1, 0])

    Note over Maker,CTF: 5. Redemption
    Maker->>CTF: redeemPositions(USDC, 0x0, conditionId, [1])
    CTF->>USDC: transfer(Maker, $1000)
```

### 3.1 Key Identifier Formulations
1. **Condition ID:**
   $$\text{conditionId} = \text{keccak256}(\text{abi.encodePacked}(\text{oracleAddress}, \text{questionId}, \text{outcomeSlotCount}))$$
2. **Collection ID:**
   Represents a collection of outcomes under a parent condition:
   $$\text{collectionId} = \text{keccak256}(\text{abi.encodePacked}(\text{parentCollectionId}, \text{conditionId}, \text{indexSet}))$$
   For a binary condition, `indexSet = 1` represents YES (binary `01`), and `indexSet = 2` represents NO (binary `10`).
3. **Position ID (ERC-1155 Token ID):**
   $$\text{positionId} = \text{uint256}(\text{keccak256}(\text{abi.encodePacked}(\text{collateralToken}, \text{collectionId})))$$

### 3.2 Core Contract Interface (`IConditionalTokens.sol`)

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IConditionalTokens {
    event ConditionPreparation(bytes32 indexed conditionId, address indexed oracle, bytes32 indexed questionId, uint outcomeSlotCount);
    event PositionSplit(address indexed stakeholder, address collateralToken, bytes32 indexed parentCollectionId, bytes32 indexed conditionId, uint[] partition, uint amount);
    event PositionsMerge(address indexed stakeholder, address collateralToken, bytes32 indexed parentCollectionId, bytes32 indexed conditionId, uint[] partition, uint amount);
    event PayoutRedemption(address indexed redeemer, address indexed collateralToken, bytes32 indexed parentCollectionId, bytes32 conditionId, uint[] indexSets, uint payout);

    function prepareCondition(address oracle, bytes32 questionId, uint outcomeSlotCount) external;
    function reportPayouts(bytes32 questionId, uint[] calldata payouts) external;
    function splitPosition(address collateralToken, bytes32 parentCollectionId, bytes32 conditionId, uint[] calldata partition, uint amount) external;
    function mergePositions(address collateralToken, bytes32 parentCollectionId, bytes32 conditionId, uint[] calldata partition, uint amount) external;
    function redeemPositions(address collateralToken, bytes32 parentCollectionId, bytes32 conditionId, uint[] calldata indexSets) external;
    function getPayoutOutcomeSlotCount(bytes32 conditionId) external view returns (uint);
    function payoutDenominator(bytes32 conditionId) external view returns (uint);
    function payoutNumerators(bytes32 conditionId, uint outcomeIndex) external view returns (uint);
}
```

---

## 4. Oracle Resolution: UMA Optimistic Oracle v3 (OOv3)

Polymarket relies on UMA's Optimistic Oracle v3 to resolve complex, textual prediction markets.

```mermaid
stateDiagram-v2
    [*] --> Asserted: Proposer posts claim + $750 USDC Bond
    Asserted --> Settled: 2-Hour Liveness elapses without dispute
    Asserted --> Disputed: Disputer posts matching $750 USDC Bond
    Disputed --> DVM_Voting: Escalates to UMA Tokenholders (Commit-Reveal)
    DVM_Voting --> Resolved_Asserter: UMA stakers confirm asserter is correct
    DVM_Voting --> Resolved_Disputer: UMA stakers confirm disputer is correct
    Resolved_Asserter --> Settled: Asserter receives bond + disputer bond reward
    Resolved_Disputer --> Settled: Disputer receives bond + asserter bond reward
    Settled --> [*]: Calls reportPayouts() on ConditionalTokens.sol
```

### 4.1 The 4-Phase Lifecycle
1. **Assertion Phase:** 
   When a market reaches its expiry date, any participant (asserter) calls `assertTruthWithDefaults()` on UMA OOv3, asserting the outcome (e.g. `YES`) and depositing the minimum bond (typically $750 USDC).
2. **Liveness / Challenge Window:** 
   A 2-hour countdown timer begins. During this window, any participant can inspect the assertion against the market's written resolution rules.
3. **Dispute Phase (Escalation):** 
   If an assertion is deemed incorrect or malicious, a disputer calls `disputeAssertion()`, depositing a matching $750 USDC bond. The assertion is immediately frozen and escalated to the UMA Data Verification Mechanism (DVM).
4. **DVM Voting & Settlement:** 
   UMA token stakers vote during a 48–96 hour commit-reveal cycle. The side supported by the majority vote receives their bond returned plus a substantial fraction of the loser's slashed bond. The winning outcome is then automatically reported to `CTFExchange` and `ConditionalTokens.sol`.

---

## 5. EIP-712 Order Structure on `CTFExchange.sol`

Traders authorize trades without spending gas by signing structured EIP-712 typed data payloads.

```typescript
// EIP-712 Domain and Type Definition for Polymarket CTFExchange
export const EIP712_TYPES = {
  EIP712Domain: [
    { name: "name", type: "string" },
    { name: "version", type: "string" },
    { name: "chainId", type: "uint256" },
    { name: "verifyingContract", type: "address" }
  ],
  Order: [
    { name: "salt", type: "uint256" },
    { name: "maker", type: "address" },
    { name: "signer", type: "address" },
    { name: "taker", type: "address" },
    { name: "tokenId", type: "uint256" },
    { name: "makerAmount", type: "uint256" },
    { name: "takerAmount", type: "uint256" },
    { name: "expiration", type: "uint256" },
    { name: "nonce", type: "uint256" },
    { name: "feeRateBps", type: "uint256" },
    { name: "side", type: "uint8" }, // 0 = BUY, 1 = SELL
    { name: "signatureType", type: "uint8" } // 0 = EOA, 1 = POLY_PROXY, 2 = POLY_GNOSIS_SAFE
  ]
};
```
When an operator matches a BUY order and a SELL order, it invokes `fillOrders()` on `CTFExchange.sol`, which validates the cryptographic signatures, verifies that maker token balances and allowances are sufficient, and executes the ERC-1155 / ERC-20 transfer in a single atomic transaction.
