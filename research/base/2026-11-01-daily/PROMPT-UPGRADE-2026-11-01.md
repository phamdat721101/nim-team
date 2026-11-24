# Daily Research Prompt Upgrade — Base (v1.04 → v1.05) — 2026-11-01

> **Patch Target**: [`research/base/00-daily-research-prompt.md`](../00-daily-research-prompt.md)  
> **Previous Version**: `v1.04` (as of 2026-10-31, 6 rules, 20 surfaces)  
> **New Version**: **`v1.05`** (7 rules, 23 surfaces)  
> **Changelog**: Adds **Rule #07** (Superchain Interoperability & Shared Sequencer Atomicity Invariant) and monitoring surfaces #21–#23.

---

## 1. Upgrade Justification

With the deployment and active testnet staging of the **Optimism Superchain ERC-7802 interoperability standard**, cross-L2 token movement between Base, OP Mainnet, and Zora is transitioning from asynchronous bridge contracts with multi-minute delays to atomic, message-passing mint-and-burn mechanisms.

This introduces two crucial agent execution considerations:
1. **Cross-L2 Atomicity & Liquidity Locks**: Automated agents executing multi-leg cross-Superchain arbitrage or debt rebalancing must ensure that destination-chain mint events are verified before releasing collateral on the origin chain.
2. **Sequencer Dependency & Re-org Boundaries**: During cross-L2 transfers, if one Superchain sequencer experiences a delay or re-org, cross-chain state must gracefully pause rather than assuming instant 2-second synchronization.

---

## 2. Invariant Rule #07 Addition

```markdown
### Rule #07 (Superchain Interoperability & Shared Sequencer Atomicity Invariant)

1. **ERC-7802 Cross-L2 Mint/Burn Verification**:
   - Any autonomous payment or liquidity rebalancing agent moving assets across Superchain rollups (Base <-> OP Mainnet <-> Zora) using ERC-7802 standards must verify the cryptographic receipt of the origin-chain burn before initiating destination-chain execution.
2. **Cross-Rollup Sequencer Latency Tolerance**:
   - Do not assume synchronous cross-L2 composability until shared sequencers are officially activated on Mainnet. Configure cross-chain timeout thresholds to a minimum of 60 seconds to accommodate independent sequencer batch posting to Ethereum L1.
3. **Liquidity Fragmentation Guard**:
   - When evaluating DeFi lending or DEX rates across Superchain chains, separate Base-native liquidity from bridged pool liquidity. Report protocol TVL on Base as an independent metric.
```

---

## 3. New Monitoring Surfaces (#21–#23)

- **Surface #21: Optimism Superchain ERC-7802 Interoperability Contracts** (`github.com/ethereum-optimism/specs/blob/main/specs/interop`): Monitor cross-L2 messaging specs, token interfaces, and testnet deployments.
- **Surface #22: Coinbase AWS Nitro Enclave Attestation Registry**: Monitor official CDP enclave measurement registers and hardware security module firmware updates for agent wallet key isolation.
- **Surface #23: Aerodrome Slipstream CLMM Volatility Feeds**: Track concentrated liquidity pool utilization, fee tier yields, and slipstream ticks for Base-native stablecoin and blue-chip pairs.
