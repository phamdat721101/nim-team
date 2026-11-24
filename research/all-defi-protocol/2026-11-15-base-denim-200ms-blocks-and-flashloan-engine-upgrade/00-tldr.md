# TL;DR — Base "Denim" Protocol Upgrade & How to Upgrade Flashloan Engine for Instant Profit

**Session:** [README](./README.md) · **Source Post:** [x.com/base/status/2121510162208858569](https://x.com/base/status/2121510162208858569) · **Measured:** 2026-11-15 03:45 UTC.

---

### Headline Takeaways

1. **What Base Announced in the Linked Post:**
   - Base officially announced the mainnet deployment of the **Denim Protocol Upgrade**:
     - **200-Millisecond Native Blocks:** Block production reduced 10x from 2.0s to **200ms** (5 complete canonical blocks every second, 432,000 blocks/day).
     - **Flashblocks Completely Retired:** The experimental "Flashblocks" streaming layer was removed; all 200ms blocks are now fully realized canonical blocks with hashes, state roots, and receipts.
     - **BaseTime Predeploy:** Introduces on-chain millisecond-level time tracking and millisecond-resolution JSON-RPC fields (`timestampMs`, `blockTimestampMs`).
     - **B20 Token & PolicyRegistry Standards:** Enhanced transfer policy checks and safety controls.

2. **Forensic Reconciliation: Why Our Flashloan Engine Previously Missed Hits:**
   - **The 200ms Mismatch:** Our sentinel daemon polled HTTP RPCs every 250ms–350ms. In that interval, **1 to 2 complete canonical blocks have already finalized on Base**.
   - **The Flashblocks Myth Busted:** Past research hypothesized that winning bots were using a private Flashblocks preconfirmation feed. The Denim upgrade proves Flashblocks no longer exists—winners are simply streaming canonical 200ms blocks over WebSocket and backrunning immediately.
   - **The 60-Second Cooldown Trap:** In a 200ms block network, a 60-second cooldown spans **300 full canonical blocks**! Simulating 50s before an oracle update and going on cooldown gave competitors 300 separate blocks to seize liquidations uncontested.

3. **How to Upgrade the Flashloan Engine to Hit Immediate Profit:**
   - **Upgrade A (WebSocket Block Streaming):** Replace `while(true) + setTimeout(250)` HTTP polling with persistent WebSocket `eth_subscribe("newHeads")`. Receive new canonical block headers within ~5ms of production.
   - **Upgrade B (Pre-Built Calldata & Zero-Latency Broadcast):** Pre-compile encoded `executeMorphoMarketLiquidation` calldata for all positions at $HF < 1.02$. Eliminate sequential runtime `readContract` + `simulateContract` delays (saving 200ms).
   - **Upgrade C (Push-Feed AnswerUpdated Trigger):** Wire `FeedUpdateTrigger` to strike in the exact same 200ms block as the oracle update (or block $N+1$) with **zero cooldown**.
   - **Upgrade D (BaseTime Millisecond Accrual Strike):** Use `BaseTime` precision to calculate the exact millisecond fixed-oracle borrow loops (`wsNET`, `USDe`) cross $HF < 1.0000$.
   - **Upgrade E (Priority Fee Sizing):** Bid 10–15 gwei priority fees funded by the 4.4%–12.7% liquidation bonus to guarantee index 2 placement in the 200ms block.

Details: [01 Base Denim Protocol Upgrade Analysis](./01-base-denim-protocol-upgrade-analysis.md) · [02 How Denim Transforms Flashloan Arbitrage](./02-how-denim-transforms-flashloan-arbitrage.md) · [03 Flashloan Engine Architecture Upgrade Spec](./03-flashloan-engine-architecture-upgrade-spec.md).
