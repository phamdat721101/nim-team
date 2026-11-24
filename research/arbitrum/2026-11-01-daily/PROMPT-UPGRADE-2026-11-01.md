# Daily Research Prompt Upgrade — Arbitrum (v1.05 → v1.06) — 2026-11-01

> **Patch Target**: [`research/arbitrum/00-daily-research-prompt.md`](../00-daily-research-prompt.md)  
> **Previous Version**: `v1.05` (as of 2026-10-31, 6 rules, 27 surfaces)  
> **New Version**: **`v1.06`** (7 rules, 30 surfaces)  
> **Changelog**: Adds **Rule #07** (BoLD Multi-Party Dispute Bond & Fallback Quarantine Invariant) and monitoring surfaces #28–#30.

---

## 1. Upgrade Justification

As Arbitrum One continues production operation under the **BoLD (Bounded Liquidity Delay)** permissionless dispute resolution protocol, multi-party dispute assertions are subject to programmatic bond posting and challenge trees on Ethereum L1.

This introduces two vital operational constraints for autonomous keeper systems:
1. **Dispute Bond Solvency & Assertion Safety**: When automated agents participate in rollup state validation or monitor cross-layer settlement finality, they must assert that pending dispute trees do not have active conflicting assertions that could trigger an L1 challenge timeout.
2. **Fallback Quarantine Invariant**: If a dispute step produces conflicting valid-looking proofs, BoLD enables participants to halt Ethereum L1 settlement. Agent execution daemons must enter a quarantine mode, pausing large-scale cross-chain unwinds until L1 consensus resolves the dispute tree.

---

## 2. Invariant Rule #07 Addition

```markdown
### Rule #07 (BoLD Multi-Party Dispute Bond & Fallback Quarantine Invariant)

1. **L1 Settlement Assertions Monitoring**:
   - Automated agents executing cross-chain state mutations, large flash loans, or bridging operations between Arbitrum One and Ethereum L1 must monitor the BoLD `RollupCore` challenge state. Never broadcast irreversible capital commitments if an active dispute tree is pending resolution.
2. **Fallback Execution Quarantine**:
   - If a conflicting edge assertion is registered in the BoLD dispute protocol, agent daemons must immediately halt automated debt liquidation or collateral withdrawals and enter a read-only quarantine mode until the dispute window terminates with on-chain finality.
3. **Dispute Bond Verification**:
   - In any automated validation pipeline participating in challenge trees, assert that posted challenge bonds conform strictly to BoLD decimal scaling and minimum liquidity thresholds.
```

---

## 3. New Monitoring Surfaces (#28–#30)

- **Surface #28: BoLD Edge Assertion & Dispute Ledger** (`github.com/offchainlabs/nitro/tree/master/bold`): Monitor live challenge trees, bond postings, and dispute steps on Ethereum L1.
- **Surface #29: Paxos USDG 30-Day Incentive Gauge**: Monitor 30-day average TVL for Morpho Blue, Fluid, and other qualifying pools under the Arbitrum Foundation's 2,000,000 ARB reward program.
- **Surface #30: Offchain Labs Stylus Security Audit Trail**: Track Trail of Bits audit deliverables, formal verification reports, and governance votes on `[Constitutional] AIP: Stylus Activation Contract`.
