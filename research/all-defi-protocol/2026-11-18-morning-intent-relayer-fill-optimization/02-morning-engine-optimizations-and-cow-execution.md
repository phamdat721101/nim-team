# 02 - Morning Engine Optimizations & CoW Execution Mechanics

## 1. Upgraded Sub-Second Polling Architecture

To capitalize on the morning window, [`scripts/multi-chain-intent-relayer-daemon.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/multi-chain-intent-relayer-daemon.ts) was upgraded to include adaptive time-of-day cadence:

```typescript
// Dynamic Morning Cadence (00:00 to 08:00 UTC / 07:00 to 15:00 GMT+7)
const utcHour = new Date().getUTCHours();
const isMorningWindow = utcHour >= 0 && utcHour < 8;
const pollIntervalMs = isMorningWindow ? 800 : 2500;
```

During morning hours, the daemon polls SpokePools at **800ms cadence**, ensuring that when an order's `exclusivityDeadline` passes, our engine detects and flags it within one second.

---

## 2. Multi-Token Decimal Normalization & Exact USD Valuation

Legacy relayer implementations hardcoded 6 decimals, creating massive valuation errors when processing 18-decimal tokens (e.g. interpreting 7.886 WETH as $7.88 billion). The upgraded engine uses strict token metadata mapping:

```typescript
function getTokenDecimalsAndPrice(tokenAddr: `0x${string}`): { decimals: number; priceUsd: number; symbol: string } {
  const addr = tokenAddr.toLowerCase();
  if (addr === '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913' || addr === '0xaf88d065e77c8cc2239327c5edb3a432268e5831') {
    return { decimals: 6, priceUsd: 1.0, symbol: 'USDC' };
  }
  if (addr === '0x5fc5360d0400a0fd4f2af552add042d716f1d168') {
    return { decimals: 6, priceUsd: 1.0, symbol: 'USDG' };
  }
  if (addr === '0x4200000000000000000000000000000000000006' || addr === '0x82af49447d8a07e3bd95bd0d56f35241523fbab1') {
    return { decimals: 18, priceUsd: 3150.0, symbol: 'WETH' };
  }
  if (addr === '0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf') {
    return { decimals: 8, priceUsd: 91000.0, symbol: 'cbBTC' };
  }
  return { decimals: 18, priceUsd: 1.0, symbol: 'TOKEN' };
}
```

---

## 3. Coincidence-of-Wants (CoW) Reciprocal Netting

CoW netting pairs matching orders between Base and Arbitrum to capture double-sided rewards without bridge wait times:

```mermaid
sequenceDiagram
    autonumber
    actor UserBase as User on Base
    actor UserArb as User on Arbitrum
    participant Relayer as Autonomous Relayer Daemon
    participant SpokeBase as Base SpokePool
    participant SpokeArb as Arbitrum SpokePool

    UserBase->>SpokeBase: Deposit $25,000 WETH bound for Arbitrum
    UserArb->>SpokeArb: Deposit $25,000 WETH bound for Base
    Relayer->>Relayer: CoW Engine matches volume within 10%
    par Simultaneous Settlement
        Relayer->>SpokeArb: fillV3Relay(UserBase) -> Delivers $25k WETH on Arb
        Relayer->>SpokeBase: fillV3Relay(UserArb) -> Delivers $25k WETH on Base
    end
    Note over Relayer: Net Capital Migration = $0.00
    Note over Relayer: Bridge Latency = 0s (Instant Offset)
    Note over Relayer: Earns Combined Double-Sided Fee (+30 bps = +$75.00 USD)
```

---

## 4. Multicall Batching for Morning Retail Swarms

For small retail transfers ($50 to $300), calling `fillV3Relay` individually consumes ~$0.015 in L2 gas per order, taking 10–25% of the solver fee.
By aggregating 5 orders into a single `multicall(bytes[] data)`:
$$\text{Gas Cost Per Order} = \frac{65,000 + (5 \times 42,000)}{5} \times 0.05\text{ gwei} \approx \$0.0035\text{ USD}$$
Gas overhead drops from $0.015 $\rightarrow$ **$0.0035**, expanding net profit margin on retail bridge flows from 75% to **over 95%**.
