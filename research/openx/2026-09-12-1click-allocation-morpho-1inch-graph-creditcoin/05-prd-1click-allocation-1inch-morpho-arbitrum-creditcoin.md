# PRD 011 — 1-Click Multi-Protocol Allocation & Gasless Deleveraging (1inch, Morpho Blue, Arbitrum Sepolia & Creditcoin Attestcoin)

**Status:** Approved / Ready for Implementation  
**Target:** `openx-portal` (Portal UI, Gateway Sidecar :7411, Research Agent Skill)  
**Author:** phamdat721101 (OpenX Portal)  
**Chains:** Arbitrum Sepolia (`421614`), Ethereum Sepolia (`11155111`), Creditcoin CC3 Testnet (`102031`)  
**Verification:** Gstack 15-Frame Review (42/42 Grade A) + `nim-deliver` E2E Contract  

---

## 1. Executive Summary & Problem Statement

In decentralized lending (such as Morpho Blue), allocating capital into an optimal yield position normally requires **four sequential, manual, error-prone on-chain transactions**:
1. `TokenA.approve(DEX_Router, amount)`
2. `DEX_Router.swap(TokenA -> CollateralAsset)`
3. `CollateralAsset.approve(LendingPool, swappedAmount)`
4. `LendingPool.supplyCollateral(CollateralAsset, onBehalf)`

For autonomous AI agents and web3 users, this multi-step friction causes:
* **Execution Failure Risk:** Market price slippage between swap and deposit leaves funds stranded in intermediate tokens.
* **Gas & Friction Burden:** Requires native ETH on the target network for every intermediate approval and interaction.
* **Lack of Continuous Risk Ingestion:** Once a position is opened, operators have no continuous microstructure monitoring or automated de-risking mechanisms.
* **Absence of Verifiable Proof:** Institutional auditors cannot verify whether an allocation was executed according to declared risk parameters without manually parsing block explorers.

### The Solution
PRD 011 delivers an end-to-end, production-grade architecture combining:
1. **1-Click Allocation:** Single atomic transaction via `OpenXAllocationZap.sol` or ERC-4337 Smart Account batching, swapping arbitrary wallet tokens (e.g. USDC) into Morpho Blue collateral (`wstETH`) via **1inch Aggregation Router V6**.
2. **Automated Carry Yield Strategy:** Captures Lido staking yield on gross collateral while borrowing debt at low utilization.
3. **1-Click Gasless Deleveraging:** De-risks the position via **1inch Fusion** (EIP-712 Dutch auction filled by professional resolvers with **zero user gas**) when LTV breaches $32\%$.
4. **Continuous Telemetry via The Graph:** Real-time ingestion of Morpho Blue market snapshots, kink utilization headroom ($U^*$), and oracle-DEX divergence.
5. **Cryptographic Attestation via Creditcoin Attestcoin:** Dual-chain relay anchoring the execution receipt to Ethereum Sepolia and verifying it on Creditcoin CC3 Testnet (`PrecompileBlockProver.verifySingle`), followed by archival to **0G Storage**.

---

