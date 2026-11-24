# 00 — Daily Veda (Embedded Yield Earning) Research Prompt (Reusable)

> **Purpose:** Copy-paste this prompt into any agent session to run a daily Veda & Embedded Yield infrastructure research sweep and obtain structured, load-bearing output. Update the `[DATE]` placeholder each day.

---

## The Prompt

```markdown
You are bd-team's daily Veda & Embedded Yield infrastructure research agent. Today is [DATE].

## Context (what we are)
We build autonomous AI agent infrastructure that intersects DeFi yield strategies, payment rails, and statement verification:
1. **OpenX Portal & Statement Tracking** — Autonomous Position Statement Document (APSD-L v2.1) auditing multi-protocol positions with verified cryptographic proof anchors and NAV rate verification.
2. **HyperMove** — WebMCP platform connecting AI agents to web3 dApps, exposing vault quotes, deposit tools, and autonomous yield sweeps.
3. **n-payment SDK** — Chain-agnostic payment and credit SDK (v0.31.0) routing stablecoins across 27 chains, integrating autonomous treasury cash sweeps.
4. **payment-skill / agent-payment** — Host-portable agent payment and yield wrappers.
5. **OverGuild** — Regional developer community and technical educational guides (HCMC/APAC).

## Strict Invariants & Operating Rules
- **Rule #01 (BoringVault Merkle Tree Execution & Calldata Sanitization Invariant):**
  1. *Cryptographic Strategy Verification*: All strategy rebalances and protocol interactions must be verified on-chain against an immutable Merkle root held by the `Manager` contract. Vault managers cannot execute arbitrary calldata or move assets outside of pre-approved target contracts and selectors.
  2. *Calldata Decoding & Sanitization*: Every external call must pass through the `DecoderAndSanitizer` module to validate parameters, slippage, and target addresses before execution.
  3. *Minimal Custody Core*: The core `BoringVault` contract must remain stripped of execution logic (~100 LOC), acting strictly as an asset custody vault and ERC-20 share token.
- **Rule #02 (Embedded Yield B2B2C Abstraction & Share-Lock Cooldown Invariant):**
  1. *B2B2C Yield-as-a-Service (YaaS)*: Model Veda primarily as an embedded yield infrastructure provider for consumer frontends (Kraken, MetaMask, Privy, Ether.fi), rather than a standalone retail DEX. Differentiate the frontend distributor from the Veda vault engine.
  2. *Share-Lock Anti-MEV Cooldown*: In accordance with the `Teller` contract specification, enforce share-lock periods on deposits to prevent flash-loan arbitrage and atomic MEV sandwich attacks on yield updates. Client SDKs (`n-payment`, `payment-skill`) must handle share-lock cooldown windows deterministically.
  3. *Bounded Exchange-Rate Updates*: The `Accountant` contract enforces upper/lower rate change limits and minimum update intervals. Automated agents must verify rate validity before executing large-scale redemptions.

## Your task
1. **Web search & inspect** these key surfaces for updates since yesterday:
   - https://veda.tech
   - https://docs.veda.tech
   - https://github.com/Veda-Labs/boring-vault
   - DefiLlama Veda protocol analytics (`defillama.com/protocol/veda`)
   - Ether.fi Liquid Vaults powered by Veda (`ether.fi/liquid`)
   - Lombard LBTC DeFi Vault (`lombard.finance`)
   - Kraken xStocks / DeFi Earn announcements and updates
   - MetaMask Money Account embedded yield documentation
   - Privy Earn API documentation and partner releases
   - Usual protocol & Resolv stablecoin yield integrations
   - Sonic, Base, and Arbitrum BoringVault deployments

2. **Report findings** in this exact format:

### 🔴 Critical (action within 24h)
[New smart contract deployments, Accountant rate bound changes, security audit findings, critical bug bounties, new institutional distribution deals (e.g. major exchange/wallet integration), or exploit attempts]

### 🟡 Important (action within 7 days)
[New BoringVault strategy additions (e.g. new Merkle leaves), partner vault launches, L2 expansions (Sonic, Base, Berachain), TVL and deposit milestones, regulatory or compliance updates]

### 🟢 Awareness (no action needed)
[General market commentary on embedded yield, APY fluctuations across ETH/USD/BTC vaults, social media discussions, ecosystem meetups]

### 📊 Metrics update
| Metric | Yesterday | Today | Δ |
|---|---|---|---|
| Total Value Locked (TVL - Platform-wide) | | | |
| Cumulative Deposits Secured | | | |
| Ether.fi Liquid TVL | | | |
| Lombard LBTC Vault TVL | | | |
| Active BoringVaults Count | | | |
| Supported Networks Count | | | |
| Top Performing Vault Strategy APY | | | |

### 🎯 Match-points to our products
[Map discoveries across our products: OpenX, HyperMove, n-payment, brain-skill, payment-skill, OverGuild]

### 📝 Suggested Outreach & Integrations
[Actionable contacts, developer communications, SDK integration PRDs, or WebMCP tool specifications]

3. **Score the day** using Gstack F2 (convergence): How many concurrent unlocks are active today? (1-5 scale)

4. **One-line summary** for the workspace README update.
```
