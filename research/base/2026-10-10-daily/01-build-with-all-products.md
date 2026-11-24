# 01 — Building with All Products: Base Network Integration Blueprint

> **Date:** 2026-10-10  
> **Topic:** [Base Network](../README.md)  
> **Source Snapshot:** [`_brain/product-state.md`](../../../_brain/product-state.md) (Refreshed 2026-10-09 21:13 +07)  
> **Scope:** Full 13-product matrix, 5 KILLER cross-product compositions, and Day-1 execution roadmap.

---

## 1. Executive Context & Strategic Thesis

Base represents the most distribution-rich consumer L2 in web3, uniquely positioned at the convergence of three foundational pillars:
1. **Coinbase Ecosystem Distribution**: Direct retail pipeline from Coinbase exchange, Coinbase Smart Wallets (passkeys), and Samsung Wallet's nationwide USDC integration.
2. **Autonomous Agent Infrastructure**: Coinbase Developer Platform (CDP) AgentKit, native MCP servers, and widespread adoption of HTTP 402 / x402 payment rails.
3. **Institutional Asset Tokenization ("Everything Exchange")**: $70M–$100M daily trading volume across tokenized equities (NVDAc, METAc, GOOGLc), deep cbBTC Bitcoin liquidity on Aerodrome, and modular curated credit via Morpho Blue.

Below is our comprehensive build blueprint detailing how today's Base discoveries translate into immediate, production-grade integrations across all 13 workspace products.

---

## 2. 13-Product Build Matrix

| # | Product | Role | Current Version / Path | Base Network Integration Contract | Immediate Strategic Delta |
|---|---|---|---|---|---|
| 1 | **n-payment** | CORE | `0.31.0`<br>`/Users/phamdat/payment/n-payment` | Export native `BaseX402FacilitatorClient` with EIP-3009 `receiveWithAuthorization` & ERC-4337 Smart Wallet paymaster sponsorship. Support USDC on Base (Chain ID `8453`) & Base Sepolia (`84532`). | Enables zero-gas, 1-click agent micropayments for any Base API or data stream. |
| 2 | **HyperMove** | CORE | `0.1.0`<br>`/Users/phamdat/hypermove/hypermove-app` | Expose CDP AgentKit toolset as WebMCP endpoints. Allow any web3 agent to call Base Aerodrome swaps, Morpho deposits, and tokenized stock quotes via standard MCP. | Expands HyperMove's "iOS-for-agents" app store with official Coinbase agent tooling. |
| 3 | **OpenX** | CORE | Workspace monorepo<br>`/Users/phamdat/openx/fhe-ai-context` | Deploy Base task execution marketplace router. Route confidential computing and FHE prompts to Phala TEE nodes while settling payments on Base via x402 USDC. | Lowers per-task transaction costs to <$0.003 while tapping into Coinbase retail user demand. |
| 4 | **openx-rollover** | LIGHTHOUSE | `0.1.0`<br>`/Users/phamdat/openx/openx-rollover` | Integrate Base Morpho Blue and Aave v3 live event listeners (`/api/explore/stream`). Ingest cbBTC/USDC and tokenized stock margin loans with deterministic rollover simulations. | Provides real-time liquidation protection and automated debt rollover on Base. |
| 5 | **payment-skill** | SDK | `2.1.0`<br>`/Users/phamdat/payment/payment-skill` | Add Base DeFi read-only inspection tools: `inspectBaseMorphoVault`, `getBaseAerodromePoolRates`, and `queryBaseTokenizedStockQuote`. Export MCP stdio/HTTP tools. | Powers 40+ agent hosts with instant, read-only Base financial telemetry. |
| 6 | **agent-payment** | SDK | `3.0.0`<br>`/Users/phamdat/payment/agent-payment` | Register ERC-8004 identity on Base. Enable multi-agent escrow and split-routing across Base USDC and cbBTC for autonomous agent swarms. | Facilitates multi-agent coordination and reputation tracking on Base. |
| 7 | **test-payment** | EXAMPLE | `1.0.0`<br>`/Users/phamdat/payment/test-payment` | Upgrade canonical dual-protocol reference dApp with an automated Base Sepolia x402 vs Mainnet simulation script showcasing gasless Smart Wallet checkouts. | Serves as the primary public onboarding repo for developers integrating `n-payment`. |
| 8 | **OverGuild Page** | COMMUNITY | `0.0.0`<br>`/Users/phamdat/overguild/overguild_page` | Publish technical deep-dive tutorial: *"Building Autonomous x402 Paywalls with CDP AgentKit & Base Smart Wallets in 10 Minutes"*. Host APAC builder quest. | Drives developer onboarding, hackathon submissions, and community mindshare in HCMC. |
| 9 | **OpenX-S** | VARIANT | Missing scaffold<br>`/Users/phamdat/openx/stellar-openx` | Implement cross-chain bridge telemetry comparing Stellar Soroban latency/cost against Base OP Stack sequencer execution for agent tasks. | Establishes quantitative cross-chain benchmark between Soroban and Base. |
| 10 | **Kinetic** | LIGHTHOUSE | Missing scaffold<br>`/Users/phamdat/initia/signal` | Create swipeable prediction market cards tracking Base tokenized equities (e.g. "Will NVDAc volume flip ETH volume on Aerodrome?"). Settle in Base USDC. | Introduces high-velocity consumer prediction mechanics on Base. |
| 11 | **openx-deep-research-analyst** | LIGHTHOUSE | Missing scaffold<br>`/Users/phamdat/openx/openx-deep-research-analyst` | Automated watchdog for OP Stack Superchain governance, Base sequencer decentralization proposals, and Morpho Blue LLTV parameter adjustments. | Delivers automated institutional governance intelligence and risk audits. |
| 12 | **brain-skill** | SDK | Missing scaffold<br>`/Users/phamdat/openx/brain-skill` | Ingest CDP AgentKit documentation, Base developer specs, and Morpho Blue smart contract ABIs into structured markdown for LLM retrieval. | Enables high-accuracy agent prompt context synthesis without hallucination. |
| 13 | **openx-builder-skill** | SDK | Missing scaffold<br>`/Users/phamdat/openx/openx-builder-skill` | One-command scaffolding CLI to generate an ERC-4337 compatible Base agent with pre-configured x402 payment receiver and Morpho lending listener. | Accelerates builder time-to-market from hours to minutes. |