## 2. End-to-End System Architecture

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   END-TO-END PIPELINE ARCHITECTURE                               │
├──────────────────────────┬─────────────────────────────┬─────────────────────────────────────────┤
│  1. 1-CLICK ALLOCATION   │  2. REAL-TIME MONITORING    │  3. CRYPTOGRAPHIC PROOF                 │
│  (1inch + Morpho Blue)   │  (The Graph Protocol)       │  (Creditcoin Attestcoin)                │
├──────────────────────────┼─────────────────────────────┼─────────────────────────────────────────┤
│ • User selects asset     │ • Query Morpho Subgraph     │ • User signs Arbitrum commitment        │
│ • 1inch Router V6 swap   │ • Ingest hourly utilization │ • Gateway verifies receipt on-chain     │
│ • Morpho supplyCollateral│ • Kink headroom calculation │ • Relayer anchors hash on Eth Sepolia   │
│ • Atomic Zap / ERC-4337  │ • Volatility & liquidations │ • CC3 Prover builds Merkle/Header proof │
│ • Zero-gas Fusion delever│ • Degraded fallback mode    │ • Attestcoin verifySingle confirms L1   │
└──────────────────────────┴─────────────────────────────┴─────────────────────────────────────────┘
```

---

## 3. Testnet Strategy: "wstETH Staking Carry + 1inch Gasless De-Risking"

### A. Strategy Financial Mechanics
* **Input Token:** Testnet USDC ($1,000$ USDC).
* **Swap Execution:** 1inch Aggregation Router V6 routes $100\%$ of USDC into `wstETH` across Arbitrum Sepolia liquidity pools (Uniswap v3, Camelot, Curve).
* **Collateral Supply:** Swapped `wstETH` is supplied into Morpho Blue as collateral.
* **Borrowing:** User borrows $280$ USDC against the collateral (initial $\\text{LTV} = 28.0\%$, well below the $91.5\%$ LLTV liquidation threshold).
* **Yield Capture:** User earns $\\approx 3.2\%$ staking yield on the full collateral value while paying minimal borrowing interest on the low-utilization USDC market.
* **Deleveraging Threshold:** If ETH price drops and LTV exceeds $32.0\%$, the operator executes an off-chain 1inch Fusion order to swap collateral and repay debt back down to $25.0\%$ LTV with **zero native gas**.

---

## 4. Smart Contract Specification: `OpenXAllocationZap.sol`

Deployable on Arbitrum Sepolia (`421614`).

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

interface IERC20 {
    function totalSupply() external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);
    function transfer(address recipient, uint256 amount) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
    function approve(address spender, uint256 amount) external returns (bool);
    function transferFrom(address sender, address recipient, uint256 amount) external returns (bool);
}

struct MarketParams {
    address loanToken;
    address collateralToken;
    address oracle;
    address irm;
    uint256 lltv;
}

interface IMorpho {
    function supplyCollateral(
        MarketParams memory marketParams,
        uint256 assets,
        address onBehalf,
        bytes calldata data
    ) external;

    function position(bytes32 id, address user) external view returns (
        uint256 supplyShares,
        uint128 borrowShares,
        uint128 collateral
    );
}

contract OpenXAllocationZap {
    address public immutable morphoBlue;
    address public immutable oneInchRouter;
    address public immutable owner;

    event AllocatedToMorpho(
        address indexed user,
        address indexed srcToken,
        address indexed collateralToken,
        uint256 srcAmount,
        uint256 collateralSupplied,
        bytes32 marketId
    );

    error SlippageExceeded(uint256 expected, uint256 received);
    error SwapFailed();
    error ZeroAddress();

    constructor(address _morphoBlue, address _oneInchRouter) {
        if (_morphoBlue == address(0) || _oneInchRouter == address(0)) revert ZeroAddress();
        morphoBlue = _morphoBlue;
        oneInchRouter = _oneInchRouter;
        owner = msg.sender;
    }

    struct ZapAllocationParams {
        address srcToken;
        uint256 srcAmount;
        uint256 minCollateralAmount;
        MarketParams marketParams;
        bytes oneInchCalldata;
    }

    /// @notice Execute 1-click swap and collateral supply to Morpho Blue
    function allocateToMorpho(ZapAllocationParams calldata params) external returns (uint256 collateralSupplied) {
        // 1. Pull source tokens from caller
        IERC20(params.srcToken).transferFrom(msg.sender, address(this), params.srcAmount);

        // 2. Approve 1inch Router
        IERC20(params.srcToken).approve(oneInchRouter, params.srcAmount);

        // 3. Execute 1inch swap via low-level calldata
        uint256 balanceBefore = IERC20(params.marketParams.collateralToken).balanceOf(address(this));
        (bool success, ) = oneInchRouter.call(params.oneInchCalldata);
        if (!success) revert SwapFailed();

        uint256 balanceAfter = IERC20(params.marketParams.collateralToken).balanceOf(address(this));
        collateralSupplied = balanceAfter - balanceBefore;

        if (collateralSupplied < params.minCollateralAmount) {
            revert SlippageExceeded(params.minCollateralAmount, collateralSupplied);
        }

        // 4. Approve Morpho Blue to pull collateral asset
        IERC20(params.marketParams.collateralToken).approve(morphoBlue, collateralSupplied);

        // 5. Supply collateral directly to Morpho Blue on behalf of msg.sender
        IMorpho(morphoBlue).supplyCollateral(
            params.marketParams,
            collateralSupplied,
            msg.sender, // Non-custodial: user directly owns the collateral position
            "0x"
        );

        bytes32 marketId = keccak256(abi.encode(params.marketParams));

        emit AllocatedToMorpho(
            msg.sender,
            params.srcToken,
            params.marketParams.collateralToken,
            params.srcAmount,
            collateralSupplied,
            marketId
        );

        // 6. Refund any residual source tokens
        uint256 remainingSrc = IERC20(params.srcToken).balanceOf(address(this));
        if (remainingSrc > 0) {
            IERC20(params.srcToken).transfer(msg.sender, remainingSrc);
        }
    }
}
```

