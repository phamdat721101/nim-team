# 01 — Running Jobs & US Open Bell Forensics

**Session:** `2026-11-18-vault-jit-flashloan-relayer-business-model`  
**Topic:** [All DeFi Protocol Research](../../README.md)  
**Status:** Ingested & Verified  

---

## 1. Live Census of Background Daemons (14:32 UTC)

At 14:32:00 UTC (2 minutes after the 14:30:00 UTC Wall Street Opening Bell), four production daemons are running continuously across Base, Arbitrum, Robinhood Chain, and Sui:

```mermaid
graph TD
    A[Autonomous Daemon Suite] --> B[Task-14589: Robinhood Stock Oracle Backrunner]
    A --> C[Task-14170: Tri-Chain EVM Sentinel]
    A --> D[Task-14431: Across v3 Intent Relayer]
    A --> E[Task-13683: Fast Sui Sentinel]

    B -->|500ms Cash Mode| B1["AAPL Transmit Caught ($353.94)<br/>COIN Target 0x12Bed481... at HF 1.012892"]
    C -->|308ms Multicall| C1["4,623 Markets Monitored<br/>wsNET HF 1.0110 | Arcadia #15062 HF 1.1930"]
    D -->|2500ms Standard| D1["2,700 Deposits Audited<br/>142 Active | 139 Public | 132 CoW Matches"]
    E -->|1485ms RPC Stream| E1["65 Live NAVI Borrowers<br/>DeepBook v3 Dislocation: -134.16 bps"]
```

### Detailed Status & Telemetry
1. **`task-14589` (`scripts/robinhood-stock-oracle-backrunner.ts`):**
   - **Mode:** Automatically switched to `US CASH MARKET (14:30-21:00 UTC)` at block `117468137`.
   - **Cadence:** Polling at **500 ms** (high velocity).
   - **Bell Transmissions:**
     * At 14:31:23 UTC (block `117468279`), caught an `AnswerUpdated` transmit on `AAPL` ($353.9443 USD). Evaluated 12 borrowers; closest borrower `0x7F7F08b2...` sits at HF 1.122666.
     * `COIN` borrower `0x12Bed48168bb4fdf4e8a113a37b3f9ff7cb5beaa` monitored at **HF 1.012892** (+1.28% buffer to strike).
     * `NVDA` at $159.6787 USD; closest borrower at HF 1.192522.
   - **Execution Shield:** Live `ctx.walletClient.writeContract` enabled, ready to broadcast the instant `hf < 1.0000`.
2. **`task-14170` (`scripts/fast-multicall-evm-sentinel.ts --daemon`):**
   - Completed **91,120+ cycles** with an average latency of **308 ms**.
   - Monitoring 4,623 markets across Base (3,086), Robinhood (1,115), and Arbitrum (422).
   - Robinhood drift: `wsNET/USDG` ($5,635 debt) at HF 1.0110 decaying to liquidation in 74.7 hours.
3. **`task-14431` (`scripts/multi-chain-intent-relayer-daemon.ts`):**
   - Audited **2,700 Across deposits**, tracking **142 active in-flight orders**, **139 open in public window**, and **132 reciprocal CoW netting matches**.
4. **`task-13683` (`scripts/fast-sui-sentinel.ts --daemon`):**
   - Completed **23,130+ cycles** at 1,485 ms.
   - DeepBook v3 / Pyth CLOB dislocation active at **-134.16 bps**.

---

## 2. The Core Problem: Why Waiting for Liquidations Stalls Revenue

While our lending sentinels are operating with 100% precision and zero revert losses, they highlight the fundamental reality of liquidation hunting:
- **Insolvency is Binary:** Borrowers remain solvent until their collateral value falls below their debt obligation ($\text{HF} < 1.0000$).
- **Market Volatility Required:** On days where markets trade sideways or drift slowly, liquidations sit idle.
- **Intent Relaying Never Sleeps:** In contrast, cross-chain bridging and DEX swaps occur continuously. Across v3 processes **~4.5 deposits per minute** between Base and Arbitrum, and UniswapX/1inch execute thousands of daily retail swaps.

To achieve continuous daily income, the engine must execute the **Flashloan Relayer Fill Business Model** defined in [`docs/vault-jit.md`](file:///Users/phamdat/biz-team/bd-team/docs/vault-jit.md).
