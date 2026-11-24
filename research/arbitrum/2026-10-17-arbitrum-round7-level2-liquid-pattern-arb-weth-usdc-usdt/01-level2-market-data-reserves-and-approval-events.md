# 01 — Level-2 Market Data, Reserves, and Approval Events

## Level-2 Context Integration

Autonomous arbitrage execution requires sub-second visibility into on-chain market dynamics beyond static quotes. Level-2 telemetry captures active block context, sequencer pricing, pool reserve states, and approval signals.

### 1. Arbitrum One Sequencer Telemetry

At execution time, the public Arbitrum One RPC provided the following block-pinned parameters:
- **Block Height:** `#515660806`
- **Block Timestamp:** `2026-10-17T11:38:02.000Z`
- **Sequencer Base Gas Fee:** `0.02 Gwei` (0.00000002 Gwei per gas unit, reflecting optimal L2 cost efficiency)
- **Chain ID:** `42161`

### 2. On-Chain ERC-20 Approval Events

To gauge incoming order flow and whale intent, the agent queried on-chain `Approval(address indexed owner, address indexed spender, uint256 value)` events across the latest 50 blocks for each target asset:

| Asset | Address | Approval Events (Last 50 Blocks) | Active Spender Pattern |
| :--- | :--- | :---: | :--- |
| **ARB** | `0x912CE59144191C1204E64559FE8253a0e49E6548` | 0 | Resting order flow |
| **WETH** | `0x82aF49447D8a07e3bd95BD0d56f35241523fBab1` | 2 | Uniswap v3 Router (`0xE592427A...`) |
| **USDC** | `0xaf88d065e77c8cC2239327C5EDb3A432268e5831` | 11 | Bridging & settlement routers |
| **USDT** | `0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9` | 13 | SushiSwap & Odos aggregator routers |

The high frequency of approval events on stablecoins (`USDC`, `USDT`) and `WETH` indicates that intermediate liquidity routing is active and receptive to dynamic volume.

### 3. Pool Reserve Balances

The pool reserves for canonical asset pairs were retrieved directly from contract storage:

```
• ARB / WETH (500 bps):  5,273,033.29 ARB  +  331.53 WETH
• WETH / USDC (500 bps): 9,033.78 WETH     +  12,738,512.69 USDC
• ARB / USDC (500 bps):  619,601.94 ARB    +  25,798.39 USDC
• WETH / USDT (500 bps): 1,668.46 WETH     +  1,713,817.09 USDT
• USDC / USDT (100 bps): 150,976.48 USDC   +  1,081,405.88 USDT
```

These reserve figures confirm that `ARB / WETH` and `WETH / USDC` offer the highest depth on Arbitrum One, capable of absorbing institutional flash loan tranches without catastrophic slippage.