---

## 3. 5 KILLER Cross-Product Compositions

### Composition 1: Autonomous Stock-to-DeFi Sentinel (`openx-rollover` + `n-payment` + `HyperMove`)
- **Architecture**: `openx-rollover` listens to Base L2 sequencer events for margin loans collateralized by tokenized stocks (e.g., NVDAc, METAc) or cbBTC on Morpho Blue. If a borrower's Health Factor drops below 1.15, `HyperMove` triggers an agent tool that uses `n-payment` to execute a zero-capital flash loan on Aerodrome, rebalances collateral, and repays debt atomically.
- **Value Proposition**: 100% automated liquidation defense for the $2.3B tokenized equity ecosystem on Base, generating keeper yield with zero capital risk.

### Composition 2: CDP AgentKit Action Provider for Agentic Micropayments (`payment-skill` + `agent-payment` + `test-payment`)
- **Architecture**: Package `n-payment-skill` as an official `@coinbase/agentkit-action-provider-n-payment` module. Developers building with CDP AgentKit can add one line of code to give their agent full x402 payment abilities across 27 chains, funded directly from their Coinbase Smart Wallet.
- **Value Proposition**: Direct distribution into Coinbase's flagship developer ecosystem, converting thousands of CDP developers into active `n-payment` users.

### Composition 3: Tokenized Asset Prediction Market Engine (`Kinetic` + `OpenX` + `OpenX-S`)
- **Architecture**: `Kinetic` reads sub-second oracle feeds for Base tokenized stocks and Aerodrome volume. It renders mobile-friendly swipe cards on Telegram/Farcaster frames. Bets are escrowed in Base USDC via `OpenX` task contracts and settled automatically upon market expiry.
- **Value Proposition**: High-volume consumer engagement tapping into retail stock enthusiasm without regulatory custody overhead.

### Composition 4: Automated Curated Lending Vault Audit (`openx-deep-research-analyst` + `brain-skill` + `OpenX`)
- **Architecture**: `brain-skill` parses live Morpho Blue smart contract events and oracle parameters on Base. `openx-deep-research-analyst` runs mathematical stress tests on LLTV (Liquidation LTV) ratios and collateral volatility. The resulting Autonomous Position Statement Document (APSD-L) is published to the `OpenX` marketplace as a paywalled x402 report.
- **Value Proposition**: Institutional-grade risk analytics monetized per-read by on-chain AI agents.

