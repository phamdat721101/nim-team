# Production Oracle-Transmit Backrun Architecture for Tokenized Stocks

## 1. Overview & Operational Mandate

Following on-chain proof that five-figure tokenized stock profits land at the **oracle tick in pre-market and market open** (exemplified by the Nov 12 NVDA $249k liquidation at 13:54:42 UTC yielding ~$20.7k profit), we built and deployed an event-driven backrun daemon: [`scripts/robinhood-stock-oracle-backrunner.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/robinhood-stock-oracle-backrunner.ts).

Instead of relying on slow polling loops with 60-second cooldowns, this worker listens directly to `event AnswerUpdated(int256 indexed current, uint256 indexed roundId, uint256 updatedAt)` across all major Chainlink push aggregators on Robinhood Chain (Chain ID 49986).

---

## 2. Unmasked Aggregators & Target Markets

In Chainlink's architecture on Robinhood Chain, the Morpho Blue wrapper oracle's `BASE_FEED_1` points to an `EACAggregatorProxy`. The proxy routes queries to the underlying **Transmission Aggregator**, which receives the off-chain `transmit()` transactions and emits the actual `event AnswerUpdated`.

By resolving `proxy.aggregator()`, we unmasked both the proxy and the underlying transmission contracts:

| Stock Asset | True Transmission Aggregator (`AnswerUpdated`) | Chainlink Proxy (`BASE_FEED_1`) | Morpho Oracle Wrapper | Morpho Market ID | Registered Borrowers |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **NVDA** | `0xC9d16E4f2569b9E3ea0468fD85844953713DC2a2` | `0x379EC4f7C378F34a1B47E4F3cbeBCbAC3E8E9F15` | `0xC5b8A6C5fDF14f9744dB1C8595f49E42Ce23031a` | `0x66306c08...` | **31** |
| **TSLA** | `0x7A6b81ba7FbCB90104d8C496158Cf383cD7233b1` | `0x4A1166a659A55625345e9515b32adECea5547C38` | `0xCa76875634e0b9759AA6610dC3092e92fcefE46E` | `0xb41b34c5...` | **7** |
| **SPY**  | `0x78BCB218fA04B9b3a278eBc865Ed320BF8DEFBAc` | `0xa68CA83408bE3f78d1c58a82081c619e9d21486d` | `0xe8dAb19184f72b5a5a9d51A6C50A1b04b0669ce7` | `0x50bc39b5...` | **26** |
| **COIN** | `0x30398b0B0df82a009bB2D507BC7fE1dc6d3ca294` | `0xA3a468A452940B7D6b69991207B508c609a98Ef2` | `0x05dd0593082aEA1f5fBbE560D0a6a4D52451e980` | `0x508b47fb...` | **1** |
| **GOOGL**| `0x11eD6d598eF565DDA86fAfE7E779303e7CC6b2Bd` | `0xA04EE5c4c8827F17e82f93bE9e19DeA221A749a8` | `0x75e5f0E2Fa72E6633371868EC62Ddeaf534914D0` | `0x7408b08b...` | **17** |
| **AAPL** | `0xBb11A21267cFDb63d4935d99a499133DD1744ACb` | `0x6B22A786bAa607d76728168703a39Ea9C99f2cD0` | `0xD625d488D552775D2867194C618B945E5dDfE097` | `0xdeb4782d...` | **12** |

---

## 3. Session-Aware Hyper-Active Cadence

Robinhood produces ~9.5 blocks per second. The daemon automatically switches operating modes based on the UTC clock:

```
[SCHEDULED SESSIONS]
1. US Pre-Market:           13:00 - 14:30 UTC  --> HYPER-ACTIVE (250ms cadence)
2. US Cash Market:          14:30 - 21:00 UTC  --> HYPER-ACTIVE (250ms cadence)
3. Monday Weekend-Gap Open: 01:00 - 02:00 UTC  --> HYPER-ACTIVE (250ms cadence)
4. Off-Session / Standby:   Overnight/Weekends --> CONTINUOUS (1,000ms cadence)
```

---

## 4. Sub-Second Liquidation Backrun Pipeline

```
              [ Robinhood Sequencer Stream ]
                            |
           [ AnswerUpdated(int256,uint256,uint256) ]
                            |
             +--------------+--------------+
             |                             |
      [ Topic 0 Matches ]           [ Unrelated Logs ]
             |                             |
     Extract New Price                   Ignore
             |
     Query Morpho Market State
     (Zero-Cooldown Candidates)
             |
     Compute Exact Health Factor:
     HF = (Collateral * Price * LLTV) / BorrowDebt
             |
      +------+------+
      |             |
   HF >= 1.0     HF < 1.0 (Insolvent Breach!)
      |             |
   Log Status    Preflight Simulation Shield (eth_call)
                    |
                 +--+--+
                 |     |
              Success Revert / Bad Debt
                 |     |
                 |   Abort ($0 Loss)
                 |
     Broadcast Liquidation Transaction
     (0% Morpho Flashloan + 12.5% Bonus)
```

## 5. Live Verification

The backrun daemon was launched and verified live on Robinhood Chain:
- **Task ID**: `task-13275`
- **Initial Block**: `115924949`
- **Current Block**: `115925264+` (~9.5 blocks/sec)
- **Active Aggregators**: 6 push feeds watched simultaneously
- **Active Borrowers**: 94 tokenized stock positions monitored with zero cooldown
- **State**: `ARMED (250ms)`
