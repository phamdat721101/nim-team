# 02 — How Denim Transforms Flashloan Arbitrage and Liquidations

**Date:** 2026-11-15 03:50 UTC. Architectural impact on MEV, liquidation engines, and taker execution.

---

### 1. The Polling Death Spiral (250ms Poll vs 200ms Block)

Before the Denim upgrade, a 250ms HTTP polling loop checked state roughly 8 times within a single 2-second block, giving polling bots an acceptable probability of catching state changes before the next block.

Under Denim's 200ms block cadence, the physics of HTTP polling completely break down:

```
  TIME ELAPSED:   0ms              100ms             200ms             300ms
  BLOCK CADENCE:  ├────────────── Block N ────────────┤──────────── Block N+1 ───────────┤
  HTTP POLLING:   ├─ Request ──► ├─ Network ─► ├─ Response ─► ├─ Process ─► ├─ Send Tx ──►
                                                                               ▲
                                                          MISSED THE BLOCK! ───┘
```

- **HTTP Request Overhead:** A standard HTTP JSON-RPC call over TCP/TLS requires 40–90ms round-trip latency.
- **Processing & Simulation:** Evaluating positions, simulating transactions, and encoding calldata adds another 120–160ms.
- **The Result:** Total cycle duration exceeds **250ms–350ms**. In that time, **1 to 2 complete canonical blocks have already closed on Base**.
- A polling bot is perpetually competing on state from block $N-1$ while the sequencer is already filling block $N+1$.

---

### 2. The Flashblocks Myth Debunked

In prior investigations ([doc 07](../../2026-11-13-sentinel-upgrade-log-analysis/07-base-cascade-missed-svr-oracle.md), [doc 12](../../2026-11-13-sentinel-upgrade-log-analysis/12-cooldown-loss-and-retail-zero-capital-lanes.md)), searchers and engineers hypothesized:
> *"Winners must be using a private Flashblocks preconfirmation websocket feed to see pending transactions before the block closes."*

**The Denim Upgrade Proves This Hypothesis False.**
- Denim **completely deleted Flashblocks from the Base codebase**.
- There is no Flashblocks preconfirmation feed.
- The winning bots (`0x9cBb82b9`, `0xD12810B1`, `0x4FE15238`) are winning because they:
  1. Stream canonical block headers directly over **WebSocket (`eth_subscribe("newHeads")`)** with zero polling overhead.
  2. Maintain pre-compiled liquidation calldata in memory, eliminating runtime encoding.
  3. Submit transactions with **10–15 gwei priority fees**, placing them in transaction index 2 of the 200ms block.

---

### 3. The 60-Second Cooldown Disaster

In a 200ms block network, time-based cooldowns operate on a completely different scale:

$$\text{Blocks per 60 Seconds} = \frac{60\text{ seconds}}{0.200\text{ seconds/block}} = \mathbf{300\text{ Canonical Blocks}}$$

During the Nov 14 cascade (02:27:48 UTC):
- Our engine identified 6 cbETH borrowers approaching liquidation.
- It simulated them 50 seconds before the oracle updated $\to$ received `POSITION_HEALTHY`.
- It placed the borrowers on a **60-second cooldown**.
- **For the next 300 canonical blocks, the engine was completely blind.**
- At block 57164724 (block 250 of the cooldown), the oracle updated and competitors liquidated all 6 positions.
- When the cooldown expired 50 blocks later, the positions were long dead.

**Rule:** Time-based cooldowns on `POSITION_HEALTHY` must be completely eliminated on push feeds. Re-evaluations must be tied strictly to block arrivals or `AnswerUpdated` events.
