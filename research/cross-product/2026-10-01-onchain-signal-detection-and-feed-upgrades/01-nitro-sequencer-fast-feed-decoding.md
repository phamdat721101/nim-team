# 01 — Arbitrum Nitro Sequencer Fast Feed & Soft-Mempool Transaction Decoding

> **Standard:** Pure ASCII English Markdown  
> **Source Component:** Arbitrum Nitro Sequencer Stream (`wss://arb1.arbitrum.io/feed`)  
> **Target Execution:** Sub-20ms Atomic Backrunning in Same Batch  

---

### 1. Conceptual Foundation & Architecture

Arbitrum One does not use a traditional peer-to-peer public mempool like Ethereum L1. Instead, all user transactions are submitted to the **Arbitrum Nitro Sequencer**. 

The Sequencer maintains a low-latency streaming endpoint known as the **Sequencer Feed** (available over WebSocket at `wss://arb1.arbitrum.io/feed` or private node endpoints). This feed broadcasts batches of unconfirmed transactions as they are ingested by the Sequencer, **typically 100ms to 250ms before they are sealed into an L2 block**.

```
+-----------------------------------------------------------------------------------------+
|                                ARBITRUM NITRO SEQUENCER                                 |
+-----------------------------------------------------------------------------------------+
       │
       ▼ (Real-Time Raw Ingestion Stream)
[Sequencer Feed: wss://arb1.arbitrum.io/feed]
       │
       ├──> Micro-Batch Parser: Slices RLP-encoded tx envelope
       │
       ├──> Calldata Decoder: Filter by known router addresses
       │     ├── Uniswap UniversalRouter: 0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD
       │     ├── Camelot Router:          0x1F721E2E82F6676FCE4eA07A5958cF098D339e18
       │     └── Aave v3 Pool:            0x794a61358D6845594F94dc1DB02A252b5b4814aD
       │
       ▼ (Pending Impact Evaluator)
[Compute Expected Post-Swap Tick: t_post = t_current + delta_t]
       │
       ▼ (If delta_t creates actionable cross-DEX spread >= 15 bps)
[Trigger Immediate Backrun Transaction directly to Sequencer RPC]
```

---

### 2. Calldata Decoding Specification

When an incoming transaction matches a tracked DEX router address, the engine inspects the 4-byte selector and decodes the swap parameters:

#### A. Uniswap UniversalRouter / SwapRouter02
- **Function Selector:** `0x04e45aaf` (`exactInputSingle((address,address,uint24,address,uint256,uint256,uint160))`)
- **Extracted Fields:**
  - `tokenIn`: Input asset being sold.
  - `tokenOut`: Output asset being bought.
  - `fee`: Pool fee tier (e.g. 100, 500, 3000).
  - `amountIn`: Size of trade in token units.
  - `amountOutMinimum`: Maximum allowable slippage.

#### B. Camelot v3 Router (Algebra AMM)
- **Function Selector:** `0x414bf382` (`exactInputSingle((address,address,address,uint256,uint256,uint160))`)
- **Extracted Fields:**
  - `tokenIn`, `tokenOut`, `amountIn`, `amountOutMinimum`, `limitSqrtPrice`.

---

### 3. Calculating Expected Price Shift ($\Delta t$)

To determine if a pending transaction will create an actionable spread, the engine models the tick movement before the transaction is mined.

For concentrated liquidity AMM pools with current active liquidity $L$:

$$\Delta \sqrt{P} = \frac{\Delta x \cdot \sqrt{P} \cdot (1 - \text{fee})}{L + \Delta x \cdot \sqrt{P} \cdot (1 - \text{fee})}$$

$$\Delta \text{tick} \approx \frac{2 \cdot \Delta \sqrt{P}}{\sqrt{P} \cdot \ln(1.0001)} \approx \frac{2 \cdot \Delta x \cdot (1 - \text{fee})}{L \cdot \ln(1.0001)}$$

* **Signal Rule:**
  If $|\Delta \text{tick}| \ge 15$ ticks (approx. $\ge 15.0 \text{ bps}$ of price displacement), the pending transaction will temporarily dislocate pool price away from Camelot v3 or PancakeSwap v3.

---

### 4. Atomic Backrunning Pipeline

1. **Transaction Formulation:** The engine generates an `executeDexPairArbitrage` transaction that purchases the depressed asset from the impacted pool and immediately sells it on the non-impacted pool.
2. **Priority Fee Bribe:** The transaction attaches a targeted priority fee:
   $$\text{PriorityFee} = \text{BaseFee} + \text{BribeGwei}$$
   Arbitrum Nitro processes transactions in sequence based on sequencer arrival and priority fee tier.
3. **Execution Latency:** Total latency from feed packet receipt to backrun broadcast: **< 18 milliseconds**.