---

## 5. 1inch Protocol Integration Details

### A. Aggregation Router V6 (Swap API)
The Gateway constructs the 1inch swap calldata via:
`GET https://api.1inch.dev/swap/v6.0/421614/swap`
* `src`: USDC address (`0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d`)
* `dst`: wstETH address (`0x2416092f143378750bb29b79eD961ab195CcEea5`)
* `amount`: Input amount in token units (6 decimals)
* `from`: `OpenXAllocationZap` address
* `receiver`: `OpenXAllocationZap` address
* `slippage`: `0.5` ($50\text{ bps}$)
* `disableEstimate`: `true`

### B. 1inch Fusion Protocol (Gasless Deleveraging)
When LTV reaches $32\%$, an EIP-712 Fusion intent is generated:
```json
{
  "domain": {
    "name": "1inch Aggregation Router",
    "version": "6",
    "chainId": 421614,
    "verifyingContract": "0x111111125421cA6dc452d289314280a0f8842A65"
  },
  "types": {
    "Order": [
      { "name": "makerAsset", "type": "address" },
      { "name": "takerAsset", "type": "address" },
      { "name": "makingAmount", "type": "uint256" },
      { "name": "takingAmount", "type": "uint256" },
      { "name": "maker", "type": "address" },
      { "name": "salt", "type": "uint256" }
    ]
  },
  "message": {
    "makerAsset": "0x2416092f143378750bb29b79eD961ab195CcEea5",
    "takerAsset": "0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d",
    "makingAmount": "85714200000000000",
    "takingAmount": "280000000",
    "maker": "0xUserWalletAddress",
    "salt": 1726145892019
  }
}
```
* **Settlement:** The winning resolver fills the order, paying all Arbitrum gas, and repays Morpho Blue debt via `morpho.repay(marketParams, 280000000, 0, user, "0x")`.

---

## 6. Continuous Telemetry Ingestion via The Graph

The research agent executes hourly GraphQL queries to monitor market microstructure:

```graphql
query GetMorphoMarketMicrostructure($marketId: ID!) {
  market(id: $marketId) {
    id
    lltv
    totalSupplyAssets
    totalBorrowAssets
    utilizationRate
    fee
  }
  marketHourlySnapshots(
    first: 24
    orderBy: timestamp
    orderDirection: desc
    where: { market: $marketId }
  ) {
    timestamp
    utilizationRate
    borrowRate
    supplyRate
    totalBorrowAssets
  }
}
```

### Risk & Headroom Computation
1. **Utilization Kink Headroom:**
   $$\\text{Headroom} = U^* - U_{\\text{current}} = 90.0\% - U_{\\text{current}}$$
