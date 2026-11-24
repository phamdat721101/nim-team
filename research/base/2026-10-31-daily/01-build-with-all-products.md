# 01 — Build With All Products (2026-10-31)

> Cross-examines today's signals (§1 of `00-tldr.md`, Coinbase AgentKit MPC Enclaves, Morpho Blue's $4.32B Base TVL, and Aero unified DEX) against the 13-product portfolio in [`_brain/product-state.md`](../../../_brain/product-state.md) (refreshed 2026-10-31 09:53 +07). All items below are **build-move proposals**, not shipped code — scheduling and implementation remain Pham's call.

---

## 1. Product Grounding Snapshot (2026-10-31)

| Product | Status | Version | Last Commit | Relevance to Today's Signals |
|---|---|---|---|---|
| **n-payment** | ✅ live | `0.31.0` | Sep 19 (`03021c0`) | **Primary target** — Rule #05 pre-sign cap fix in `src/adapters/x402.ts` + CDP Agentic Wallet MPC enclave session-cap adapter (Rule #06) |
| **HyperMove** | ✅ live | `0.1.0` | Oct 25 (`f2defc6`) | Integrate CDP AgentKit action providers and Virtuals Protocol ACP tools via WebMCP |
| **OpenX** | ✅ live | — | Jul 25 (`21ae8f7`) | Coinbase Smart Wallet passkey login + Base Paymaster gasless onboarding for task bounties |
| **openx-rollover** | ✅ live | `0.1.0` | Sep 26 (`b88931b`) | Extend borrow-position explore stream to Morpho Blue Base ($4.32B TVL, cbBTC/USDC & USDe/USDG) |
| **payment-skill** | ✅ live | `2.1.0` | Sep 23 (`ec20580`) | Expose Base sub-cent gas EIP-3009 payment actions; inherit `n-payment` adapter cap fix |
| **agent-payment** | ✅ live | `3.0.0` | May 11 (`3fa636b`) | Multi-chain routing benchmark: Base 0.005 Gwei (<$0.0005) vs Arbitrum vs Ethereum |
| **test-payment** | ✅ live | `1.0.0` | May 16 (`7bb9c71`) | Base Sepolia / Mainnet x402 reference dApp demonstrating paymaster sponsorship |
| **OverGuild Page** | ✅ live | `0.0.0` | Aug 24 (`a58572b`) | Vietnamese technical tutorial on CDP AgentKit, Smart Wallet Enclaves, and EIP-3009 security |
| OpenX-S | ❌ missing | — | — | Missing at `/Users/phamdat/openx/stellar-openx` |
| Kinetic (signal) | ❌ missing | — | — | Missing at `/Users/phamdat/initia/signal` |
| brain-skill | ❌ missing | — | — | Missing at `/Users/phamdat/openx/brain-skill` |
| openx-builder-skill | ❌ missing | — | — | Missing at `/Users/phamdat/openx/openx-builder-skill` |
| openx-deep-research-analyst | ❌ missing | — | — | Missing at `/Users/phamdat/openx/openx-deep-research-analyst` |

---

## 2. Core Build Proposals

### Build Move 1 (CRITICAL) — `n-payment`: Pre-Sign Spend Cap in `src/adapters/x402.ts` (Rule #05)

**Context:**  
`src/adapters/x402.ts` is the active production class executing EIP-3009 `TransferWithAuthorization` signatures on Base Mainnet and Base Sepolia. Currently, it reads `maxAmountRequired` from untrusted seller headers and signs the bearer authorization without verifying against `this.config.policy?.maxPerTransaction`.

