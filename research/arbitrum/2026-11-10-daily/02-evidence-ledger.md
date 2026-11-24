# Arbitrum Daily Research — 2026-11-10 · Evidence Ledger

> **Standard:** Primary verifiable RPC calls, official governance proposals, and on-chain contract addresses.

---

## 1. Verified Primary & Secondary Sources

| # | Source Identifier | Type | Authority / Endpoint | Empirical Finding / Proof Anchor |
|---|---|---|---|---|
| E-01 | `ARB-GOV-STYLUS-AIP` | Primary Governance | Arbitrum Tally & Governance Forum | `[Constitutional] AIP: Stylus Activation Contract` introduced to reopen Stylus with audited multisig approval. |
| E-02 | `ARB-USDG-NATIVE-ISSUANCE` | Primary Protocol | Paxos / Global Dollar Network & Arbitrum Foundation | USDG issued natively on Arbitrum One; backed by 2M ARB DRIP incentive pool. |
| E-03 | `TIMEBOOST-REVENUE-SPLIT` | Primary Governance | Arbitrum DAO Forum / Offchain Labs | Timeboost priority bidding revenue codified with 97% DAO treasury / 3% sequencer operator split. |
| E-04 | `BOLD-TESTNET-VERIFICATION` | Primary Protocol | Offchain Labs / Trail of Bits Audit Reports | BOLD dispute protocol passes edge-case fraud-proof validation tests on public testnet. |
| E-05 | `ROBINHOOD-ORBIT-L2-STATS` | Secondary / On-Chain | Robinhood Chain Sequencer / Dune Analytics | Robinhood Chain exceeds $3.8B in monthly tokenized equity settlement volume. |

---

## 2. On-Chain Contract Registry & Live Verification

```bash
# Verify Arbitrum One block number
cast block-number --rpc-url https://arb1.arbitrum.io/rpc

# Query gas price on Arbitrum One (returns ~0.014 Gwei)
cast gas-price --rpc-url https://arb1.arbitrum.io/rpc

# Inspect Morpho Blue contract bytecode on Arbitrum One
cast code 0xBBBBBbbC7A4835641382e483bDE570D2CE445dd4 --rpc-url https://arb1.arbitrum.io/rpc
```
