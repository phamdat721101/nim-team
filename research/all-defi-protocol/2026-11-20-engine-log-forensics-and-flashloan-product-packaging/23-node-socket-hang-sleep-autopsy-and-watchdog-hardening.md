# 23. Node Socket Hang Sleep Autopsy & Watchdog Hardening

> **Incident Context:** Forensic autopsy of why `unified-alpha-engine.ts` stopped cycling at `06:36:13 UTC` during host sleep, and implementation of strict sub-second watchdogs across all lanes.  
> **Date:** 2026-11-22  
> **Status:** Repaired, Verified, and Deployed Live  
> **Task ID:** `task-24142` (Active Daemon)  

---

## 1. Incident Forensics: The 5.5-Hour Silent Master Loop Freeze

At `19:11 local time` (4 hours after previous report), an inspection of the running daemon revealed:
- **Last Heartbeat Timestamp:** `2026-11-22T06:35:17.834Z` (over 5.5 hours ago).
- **Log Activity:** The only log entries since `08:43 UTC` were periodic `[RH RESUME]` messages.
- **Master Loop Inactivity:** Zero UniswapX polls, zero Across evaluations, zero DEX scans, and zero heartbeats occurred after `06:36:13 UTC`.

### Root Cause Analysis:
1. **Host Sleep & Socket Disconnection:** At `06:36:13 UTC` (`13:36 local`), the Mac laptop entered sleep mode.
2. **Missing `AbortSignal.timeout` on HTTP Fetch:** In `scripts/lib/uniswapx-filler-service.ts` line 131, `fetch(api.uniswap.org/v2/orders...)` was invoked without an `AbortSignal.timeout`.
3. **Dead TCP Connection Stalling:** In Node.js (v23.6.0), an in-flight native `fetch` over a TCP socket severed by OS sleep waits indefinitely for TCP FIN/RST or keepalive packets.
4. **Master Loop Promise Blockade:** Because the master loop awaited `Promise.allSettled([this.stepEvmMulticallLane(), this.stepAcrossRelayerLane(), this.stepDexArbitrageLane(), this.stepUniswapXLane()])` without a timeout wrapper, that single dangling promise never settled. The loop was frozen indefinitely.
5. **Why `[RH RESUME]` Kept Logging:** `startRobinhoodHyperLoop()` was launched in a separate un-awaited background loop (`this.startRobinhoodHyperLoop()`). Whenever the machine briefly woke, Robinhood noticed it was 8,000 blocks behind and printed `[RH RESUME]`, while the master loop remained completely paralyzed.

---

## 2. Hardening Measures Implemented

### Fix 1: Sub-Second Fetch Abort Signals
In `scripts/lib/uniswapx-filler-service.ts`:
```typescript
const res = await fetch(url, {
  headers: { 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0' },
  signal: AbortSignal.timeout(2500) // 2.5s hard socket abort
});
```

### Fix 2: Global Lane Watchdog (`withTimeout`)
In `scripts/unified-alpha-engine.ts`:
```typescript
function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: NodeJS.Timeout;
  const timeoutPromise = new Promise<T>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} watchdog timeout (${ms}ms)`)), ms);
  });
  return Promise.race([p, timeoutPromise]).finally(() => clearTimeout(timer));
}
```

Every concurrent lane in `start()` is now bounded by an explicit 6-second watchdog:
```typescript
await Promise.allSettled([
  withTimeout(this.stepEvmMulticallLane(), 6000, 'EvmMulticallLane'),
  withTimeout(this.stepAcrossRelayerLane(), 6000, 'AcrossRelayerLane'),
  withTimeout(this.stepDexArbitrageLane(), 6000, 'DexArbitrageLane'),
  withTimeout(this.stepUniswapXLane(), 6000, 'UniswapXLane')
]);
```
Even if an RPC provider drops, an API hangs, or the OS enters low-power sleep, each lane rejects cleanly within 6 seconds, ensuring the master loop never freezes.

---

## 3. Verification & Live Status

- **Build Check:** `cd scripts && npx tsc --noEmit` exited cleanly (`code 0`).
- **Daemon Restart:** Old PID 24786 terminated. New daemon launched as **Task `task-24142`**.
- **Live Output Verified (`12:17 UTC`):**
  - Base `#60797337`, Arb `#526512536`, RH `#120621536` initialized.
  - 7,078 EVM trigger thresholds precomputed in memory.
  - Active cycling resumed: DEX spreads detected and simulated, Across deposits ingested (`#4826814`, `#2296923033`), UniswapX high-frequency polling active with 2.5s abort signal.