### Composition 5: OverGuild APAC Builder Sandbox on Base (`OverGuild Page` + `openx-builder-skill` + `n-payment`)
- **Architecture**: OverGuild launches a dedicated "Base Agentic Bootcamp" for APAC developers. Using `openx-builder-skill`, participants scaffold an autonomous agent in 60 seconds, connect it to Base Sepolia via `test-payment`, and compete on quest boards powered by `OverGuild Page` with USDC bounties.
- **Value Proposition**: Deepens developer mindshare in Vietnam and Southeast Asia, funneling elite builder talent into bd-team products.

---

## 4. Technical Integration Code Contracts

### Contract 1: `n-payment` Base x402 Client Implementation

```typescript
// packages/core/src/chains/base/BaseX402Facilitator.ts
import { ethers } from 'ethers';

export interface BaseX402PaymentConfig {
  merchantAddress: string;
  amountUsdc: bigint;
  nonce: string;
  validAfter: number;
  validBefore: number;
}

export class BaseX402Facilitator {
  private static readonly BASE_USDC_MAINNET = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
  private static readonly BASE_CHAIN_ID = 8453;

  /**
   * Generates EIP-3009 receiveWithAuthorization envelope for Base USDC
   */
  public static async createPaymentEnvelope(
    signer: ethers.Signer,
    config: BaseX402PaymentConfig
  ): Promise<string> {
    const domain = {
      name: 'USD Coin',
      version: '2',
      chainId: this.BASE_CHAIN_ID,
      verifyingContract: this.BASE_USDC_MAINNET,
    };

    const types = {
      ReceiveWithAuthorization: [
        { name: 'from', type: 'address' },
        { name: 'to', type: 'address' },
        { name: 'value', type: 'uint256' },
        { name: 'validAfter', type: 'uint256' },
        { name: 'validBefore', type: 'uint256' },
        { name: 'nonce', type: 'bytes32' },
      ],
    };

    const from = await signer.getAddress();
    const value = {
      from,
      to: config.merchantAddress,
      value: config.amountUsdc,
      validAfter: config.validAfter,
      validBefore: config.validBefore,
      nonce: ethers.keccak256(ethers.toUtf8Bytes(config.nonce)),
    };

    const signature = await (signer as any).signTypedData(domain, types, value);
    return JSON.stringify({ domain, value, signature });
  }
}
```

### Contract 2: `openx-rollover` Base Morpho Blue Ingestion Hook

```typescript
// packages/sentinel/src/listeners/BaseMorphoListener.ts
export interface MorphoPositionSnapshot {
  marketId: string;
  collateralToken: string; // e.g., cbBTC, NVDAc
  borrowToken: string;     // USDC
  borrowShares: bigint;
  collateralShares: bigint;
  healthFactor: number;
  timestamp: number;
}

export class BaseMorphoListener {
  private static readonly MORPHO_BLUE_BASE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF63C3774dA4D';

  public static evaluateRolloverNeed(snapshot: MorphoPositionSnapshot): {
    needsRollover: boolean;
    urgency: 'CRITICAL' | 'WARNING' | 'HEALTHY';
  } {
    if (snapshot.healthFactor < 1.05) {
      return { needsRollover: true, urgency: 'CRITICAL' };
    }
    if (snapshot.healthFactor < 1.15) {
      return { needsRollover: true, urgency: 'WARNING' };
    }
    return { needsRollover: false, urgency: 'HEALTHY' };
  }
}
```

---

## 5. Day-1 Execution Roadmap

1. **Step 1: Release `n-payment` Base Sepolia + Mainnet Helper (P0)**
   - Expose `baseX402Client` in `n-payment` package.
   - Run verification in `test-payment` on Base Sepolia.
2. **Step 2: Add Base Morpho Blue to `openx-rollover` (P0)**
   - Connect live WebSocket listener to Base JSON-RPC for Morpho Blue event logs.
   - Test cbBTC/USDC health factor monitoring with mock events.
3. **Step 3: Publish CDP AgentKit MCP Integration Guide (P1)**
   - Document how to hook `payment-skill` into a CDP AgentKit instance.
   - Post interactive demo to OverGuild HCMC developer channel.
4. **Step 4: Scaffold `Kinetic` Base Prediction Cards (P2)**
   - Integrate Aerodrome and tokenized stock price feeds.
   - Deploy test prediction market card for NVDAc vs ETH.
