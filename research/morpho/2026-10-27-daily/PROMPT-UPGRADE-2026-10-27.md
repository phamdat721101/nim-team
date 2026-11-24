# Prompt Upgrade — 2026-10-27 (v1.01 → v1.02)

## Why this upgrade

The 973,000 MORPHO ($2.3M) theft reported today (ZachXBT, on-chain) was a wallet-layer EIP-7702 delegation exploit against an institutional holder — **no Morpho Blue, Midnight, or Vaults contract was involved**. Without an explicit rule, secondary coverage compressing this to "MORPHO stolen" risks being cited in a future session as a Morpho protocol incident, which would be wrong and would wrongly dent confidence in Morpho Blue's own (strong) core-contract security record. This mirrors the discipline Aave's topic already has for core-vs-periphery incidents (Rule #03 there), applied to a different failure layer: governance-token custody vs. protocol-contract exploit.

## New rule in v1.02

### Rule #05 (Governance-Token-Custody vs Protocol-Exploit Classification): NEW
1. Any reported loss of MORPHO (or another protocol's governance/utility token) from a wallet must be classified as either **(a) wallet/custody-layer** (private key compromise, signature phishing, EIP-7702/account-delegation abuse, bridge/cross-chain-claim exploit) or **(b) protocol-contract-layer** (a bug in Morpho Blue, Midnight, or Vaults code itself).
2. Trigger case (2026-10-27): the 973K MORPHO theft was classified (a) — EIP-7702 delegation abuse, zero Morpho contract involvement, on-chain-confirmed by ZachXBT.
3. Never let a headline's shorthand ("MORPHO hacked," "Morpho stolen") stand uncorrected in a briefing — name the actual layer every time, the same way Rule #04 already requires core/curator/collateral classification for *protocol-contract* losses.
4. This rule is complementary to, not a replacement for, Rule #04 (Headline-Size vs On-Chain-Size + core/curator/collateral classification) — Rule #04 covers losses *inside* Morpho's contracts; Rule #05 covers losses of Morpho's *token* outside its contracts.

## New canonical surface
- On-chain forensics coverage (ZachXBT threads/mirrors) as a standing surface for governance-token custody incidents, alongside the existing security feeds (SlowMist/Rekt/PeckShield) already tracked for core-contract exploits.

## Adoption plan
- Apply Rule #05 starting the next Morpho daily session (no backlog to reclassify — this is the first custody-vs-contract incident tracked for this topic).
- If a future incident is ambiguous (e.g., a compromised multisig that is also a Morpho curator), classify under **both** Rule #04 and Rule #05 and say so explicitly, rather than picking one.
