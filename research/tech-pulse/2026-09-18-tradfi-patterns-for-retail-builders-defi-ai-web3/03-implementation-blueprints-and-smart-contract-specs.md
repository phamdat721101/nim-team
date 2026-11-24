# 03 — Implementation Blueprints & Smart Contract Specifications

> *Production-ready architectural blueprints, Solidity interfaces, and state machine diagrams for the highest-leverage TradFi translations buildable by solo developers.*

---

## 1. Blueprint 1: The Agentic JIT Auto-Sweep Module

### Architectural Flow
The Auto-Sweep module acts as an execution hook attached to an AI agent's smart account (Safe, ERC-4337, or EIP-7702 account).

```
   AGENT SMART ACCOUNT (EIP-7702 / ERC-4337)
   ┌─────────────────────────────────────────────────────────────┐
   │                                                             │
   │  [ Incoming Transaction: Pay $0.10 x402 API Invoice ]       │
   │                                                             │
   │  Step 1: Check EOA cash balance (e.g. $0.02 liquid)         │
   │  Step 2: JIT Module intercepts: Need $0.08 deficit          │
   │  Step 3: Instant Flash-Unwind $0.08 from Morpho/Pendle PT   │
   │  Step 4: Settle $0.10 payment to API merchant               │
   │  Step 5: Emit JITSweepTelemetry (accounting yield saved)    │
   │                                                             │
   └──────────────────────────────┬──────────────────────────────┘
                                  │
                                  ▼
   ┌─────────────────────────────────────────────────────────────┐
   │                    UNDERLYING YIELD PREREQUISITES           │
   │  - Morpho Blue Curated Vault (Steakhouse / Gauntlet USDC)   │
   │  - Pendle PT-USDC (Short duration: 7 to 30 days)            │
   └─────────────────────────────────────────────────────────────┘
```

### Solidity Interface Specification

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

interface IAgentJITSweepModule {
    struct SweepConfig {
        address yieldTarget;       // e.g. Morpho Vault (ERC-4626) or Pendle Router
        address underlyingToken;   // e.g. USDC (0xaf88d065e77c8cC2239327C5EDb3A432268e5831)
        uint256 targetBuffer;      // Liquid reserve left in wallet (e.g. 5 USDC)
        uint256 performanceFeeBps; // Protocol fee on generated yield (e.g. 1000 = 10%)
        address feeRecipient;      // Retail builder treasury address
    }

    event SweptToYield(address indexed agent, uint256 amountSwept, address indexed target);
    event JITUnwound(address indexed agent, uint256 amountUnwound, uint256 deficitCovered);
    event PerformanceFeeCollected(address indexed agent, uint256 feeAmount);

    /// @notice Sweeps all idle tokens exceeding targetBuffer into yield protocol
    function sweepIdleCapital(address agent) external returns (uint256 sweptAmount);

    /// @notice Unwinds exact deficit needed right before transaction execution
    /// @dev Called by Smart Account preflight hook or flash-unwind wrapper
    function jitUnwind(address agent, uint256 deficitRequired) external returns (uint256 unwoundAmount);

    /// @notice Harvests accumulated yield, deducts performance fee, and rebalances
    function harvestAndRebalance(address agent) external returns (uint256 netYield);
}
```

---

## 2. Blueprint 2: The Programmable Machine Letter of Credit (P-LC)

### State Machine Lifecycle

```
  ┌─────────────┐   Lock Funds & Set Predicate    ┌────────────┐
  │   CREATED   │ ──────────────────────────────► │   FUNDED   │
  └─────────────┘                                 └─────┬──────┘
                                                        │
                      ┌─────────────────────────────────┴───────────────────┐
                      │                                                     │
       Valid Cryptographic Proof                             Deadline T Expires
       Submitted Before T                                    With No Valid Proof
                      ▼                                                     ▼
         ┌─────────────────────────┐                           ┌─────────────────────────┐
         │  DELIVERED & SETTLED    │                           │    EXPIRED & REFUNDED   │
         │ (Funds released to      │                           │ (100% Principal auto-   │
         │  service-provider agent)│                           │  reverted to buyer)     │
         └─────────────────────────┘                           └─────────────────────────┘
