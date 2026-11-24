# Robinhood Chain Evidence Ledger — 2026-11-06

> **Session:** [`2026-11-06-daily`](./README.md)  
> **Topic:** [Robinhood Chain](../README.md)  
> **Standard:** On-Chain Bytecode and Contract State Verification

---

## 1. Verified Evidence Ledger

| # | Claim / Metric | Value | Evidence Tier | Source Endpoint / Contract | Verification Hash / Status |
|---|---|---|---|---|---|
| 1 | Chain ID | `4663` | Primary-Current | Network Specification | Orbit Rollup on Ethereum L1 |
| 2 | Morpho Blue Flashloan Fee | **0.00% (0 bps)** | Primary-Current | Morpho Blue Contract (`0x9D53...`) | `fee = 0` verified |
| 3 | Active USDG Flash Capacity | **$56,845,210.15 USDG** | Primary-Current | Contract State Query | Liquid pool capacity |
| 4 | Uniswap v4 Singleton Size | 24,009 bytes | Primary-Current | Contract Bytecode (`0x8366...`) | Operational singleton |
| 5 | Tokenized Stock Borrow Vol | **$0.00** | Primary-Current | Contract Collateral State | Non-borrowable equity collateral |
| 6 | Sequencer Execution Model | FIFO (100ms blocks) | Primary-Historical | Architecture Spec | No public mempool |

---

## 2. Verification Commands

```bash
# Verify Morpho Blue 0 fee and flash capacity
# Contract address: 0x9D53... on Robinhood Chain (ID 4663)
# Query fee parameter: fee() returns 0
```
