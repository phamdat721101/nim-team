# Prompt Upgrade — 2026-10-31 (v1.03 → v1.04)

## 1. New Rule

### Rule #06 (Agentic MPC Enclave & Programmable Session-Allowance Invariant)

Autonomous agent execution pipelines on Base interacting with smart accounts, CDP AgentKit, or agentic wallets must enforce hardware enclave / Multi-Party Computation (MPC) key isolation (e.g. AWS Nitro Enclaves) and define strict, programmable **session allowances** (`sessionAllowance`) rather than provisioning raw, un-enclaved private keys with indefinite signing authority into agent application memory.

**Trigger Case (this session):**  
On 2026-10-31, research into Coinbase Developer Platform's latest Agentic Wallet rollouts demonstrated an industry transition toward hardware-isolated MPC key derivation paired with ERC-4337 Coinbase Smart Wallets. In contrast, inspection of [`n-payment/src/adapters/x402.ts`](file:///Users/phamdat/payment/n-payment/src/adapters/x402.ts#L84-L116) showed that homegrown agent payment adapters still load un-enclaved private keys and sign arbitrary amounts without session-scoped or transaction-scoped policy enforcement.

**Required Protocol & Verification Steps:**
1. **Hardware Enclave Key Custody:**
   - Agent execution environments must manage signing keys via MPC enclaves or ERC-4337 Smart Accounts. Raw EOA private keys must NEVER be stored in plaintext configuration files or injected into LLM context windows.
2. **Programmable Session Allowances:**
   - Every agent signing credential must be bound to:
     - `maxCumulativeAmount`: Maximum total value the session key can authorize before requiring re-approval.
     - `validUntil`: Strict timestamp expiration.
     - `allowedContracts`: Allowlist of permitted destination contracts (e.g. USDC, Morpho Blue, Aero).
3. **Paymaster Policy Binding:**
   - When configuring CDP Paymaster or ERC-4337 bundlers for gasless execution, the sponsorship policy must be restricted to the agent's verified smart account address to prevent unauthorized third-party quota draining.

---

## 2. Metric & Trend Additions

- **DefiLlama Base DeFi TVL 3-Session Trajectory**:
  - 2026-10-21: $6.320B (all-time high peak zone)
  - 2026-10-24: $6.050B (-4.3% pullback)
  - **2026-10-31**: **$5.844B** (-3.4% 7d delta, total -7.5% from peak)
- **Morpho Blue Base Dominance**:
  - Verified at **$4.321B TVL**, representing **73.9% of Base's total DeFi TVL**. Anchored by cbBTC/USDC ($1.62B borrow) and USDe/USDG fixed-spread carry.
- **Aerodrome (Aero) 7-Chain Consolidation**:
  - Base TVL at **$348M**, operating as part of a unified 7-chain liquidity venue including Base, OP Mainnet, Arbitrum, Ink, Arc, and Robinhood Chain.
- **L2 Base Fee & Gas Stability**:
  - Live base fee verified at **`0.005 Gwei`** (gas price `0.006 Gwei`), confirming sub-cent transaction costs (<$0.0005) under EIP-4844 blobs.

---

## 3. Surface Additions

- **Surface #19:** Virtuals Protocol Developer Docs & Agent Commerce Protocol (ACP) Portal — `https://docs.virtuals.io`.
- **Surface #20:** Coinbase Agentic Wallet & Enclave MPC Architecture Docs — `https://docs.cdp.coinbase.com/agentkit/docs/agentic-wallets`.

---

## 4. Daily Queries Added

- Has `n-payment` PR merged to add pre-sign spend caps inside `src/adapters/x402.ts` (Rule #05)?
- What is the weekly growth rate of cbBTC active borrowing on Morpho Blue Base?
- Have CDP Agentic Wallets expanded support to external MPC enclave providers outside AWS Nitro?
- Does Virtuals Protocol's ACP report verifiable on-chain settlement volume on Base?

---

## 5. Preflight Checklist Extension (v1.04)

*Extend v1.03 preflight query with:*
> *"...and — new — does agent key management enforce hardware enclave / MPC isolation and programmable session allowances rather than exposing raw private keys in context (Rule #06)?"*
