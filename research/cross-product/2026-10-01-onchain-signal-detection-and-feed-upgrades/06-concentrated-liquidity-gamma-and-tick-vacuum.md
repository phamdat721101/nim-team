# 06 — Concentrated Liquidity Gamma & Tick Vacuum Radar

> **Standard:** Pure ASCII English Markdown  
> **Protocols:** Uniswap v3, Camelot v3, PancakeSwap v3  
> **Underlying Storage:** `tickBitmap(int16)` and `ticks(int24)` mappings  

---

### 1. The Blind Spot of Single-Tick Monitoring

Most basic arbitrage bots query only `slot0()` (current tick and $sqrtPriceX96$). 
However, **a single tick provides zero information about market depth**:
* A pool at tick $200{,}000$ could have $\$5{,}000{,}000$ in active liquidity at tick $200{,}001$ (an impenetrable wall).
* Or it could have **$0 in liquidity** from tick $200{,}001$ all the way to tick $200{,}050$ (a **Liquidity Vacuum**).

In a Liquidity Vacuum, a tiny $\$2{,}000$ market swap will blow through 50 ticks of empty space, moving the spot price by **+50 bps instantaneously**.

```
Liquidity Depth L(t)
 $1M │         ┌────────┐                               ┌────────┐
     │         │ LP Wall│                               │ LP Wall│
 $500k│        │ Tick A │                               │ Tick B │
     │         │        │                               │        │
  $0 └─────────┴────────┴───────[VACUUM ZONE]───────────┴────────┴──
                         Tick 200,000       Tick 200,050
                         (Zero Liquidity: Price jumps freely!)
```

---

### 2. Reading the On-Chain Tick Bitmap

Uniswap v3 stores initialized ticks in a 1-bit-per-tick compressed bitmap:

```solidity
// Word position is tick // 256
mapping(int16 => uint256) public tickBitmap;
```

Each bit in a 256-bit word indicates whether a specific tick has non-zero initialized liquidity:
* Bit = `1`: An LP position begins or ends at this tick.
* Bit = `0`: No orders exist at this tick (liquidity remains constant or zero).

By querying a single 32-byte storage slot (`tickBitmap[word]`), the engine ingests the initialization status of **256 consecutive ticks in a single off-chain read (25ms)**.

---

### 3. The Liquidity Vacuum Signal Formula

For any price range $[t_{\text{current}}, t_{\text{target}}]$:

1. **Active Depth Integral:**
   $$L_{\text{effective}} = \sum_{t=t_{\text{current}}}^{t_{\text{target}}} L(t)$$
2. **Price Elasticity Index (PEI):**
   $$\text{PEI} = \frac{1}{L_{\text{effective}}}$$
   * **High PEI ($\ge 10^{-17}$):** Liquidity vacuum detected. The pool is brittle; any small trade creates extreme price impact.
   * **Low PEI ($< 10^{-21}$):** Deep pool. The pool absorbs large trades with negligible slippage.

---

### 4. Implementation Blueprint: Bitmap Vacuum Scanner

```typescript
import { type PublicClient, slice } from 'viem';

export interface VacuumZone {
  startTick: number;
  endTick: number;
  widthTicks: number;
  isVacuum: boolean;
}

export async function scanTickVacuum(
  client: PublicClient,
  pool: `0x${string}`,
  currentTick: number,
  tickSpacing: number = 10
): Promise<VacuumZone> {
  const compressed = Math.floor(currentTick / tickSpacing);
  const wordPos = compressed >> 8; // divide by 256

  // Query tickBitmap word
  const bitmapHex = await client.readContract({
    address: pool,
    abi: [{
      name: 'tickBitmap',
      type: 'function',
      inputs: [{ name: 'wordPosition', type: 'int16' }],
      outputs: [{ name: '', type: 'uint256' }],
      stateMutability: 'view'
    }],
    functionName: 'tickBitmap',
    args: [wordPos]
  });

  const wordBigInt = BigInt(bitmapHex);
  const bitPos = compressed % 256;

  // Scan next 30 bits for initialized ticks
  let nextInitBit = -1;
  for (let b = bitPos + 1; b < Math.min(256, bitPos + 30); b++) {
    if ((wordBigInt & (1n << BigInt(b))) !== 0n) {
      nextInitBit = b;
      break;
    }
  }

  const gap = nextInitBit > 0 ? (nextInitBit - bitPos) * tickSpacing : 0;

  return {
    startTick: currentTick,
    endTick: currentTick + gap,
    widthTicks: gap,
    isVacuum: gap >= 20 // 20 ticks = 20 bps of empty air
  };
}
```

---

### 5. Tactical Exploitation of Tick Vacuums

When a vacuum of $\ge 20$ ticks is detected on Pool A (e.g. Camelot v3 WETH/USDC) while Pool B (Uniswap v3) has deep continuous liquidity:
1. **Asymmetric Route Routing:** The engine routes trades **into** the vacuum to force a sharp price shift, then sells the acquired asset on the deep pool at full equilibrium value.
2. **Pre-Emptive Sizing Calibration:** If a vacuum is confirmed, the engine immediately sets `candidateSizes = [500, 250, 100]` to avoid blowing through the second LP wall, maximizing capture of the empty price range with minimal capital.