```

### Solidity Interface Specification

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

interface IMachineLetterOfCredit {
    enum LCState { NONEXISTENT, FUNDED, SETTLED, REFUNDED }

    enum VerificationType { 
        TEE_ATTESTATION,    // Cryptographic signature from SGX/TDX enclave (0G/Phala)
        ZKTLS_PROOF,        // Zero-knowledge web TLS proof (TLSNotary/Reclaim)
        STORAGE_MERKLE_ROOT // Inclusion proof of file uploaded to decentralized storage
    }

    struct LetterOfCredit {
        address buyerAgent;          // Client agent commissioning the task
        address sellerAgent;         // Worker agent executing the task
        address paymentToken;        // e.g. USDC or RLUSD
        uint256 depositAmount;       // Escrowed amount (e.g. 50 USDC)
        uint256 protocolFeeBps;      // Retail builder fee (e.g. 35 bps = 0.35%)
        uint256 deadline;            // Unix timestamp after which refund is enabled
        VerificationType vType;      // Type of proof required for release
        bytes32 expectedSpecHash;    // keccak256 hash of agreed task PRD / requirements
        address trustedSigner;       // Public key of oracle/TEE signer (if applicable)
        LCState state;
    }

    event LCOpened(bytes32 indexed lcId, address indexed buyer, address indexed seller, uint256 amount);
    event LCSettled(bytes32 indexed lcId, address indexed seller, uint256 netPayout, uint256 feePaid);
    event LCRefunded(bytes32 indexed lcId, address indexed buyer, uint256 refundAmount);

    /// @notice Opens a new programmatic Letter of Credit and transfers funds into escrow
    function openLC(
        address seller,
        address paymentToken,
        uint256 amount,
        uint256 durationSeconds,
        VerificationType vType,
        bytes32 specHash,
        address trustedSigner
    ) external returns (bytes32 lcId);

    /// @notice Submits cryptographic proof of completed task; triggers instant release
    function settleWithProof(
        bytes32 lcId,
        bytes calldata proofPayload,
        bytes calldata signature
    ) external returns (bool success);

    /// @notice Allows buyer agent to claw back funds if deadline passed without delivery
    function refundExpiredLC(bytes32 lcId) external returns (bool success);
}
```

### Gas & Cost Efficiency
- **Deployment Cost:** Under 280 lines of Solidity code (~$0.40 on Arbitrum/Base).
- **Execution Cost:**
  - `openLC`: ~55,000 gas (~$0.003 on Arbitrum).
  - `settleWithProof`: ~65,000 gas (~$0.004 on Arbitrum).
- **Speed:** Instant, trustless settlement in under 1 block (250ms on Arbitrum).

---

## 3. Blueprint 3: Two-Tranche First-Loss Vault (CMO Translation)

### The Waterfall Payment Engine
An ERC-4626 compliant wrapper deploying capital into isolated **Morpho Blue** markets:

```
Total Lending Interest Accrued (e.g., $10,000)
                │
                ▼
   ┌─────────────────────────────┐
   │ 1. Senior Protected Share   │ ──► Pays guaranteed 6% APY ($5,400) to Senior Lenders
   └──────────────┬──────────────┘
                  │
                  ▼
   ┌─────────────────────────────┐
   │ 2. Retail Builder Protocol  │ ──► Collects 10% Performance Fee ($460)
   └──────────────┬──────────────┘
                  │
                  ▼
   ┌─────────────────────────────┐
   │ 3. Junior First-Loss Share  │ ──► Captures remaining $4,140 on $100k capital
   └─────────────────────────────┘     (Supercharged 41.4% APY!)
```

### Loss Waterfall Mechanics
1. **Normal State ($0\%$ Default):** Senior depositors receive steady $6\%$ APY; Junior depositors earn $30\% - 45\%$ supercharged APY.
2. **Adverse Shock Event ($5\%$ Bad Debt in Morpho Market):**
   - The $\$50,000$ loss is deducted **$100\%$ from the Junior Tranche**.
   - Senior Tranche balance remains **$100\%$ intact** ($\$900,000 \to \$900,000$).
   - Senior depositors experience zero loss; Junior capital absorbs the shock.
3. **Catastrophic Shock ($>15\%$ Default):**
   - Junior Tranche is wiped to $0$.
   - Senior Tranche absorbs only the residual excess loss beyond the $15\%$ junior buffer.
