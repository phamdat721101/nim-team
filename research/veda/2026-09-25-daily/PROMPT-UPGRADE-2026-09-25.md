# Prompt Upgrade — v1.00 → v1.01 (2026-09-25)

**Date:** 2026-09-25 (Friday — inaugural topic upgrade)  
**Topic:** [Veda (Embedded Yield Earning)](../README.md)  
**Status:** Live & Enforced  
**Upgrade Magnitude:** Inaugural Baseline (establishes Rule #01 & Rule #02; registers 14 canonical embedded yield surfaces; sets baseline metrics for BoringVault architecture and >$32B cumulative deposits)  

---

## 1. Upgrade Summary

- **Prior Version:** `v1.00` (Base prompt)
- **New Version:** `v1.01` (**2 rules, 14 surfaces**)
- **Key Additions:**
  - **Rule #01 (BoringVault Merkle Tree Execution & Calldata Sanitization Invariant):**
    1. *Cryptographic Strategy Verification*: All strategy rebalances and protocol interactions must be verified on-chain against an immutable Merkle root held by the `Manager` contract. Vault managers cannot execute arbitrary calldata or move assets outside of pre-approved target contracts and selectors.
    2. *Calldata Decoding & Sanitization*: Every external call must pass through the `DecoderAndSanitizer` module to validate parameters, slippage, and target addresses before execution.
    3. *Minimal Custody Core*: The core `BoringVault` contract must remain stripped of execution logic (~100 LOC), acting strictly as an asset custody vault and ERC-20 share token.
  - **Rule #02 (Embedded Yield B2B2C Abstraction & Share-Lock Cooldown Invariant):**
    1. *B2B2C Yield-as-a-Service (YaaS)*: Model Veda primarily as an embedded yield infrastructure provider for consumer frontends (Kraken, MetaMask, Privy, Ether.fi), rather than a standalone retail DEX. Differentiate the frontend distributor from the Veda vault engine.
    2. *Share-Lock Anti-MEV Cooldown*: In accordance with the `Teller` contract specification, enforce share-lock periods on deposits to prevent flash-loan arbitrage and atomic MEV sandwich attacks on yield updates. Client SDKs (`n-payment`, `payment-skill`) must handle share-lock cooldown windows deterministically.
    3. *Bounded Exchange-Rate Updates*: The `Accountant` contract enforces upper/lower rate change limits and minimum update intervals. Automated agents must verify rate validity before executing large-scale redemptions.
  - **Surfaces Registered (14):**
    - Surface #1: `veda.tech` (official homepage & product portal)
    - Surface #2: `docs.veda.tech` (technical developer documentation)
    - Surface #3: `github.com/Veda-Labs/boring-vault` (core smart contract repository)
    - Surface #4: Veda DefiLlama analytics (`defillama.com/protocol/veda`)
    - Surface #5: Ether.fi Liquid Vaults (`ether.fi/liquid`)
    - Surface #6: Lombard LBTC DeFi Vault (`lombard.finance`)
    - Surface #7: Kraken xStocks & DeFi Earn yield announcements
    - Surface #8: MetaMask Money Account embedded yield documentation
    - Surface #9: Privy Earn API documentation and partner releases
    - Surface #10: BoringVault core contract implementation (~100 LOC)
    - Surface #11: BoringVault `Teller` contract (deposits, redemptions, share-locks)
    - Surface #12: BoringVault `Accountant` contract (pricing, rate bounds, intervals)
    - Surface #13: BoringVault `Manager` contract (Merkle tree execution verification)
    - Surface #14: BoringVault `DecoderAndSanitizer` contract (calldata validation)

---

## 2. Rules Full Text

```markdown
### Rule #01 (BoringVault Merkle Tree Execution & Calldata Sanitization Invariant)
1. **Cryptographic Strategy Execution:** All strategy rebalances and external protocol interactions executed on behalf of a BoringVault must be verified on-chain against an immutable Merkle root held by the `Manager` contract. Client reporting and autonomous agents must treat non-Merkle-verified transactions as critical security anomalies.
2. **Calldata Decoding & Parameter Sanitization:** All external calls must pass through the `DecoderAndSanitizer` module to validate parameters, allowable slippage, and target addresses before execution.
3. **Minimal Core Separation:** The core `BoringVault` contract must remain stripped of execution and yield-generation logic (~100 LOC), acting strictly as an asset custody vault and ERC-20 share token.

### Rule #02 (Embedded Yield B2B2C Abstraction & Share-Lock Cooldown Invariant)
1. **B2B2C Yield-as-a-Service (YaaS) Positioning:** Model Veda as the underlying yield infrastructure provider for partner frontends (Kraken, MetaMask, Privy, Ether.fi, Lombard), rather than a standalone retail DEX. Clearly demarcate frontend distribution from underlying multi-chain DeFi execution.
2. **Share-Lock Anti-MEV Cooldown:** In accordance with the `Teller` contract specification, enforce share-lock periods on deposits to prevent flash-loan arbitrage and atomic MEV sandwich attacks on yield updates. Client SDKs (`n-payment`, `payment-skill`) must inspect and respect `shareLockUntil` timestamps.
3. **Bounded Rate Oracle Invariants:** The `Accountant` contract enforces strict upper/lower rate change limits and minimum update intervals. Automated agents must verify rate validity before executing large-scale redemptions.
```

---

## 3. Mandatory Query Added

For every Veda / Embedded Yield analysis or smart contract interaction task:  
*"Does this client implementation distinguish the frontend distributor (e.g. Kraken, MetaMask, Privy) from the Veda BoringVault core, enforce share-lock cooldown windows on newly minted shares, and verify that rebalance transactions conform to on-chain Merkle execution trees?"*

---

## 4. Why This Upgrade

As Veda solidifies its position as the premier native yield layer across Web3—securing over $32 Billion in cumulative deposits and embedding yield into leading consumer platforms like Kraken, MetaMask, and Privy—our research and agent SDKs must enforce strict architectural separation between the ~100-line BoringVault custody core, the Merkle-verified Manager, and the anti-MEV Teller contract.