**Specific Code Action:**
1. Pass policy configuration into `X402Adapter`:
   ```typescript
   // In n-payment/src/adapters/x402.ts
   export class X402Adapter implements PaymentAdapter {
     constructor(
       private wallet: Wallet,
       private policy?: { maxPerTransaction?: bigint }
     ) {}

     async pay(url: string, init: RequestInit | undefined, response: Response): Promise<Response> {
       // ... parse challenge ...
       const amount = BigInt(accept.maxAmountRequired ?? '0');

       // 1. Enforce Policy Cap BEFORE signing (Rule #05 fix)
       const maxCap = this.policy?.maxPerTransaction ?? 100_000_000n; // Default $100 cap
       if (amount > maxCap) {
         throw new Error(`Requested amount ${amount} exceeds max transaction cap ${maxCap}`);
       }

       // 2. Pre-flight balance check (solvency fence)
       const balance = await this.wallet.getBalance(tokenAddress, chain.chainId);
       if (balance < amount) {
         throw new InsufficientBalanceError(`Insufficient USDC: balance ${balance} < required ${amount}`);
       }

       // 3. Sign EIP-3009 authorization only after both checks pass
       const signature = await account.signTypedData({ ... });
       // ... transmit ...
     }
   }
   ```
2. Instantiation alignment in `src/client.ts`: Ensure `this.config.policy` is forwarded to all instantiated adapters.

---

### Build Move 2 — `HyperMove`: CDP AgentKit & Virtuals ACP WebMCP Action Providers

**Context:**  
Autonomous agents in HyperMove need to interact with Base dApps without bespoke Solidity integrations. Coinbase AgentKit and Virtuals Protocol ACP provide standardized tool definitions.

**Action Plan:**
1. Implement `hypermove-cdp-agentkit` tool provider:
   - Wrap official `@coinbase/agentkit` actions (ERC-20 transfers, swaps via Aero, cbBTC wrapping).
   - Enforce paymaster gas sponsorship via CDP Paymaster endpoints.
2. Implement `hypermove-virtuals-acp` tool provider:
   - Query Virtuals Protocol agent registry on Base.
   - Execute agent-to-agent task delegation and escrow payment via Agent Commerce Protocol (ACP).

---

### Build Move 3 — `openx-rollover`: Morpho Blue Base Borrow Sentinel

**Context:**  
Morpho Blue on Base holds **$4.321B in TVL** (>73% of Base's total DeFi value), anchored by cbBTC/USDC ($1.62B borrow) and USDe/USDG carry loops.

**Action Plan:**
- Extend the `openx-rollover` event indexing stream (`/api/explore/stream`) to ingest Base Morpho Blue events (`Borrow`, `Repay`, `Liquidate`).
- Provide automated health factor monitoring and rollover alerts for borrowers holding cbBTC-backed loans on Base.

---

### Build Move 4 — `OpenX`: Coinbase Smart Wallet Passkey Integration

**Context:**  
CDP Smart Wallets allow users to create on-chain accounts via WebAuthn passkeys (FaceID / TouchID) with zero seed-phrase friction and paymaster sponsorship.

**Action Plan:**
- Integrate Coinbase Smart Wallet SDK into OpenX marketplace frontend.
- Enables Web2 developers and enterprise clients to fund agent task escrows using passkeys and credit cards directly on Base.

---

### Build Move 5 — `OverGuild Page`: Vietnamese Base Developer Tutorial

**Action Plan:**
- Publish an in-depth technical article for Vietnamese builders:
  - Title: *"Phát Triển AI Agent Tự Hành Trên Base: Tích Hợp CDP AgentKit, Smart Wallet Enclave và Bài Học Bảo Mật EIP-3009"*.
  - Focus points:
    1. Cơ chế hoạt động của CDP AgentKit và Smart Wallet Enclave trên AWS Nitro.
    2. Cách tích hợp x402 EIP-3009 trên Base với phí gas <0.01 Gwei.
    3. Phân tích lỗ hổng Rule #05: Tại sao kiểm tra số dư (balance) không thể thay thế giới hạn chi tiêu (spend-cap).
    4. Toàn cảnh DeFi Base: Morpho Blue chiếm 73% TVL ($4.32B) và sự hợp nhất sàn DEX Aero.

---

## 3. What Did NOT Change (Explicit Negative Verification)

- **n-payment Production Code:** `git diff` re-confirms zero commits have landed in `/Users/phamdat/payment/n-payment` since Sept 19. The Rule #05 vulnerability in `src/adapters/x402.ts` remains active in deployed code.
- **Base Sequencer State:** Base remains a single-sequencer OP Stack rollup operated by Coinbase, with sub-cent gas fees and fault proofs continuing in Stage 1 decentralization roadmap.
