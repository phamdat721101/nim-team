# 03 — Base Network Tech Stack: Web3 Applications, Smart Contract Systems & Architectural Patterns

> **Date:** 2026-10-10  
> **Topic:** [Base Network](../README.md)  
> **Target Audience:** Web3 Protocol Architects, Smart Contract Engineers, and AI Agent System Developers  
> **Scope:** Full-stack architectural breakdown of the Base ecosystem, developer primitives, smart contract design patterns, and application blueprints.

---

## 1. Architectural Overview: The 5-Layer Base Tech Stack

Base is built on the **OP Stack** (Optimism Collective's open-source modular framework) and incubated by Coinbase. Its technical architecture differs fundamentally from traditional monolithic L1s and legacy L2s across five integrated layers:

```
+===================================================================================+
| Layer 5: Distribution & Consumer Surfaces                                         |
|  - Samsung Wallet (USDC via Coinbase Prime)  - Base App (formerly Coinbase Wallet) |
|  - Farcaster Frames v2 / Mini-apps          - Telegram Web3 Mini-Apps             |
+===================================================================================+
                                         |
+===================================================================================+
| Layer 4: DeFi & Liquidity Primitives                                              |
|  - Aerodrome Finance (Slipstream CLAMM)      - Morpho Blue (Isolated Lending)      |
|  - cbBTC (Coinbase Wrapped Bitcoin)         - Tokenized Equities (NVDAc, METAc)   |
+===================================================================================+
                                         |
+===================================================================================+
| Layer 3: AI Agent & Autonomous Execution Layer                                    |
|  - CDP AgentKit (AI Wallets & Tools)         - Model Context Protocol (MCP) Server |
|  - x402 HTTP Paywall Protocol                - EIP-3009 ReceiveWithAuthorization   |
|  - skill.md & llms-full.txt Standards       - ERC-8004 Trustless Agent Identity   |
+===================================================================================+
                                         |
+===================================================================================+
| Layer 2: Account Abstraction & Identity Infrastructure                            |
|  - Coinbase Smart Wallet (WebAuthn/Passkey)  - ERC-4337 EntryPoint (v0.6 / v0.7)   |
|  - EIP-7702 Code Delegation                 - CDP Paymaster (Gas Sponsorship)     |
|  - Basenames (L2 ENS Subnames)              - ERC-1271 Signature Validation       |
+===================================================================================+
                                         |
+===================================================================================+
| Layer 1: Protocol & Rollup Engine (OP Stack)                                      |
|  - 2.0s Block Times (<200ms Soft State)      - EIP-4844 Blob Data Availability     |
|  - L1Block Oracle (0x4200...0015)           - OP Stack Fault Proofs (Cannon)      |
|  - Superchain Interop & Shared Sequencing    - Sub-cent Fees ($0.001 - $0.003)     |
+===================================================================================+
```

---

## 2. Layer-by-Layer Technical Teardown

### Layer 1: Protocol & Rollup Engine (OP Stack)

Base uses the OP Stack consensus and execution spec (`op-node` + `op-geth`):
1. **Sequencer & Block Formation:**
   - Blocks are minted at a fixed **2.0-second interval** by the Base sequencer.
   - Transactions achieve instant sub-second local finality (soft confirmations) via sequencer websockets, which is crucial for high-frequency trading and interactive agent actions.
2. **EIP-4844 Data Availability & Gas Accounting:**
   - Total transaction fee on Base is composed of two distinct components:
     $$\text{Fee}_{\text{total}} = (\text{Gas}_{\text{L2}} \times \text{BaseFee}_{\text{L2}}) + \text{Fee}_{\text{L1}}$$
   - Where $\text{Fee}_{\text{L1}}$ is the cost to push compressed transaction data to Ethereum L1 blobs:
     $$\text{Fee}_{\text{L1}} = \text{BlobBaseFee}_{\text{L1}} \times \text{DataScalar} + \text{BaseFee}_{\text{L1}} \times \text{BaseScalar}$$
   - Smart contracts query live L1 fee parameters via the predeployed `L1Block` oracle contract at address `0x4200000000000000000000000000000000000015`.
3. **OP Stack Superchain Interoperability:**
   - Base shares the OP Stack standard with OP Mainnet, Zora, Mode, and World Chain.
   - Enables standard cross-chain messaging formats, shared security, and native ERC-7683 cross-rollup intent routing.

---

### Layer 2: Account Abstraction & Identity

Base has made **Account Abstraction (ERC-4337 + EIP-7702)** the default standard rather than an optional add-on:
1. **Coinbase Smart Wallet:**
   - Uses WebAuthn / Passkeys (`secp256r1` elliptic curve) natively supported by Apple Touch ID, Face ID, and Android Biometrics.
   - Eliminates seed phrases entirely. Passkey signatures are verified on-chain via smart contract logic using modular curve verifiers or precompiles.
   - ERC-1271 (`isValidSignature`) ensures that dApps and protocols can verify signatures generated by smart contract wallets off-chain.
2. **CDP Paymaster & Gasless Execution:**
   - Implements ERC-4337 `Paymaster` interfaces.
   - Allows dApp developers to sponsor user transactions (100% gasless) or allow users to pay gas in ERC-20 tokens like USDC.
3. **EIP-7702 Support:**
   - Allows traditional Externally Owned Accounts (EOAs) to temporarily delegate their execution logic to a smart contract wallet for the duration of a transaction, enabling batching and gas sponsorship without requiring users to migrate funds to a new address.
4. **Basenames:**
   - Identity protocol built on ENS on Base (`<name>.base.eth`). Gives human-readable names and metadata directly to Smart Wallets and AI agents.

---

### Layer 3: AI Agent & Autonomous Execution Layer

Base has emerged as the global headquarters for on-chain AI agents:
1. **Coinbase Developer Platform (CDP) AgentKit:**
   - Modular, framework-agnostic toolkit (LangChain, OpenAI Agents, CrewAI, Vercel AI SDK).
   - Equips agents with crypto wallets capable of executing token swaps, deploying contracts, minting NFTs, and interacting with DeFi.
2. **Model Context Protocol (MCP) Server Integration:**
   - Standardizes on Anthropic's Model Context Protocol. CDP exposes on-chain actions directly as MCP tools over stdio and HTTP transports.
   - Any LLM client (Claude Code, Cursor, HyperMove, Antigravity) can call Base smart contracts without writing bespoke web3 wrappers.
3. **The x402 Protocol (HTTP 402 Autonomous Paywalls):**
   - The native standard for machine-to-machine commerce.
   - Servers return standard HTTP `402 Payment Required` headers containing payment specifications (recipient, amount, accepted tokens).
   - AI agents fulfill the challenge by signing an EIP-3009 `receiveWithAuthorization` payload for USDC, transmitting it back in the `Authorization: x402 <signature>` header.
4. **Agent Self-Documentation (`skill.md` & `llms-full.txt`):**
   - Base protocols publish machine-readable capability manifests, enabling agents to parse protocol rules, available functions, and safety guards deterministically.

---

### Layer 4: DeFi & Liquidity Primitives

1. **Aerodrome Finance (The Liquidity Backbone):**
   - A ve(3,3) decentralized exchange with Slipstream concentrated liquidity (Uni v3 equivalent).
   - Captures over 55% of Base DEX volume. It serves as the primary router for retail swapping, institutional stablecoins, and tokenized equities.
2. **Morpho Blue (Modular Curated Lending):**
   - Replaces monolithic liquidity pools with isolated, single-collateral vaults (e.g., `cbBTC/USDC`, `wstETH/USDC`).
   - Features immutable core logic (less than 650 lines of Solidity), zero governance risk over individual pools, permissionless market creation, and customizable oracles.
3. **cbBTC (Coinbase Wrapped Bitcoin):**
   - Backed 1:1 by Bitcoin held in Coinbase Prime custody.
   - Rapidly emerging as the premier Bitcoin collateral across Base DeFi, deeply integrated into Aerodrome liquidity pools and Morpho Blue lending markets.
4. **Tokenized Equities & RWAs:**
   - Brings synthetic and asset-backed stocks (NVDAc, METAc, GOOGLc) onto Base with continuous 24/7 liquidity, generating $70M–$100M in daily trading volume.

---

### Layer 5: Distribution & Consumer Surfaces

1. **Samsung Wallet Integration:**
   - Delivers native USDC on Base to tens of millions of Samsung smartphone users in the US with Coinbase Prime custody.
2. **The "Base App" (formerly Coinbase Wallet):**
   - Rebranded consumer gateway supporting crypto, equities, and prediction markets with social onboarding.
3. **Farcaster & Warpcast Frames v2:**
   - Embedded interactive miniapps inside social feeds, allowing users to mint, trade, or pay with one tap directly in their social stream.

---

## 3. How Base Supports Web3 Application Development

### 1. Zero-Friction User Onboarding
- **The Problem in Legacy Web3:** Users must install browser extensions, write down 12-word seed phrases, purchase native ETH on an exchange, bridge to an L2, and approve two transactions for every swap.
- **The Base Solution:**
  - With **Coinbase Smart Wallet**, onboarding takes **under 5 seconds** using device biometrics (Face ID/Touch ID) via passkeys.
  - No extensions or downloads required; passkeys work natively across Safari, Chrome, and mobile browsers.

### 2. Gasless & Sponsored Transactions
- dApps configure a CDP Paymaster policy to sponsor transaction fees for users.
- Because Base L2 execution fees are fractions of a cent ($0.001–$0.003), sponsoring 10,000 user transactions costs a developer less than $25.
- Users can interact with games, social dApps, or DeFi protocols without ever holding native ETH.

### 3. Batched Operations (Multicall Native)
- Smart Wallets support atomic batch execution natively via ERC-4337:
  - Approve + Swap in a single user signature.
  - Deposit collateral + Borrow in one atomic transaction.
- Eliminates the confusing "Approve Token" modal that loses >40% of conversion in traditional dApps.

---

## 4. How Base Supports Smart Contract Systems

### 1. High-Frequency State Mutation Economics
- On Ethereum L1, updating an on-chain oracle or rebalancing a vault costs $5–$50 per transaction.
- On Base, EIP-4844 blobs reduce transaction costs by 99%+.
- **Architectural Advantage:** Smart contract systems can run automated on-chain keeper routines, continuous interest accrual calculations, streaming micro-payments, and automated limit-order books directly on-chain without prohibitive gas overhead.

### 2. Accurate L1 Data Fee Accounting
Smart contract protocols executing complex automated logic can inspect L1 gas prices dynamically using the `L1Block` predeploy contract:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IL1Block {
    function basefee() external view returns (uint256);
    function blobBaseFee() external view returns (uint256);
    function baseFeeScalar() external view returns (uint32);
    function blobBaseFeeScalar() external view returns (uint32);
}

contract BaseGasAwareKeeper {
    IL1Block public constant L1_BLOCK = IL1Block(0x4200000000000000000000000000000000000015);
    uint256 public constant MAX_BLOB_FEE_THRESHOLD = 50 gwei;

    modifier onlyWhenBlobFeeNormal() {
        uint256 blobFee = L1_BLOCK.blobBaseFee();
        require(blobFee < MAX_BLOB_FEE_THRESHOLD, "BaseGasAware: L1 blob congestion high, back off");
        _;
    }

    function executeAutomatedRebalance() external onlyWhenBlobFeeNormal {
        // Safe to run automated state mutation without unexpected L1 fee spikes
    }
}
```

### 3. Isolated Modular Primitives vs. Monolithic Monopolies
- Traditional DeFi smart contract systems build on monolithic protocols (e.g. Aave v2/v3 shared liquidity pools), where adding a volatile collateral asset risks insolvency for the entire protocol.
- On Base, the dominant pattern is **isolated, modular primitives** pioneered by **Morpho Blue**:
  - Each market has its own immutable collateral token, borrow token, oracle, and liquidation ratio (LLTV).
  - Smart contracts can compose permissionless lending vaults with deterministic risk profiles and zero governance lag.

---

## 5. Modern Application Patterns on Base

### Pattern A: Gasless Passkey Onboarding + Batched Execution

```
[User Browser] (Touch ID / Face ID)
       |
       | 1. Signs WebAuthn Passkey (P-256)
       v
[Coinbase Smart Wallet] (ERC-4337 Account)
       |
       | 2. Packages UserOperation (Approve + Swap)
       v
[CDP Paymaster] ---> 3. Verifies quota & sponsors gas
       |
       v
[ERC-4337 EntryPoint]
       |
       | 4. Executes atomic batch
       v
[Aerodrome / Protocol Contract]
```

#### Code Specification (Frontend Integration):

```typescript
import { createCoinbaseWalletSDK } from '@coinbase/wallet-sdk';
import { createPublicClient, createWalletClient, custom, http } from 'viem';
import { base } from 'viem/chains';

const sdk = createCoinbaseWalletSDK({
  appName: 'HyperMove WebMCP Portal',
  appLogoUrl: 'https://hypermove.io/logo.png',
  appChainIds: [base.id],
  preference: {
    options: 'smartWalletOnly', // Forces passkey Smart Wallet
  },
});

const provider = sdk.getProvider();
const walletClient = createWalletClient({
  chain: base,
  transport: custom(provider),
});

// Single signature batches token approval and contract interaction
async function executeGaslessDeposit(tokenAddress: string, vaultAddress: string, amount: bigint) {
  const [account] = await walletClient.getAddresses();
  
  // Uses atomic batch calls supported natively by Coinbase Smart Wallet
  const txHash = await walletClient.sendCalls({
    account,
    calls: [
      {
        to: tokenAddress as `0x${string}`,
        data: encodeFunctionData({
          abi: erc20Abi,
          functionName: 'approve',
          args: [vaultAddress, amount],
        }),
      },
      {
        to: vaultAddress as `0x${string}`,
        data: encodeFunctionData({
          abi: vaultAbi,
          functionName: 'deposit',
          args: [amount, account],
        }),
      },
    ],
  });
  return txHash;
}
```

---

### Pattern B: Autonomous Machine-to-Machine Paywall (x402 + AgentKit)

This pattern powers machine commerce where an AI agent pays for premium API inference or on-chain data streams autonomously using USDC without manual approvals.

```
[AI Agent (Client)]                          [Resource Server (API)]
       |                                                |
       | 1. GET /api/v1/market-intelligence/nvda        |
       |----------------------------------------------->|
       |                                                |
       | 2. HTTP 402 Payment Required                   |
       |    Header: X-Payment-Quote (amount: 0.05 USDC) |
       |<-----------------------------------------------|
       |                                                |
       | 3. Generates EIP-3009 ReceiveWithAuthorization |
       |    Signs typed data with agent key             |
       |                                                |
       | 4. GET /api/v1/market-intelligence/nvda        |
       |    Header: Authorization: x402 <signature>     |
       |----------------------------------------------->|
       |                                                |
       |                              5. Verifies signature &
       |                                 settles USDC on Base
       |                                                |
       | 6. HTTP 200 OK + Premium Market Data           |
       |<-----------------------------------------------|
```

#### Code Specification (Server Verification):

```typescript
// x402 Payment Verification Middleware on Base
import { ethers } from 'ethers';

const BASE_USDC_ADDRESS = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';

const EIP3009_ABI = [
  'function receiveWithAuthorization(address from, address to, uint256 value, uint256 validAfter, uint256 validBefore, bytes32 nonce, uint8 v, bytes32 r, bytes32 s) external'
];

export async function verifyAndSettleX402Payment(
  provider: ethers.JsonRpcProvider,
  settlerSigner: ethers.Signer,
  envelope: {
    from: string;
    to: string;
    value: bigint;
    validAfter: number;
    validBefore: number;
    nonce: string;
    signature: string;
  }
) {
  const { v, r, s } = ethers.Signature.from(envelope.signature);
  const usdcContract = new ethers.Contract(BASE_USDC_ADDRESS, EIP3009_ABI, settlerSigner);

  // Settle on Base with sub-cent gas
  const tx = await usdcContract.receiveWithAuthorization(
    envelope.from,
    envelope.to,
    envelope.value,
    envelope.validAfter,
    envelope.validBefore,
    envelope.nonce,
    v,
    r,
    s
  );
  await tx.wait(1);
  return tx.hash;
}
```

---

### Pattern C: Isolated Vault Borrowing & Flash Loan Rollover Sentinel

This pattern illustrates how an autonomous sentinel (like `openx-rollover`) defends borrowers on Morpho Blue against liquidations by triggering atomic debt shifts using Aerodrome flash loans.

```
       +------------------------------------------------+
       |   Base Sequencer Sub-Block Event Listener      |
       |   (openx-rollover monitoring Morpho Blue)      |
       +-----------------------+------------------------+
                               |
                   Health Factor < 1.15 detected
                               v
       +------------------------------------------------+
       |   Autonomous Rollover Execution Engine         |
       +-----------------------+------------------------+
                               |
                               | 1. Flash borrow USDC
                               v
       +------------------------------------------------+
       |   Aerodrome Finance Slipstream Pool            |
       +-----------------------+------------------------+
                               |
                               | 2. Repay debt on Vault A
                               v
       +------------------------------------------------+
       |   Morpho Blue Vault A (cbBTC/USDC)             |
       +-----------------------+------------------------+
                               |
                               | 3. Withdraw cbBTC collateral
                               v
       +------------------------------------------------+
       |   Morpho Blue Vault B (Lower APR or Safe LLTV) |
       +-----------------------+------------------------+
                               |
                               | 4. Deposit cbBTC & borrow USDC
                               v
       +------------------------------------------------+
       |   Repay Aerodrome Flash Loan + Keeper Profit   |
       +------------------------------------------------+
```

---

### Pattern D: Tokenized Stock Liquidity & Prediction Market Engines

With tokenized stocks (NVDAc, METAc) trading $70M–$100M daily on Base, consumer prediction markets (like `Kinetic`) compose directly with DEX slipstream pools:

1. **Price Discovery & TWAP:** Read 30-minute time-weighted average prices (TWAP) from Aerodrome NVDAc/USDC pools.
2. **Prediction Cards:** Render automated binary outcome cards ("Will NVDAc outperform ETH over the next 24h?").
3. **Escrow & Settlement:** Users bet in Base USDC. The contract locks funds in an escrow vault and queries the Aerodrome TWAP upon card resolution to pay out winning participants automatically.

---

## 6. How Base Powers the bd-team Product Suite

| Product | Role | Direct Technical Integration with Base Stack |
|---|---|---|
| **`n-payment` (v0.31.0)** | CORE | Implements the native `BaseX402Facilitator` supporting EIP-3009 USDC payments and Smart Wallet paymaster sponsorship. |
| **`HyperMove` (v0.1.0)** | CORE | Wraps CDP AgentKit tools into standard WebMCP endpoints, allowing any LLM agent to interact with Base dApps. |
| **`OpenX`** | CORE | Deploys decentralized task marketplace contracts on Base, settling agent rewards with sub-cent transaction fees. |
| **`openx-rollover` (v0.1.0)** | LIGHTHOUSE | Ingests Morpho Blue isolated lending events on Base (`/api/explore/stream`) and simulates deterministic debt rollovers. |
| **`payment-skill` (v2.1.0)** | SDK | Ships an official CDP AgentKit Action Provider (`@coinbase/agentkit-action-provider-n-payment`) for 40+ agent frameworks. |
| **`agent-payment` (v3.0.0)** | SDK | Registers ERC-8004 agent identity on Base for autonomous multi-agent escrow and coordination. |
| **`test-payment` (v1.0.0)** | EXAMPLE | Canonical reference implementation showcasing Base Sepolia x402 gasless checkouts. |
| **`OverGuild Page`** | COMMUNITY | Developer education hub publishing technical guides on CDP Smart Wallets, EIP-3009, and x402 paywalls for APAC builders. |
| **`Kinetic`** | LIGHTHOUSE | Ingests Base tokenized equity oracle feeds (NVDAc, METAc) to power high-frequency mobile prediction cards. |

---

## 7. Architectural Summary

Base's technical stack resolves the core triad of web3 adoption:
1. **Frictionless Consumer Onboarding** through Coinbase Smart Wallet passkeys and Samsung Wallet distribution.
2. **Sub-Cent Deterministic Economics** through the OP Stack and EIP-4844 data availability blobs.
3. **Autonomous Agent Standardization** through CDP AgentKit, Model Context Protocol (MCP), and x402 HTTP micropayments.

By anchoring our applications (`n-payment`, `HyperMove`, `OpenX`, `openx-rollover`) directly into these native primitives, `bd-team` operates on the cutting edge of consumer crypto and the autonomous machine economy.