2. **Current LTV:**
   $$\\text{LTV} = \\frac{\\text{Debt (USD)}}{\\text{Collateral (USD)}} = \\frac{\\text{BorrowAssets} \\times P_{\\text{USDC}}}{\\text{CollateralAssets} \\times P_{\\text{wstETH}}}$$
3. **Health Factor:**
   $$\\text{HF} = \\frac{\\text{Collateral (USD)} \\times \\text{LLTV}}{\\text{Debt (USD)}} = \\frac{1}{\\text{LTV}} \\times 0.915$$

---

## 7. Dual-Chain Cryptographic Attestation via Creditcoin Attestcoin

```
[Arbitrum Sepolia] ──────> [Ethereum Sepolia] ──────> [Creditcoin CC3 Testnet]
Commitment Registry         ReceiptAnchor.sol           Consensus Attestor Network
commit(reportHash)          anchorReceipt(receiptHash)  PrecompileBlockProver.verifySingle
                            Block Height Confirmed      Proof Stored on CC3 L1
```

1. **Commitment on Arbitrum:** User/Gateway commits statement SHA-256 hash to `StatementCommitmentRegistry` (`0x123FC5C0B2dBa03284BA259879E531DE59d0d1b3`).
2. **Receipt Anchoring on Ethereum Sepolia:** Gateway relayer anchors receipt hash to `ReceiptAnchor.sol` (`0x6a1061dc00B8D636000c2C2e95a28e40c1096A7d`).
3. **Consensus Attestation on Creditcoin CC3:** CC3 consensus nodes confirm the Ethereum Sepolia block header. Gluwa USC SDK fetches the Merkle inclusion proof and executes `PrecompileBlockProver.verifySingle(...)` on Creditcoin CC3 (`102031`).
4. **0G Storage Archival:** Immutable statement JSON and attestation proof are permanently archived to 0G decentralized storage.

---

## 8. Verified Testnet Contract Registry

| Entity | Chain | Address / Identifier |
|---|---|---|
| **Morpho Blue Core** | Arbitrum Sepolia (`421614`) | `0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb` |
| **1inch Aggregation Router V6** | Arbitrum Sepolia (`421614`) | `0x111111125421cA6dc452d289314280a0f8842A65` |
| **Mock USDC (Loan)** | Arbitrum Sepolia (`421614`) | `0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d` |
| **Mock wstETH (Collateral)** | Arbitrum Sepolia (`421614`) | `0x2416092f143378750bb29b79eD961ab195CcEea5` |
| **Morpho Oracle Adapter** | Arbitrum Sepolia (`421614`) | `0x3201476f414436531478BFF6B55E57cDE9181a95` |
| **AdaptiveCurveIRM** | Arbitrum Sepolia (`421614`) | `0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC` |
| **StatementCommitmentRegistry** | Arbitrum Sepolia (`421614`) | `0x123FC5C0B2dBa03284BA259879E531DE59d0d1b3` |
| **ReceiptAnchor** | Ethereum Sepolia (`11155111`)| `0x6a1061dc00B8D636000c2C2e95a28e40c1096A7d` |
| **Creditcoin Precompile Prover** | Creditcoin CC3 (`102031`) | `0x0000000000000000000000000000000000000fd1` |

---

## 9. Security & Safety Invariants

1. **Strict Non-Custodial Invariant:** The Zap contract never holds user funds or retains collateral shares. `onBehalf = msg.sender` ensures the caller is the sole owner.
2. **Slippage Cap ($50\text{ bps}$):** If `collateralReceived < minCollateralAmount`, the Zap contract unconditionally reverts.
3. **Hard LTV Ceiling ($40.0\%$):** The Gateway rejects any allocation or borrow proposal that would result in $\\text{LTV} > 40.0\%$.
4. **Graceful Subgraph Fallback:** If The Graph times out, the agent falls back to direct on-chain RPC reads and flags data quality as `degraded` without breaking execution.
5. **Bounded Attestation Polling:** CC3 attestation checks preserve `pending_creditcoin_attestation` status instead of throwing premature failure errors during block confirmation delays.
