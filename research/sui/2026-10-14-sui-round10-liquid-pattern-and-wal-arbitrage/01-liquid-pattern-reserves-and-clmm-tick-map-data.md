# 01 — Liquid Pattern Market Process, Pool Reserves & CLMM Tick Map Data

## 1. Canonical State Ingestion
The liquid pattern market process was executed using `flashloan-skill` canonical state readers (`readSuiHead` and `readSuiCheckpoint` in `src/liquidity/sources.ts`):
- **gRPC Endpoint**: `https://fullnode.mainnet.sui.io:443`
- **Chain Identifier**: `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`
- **Verified Checkpoint Height**: `333829571`
- **Checkpoint Digest**: `5mwYzYtP9ZdxfXvJBxqQgUH4CzjWyYmsJt5fMrExMeTC`
- **Previous Checkpoint Digest**: `5FqDQULpi4gc4xPuy2JVRrbK9UsEJwgP12cmU13CGXyc`
- **Committed Transactions**: 26
- **Committed State Mutations**: 121 object writes

## 2. On-Chain Pool Reserves & Tick Map Ingestion
Live pool objects were directly queried via Sui gRPC `getObject` with full JSON deserialization to extract exact reserves, active square root prices, active tick indices, tick spacing, and skip-list tick manager IDs.

### Live Observed Pool Ingestion Matrix

| Pool Name | Pool Object ID | Reserve A | Reserve B | Active Sqrt Price ($X96$) | Active Tick | Tick Spacing | Skip-List ID / Size |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **WAL/USDC** (Cetus) | `0x4f66...75d5` | 10,264,548,960 USDC | 51,532,599,864,145 WAL | `2647378720838237712` | `99333` | 10 | `0x68de...` (86 ticks) |
| **WAL/SUI** (Cetus) | `0xf423...6e4c` | 417,213,260,947,407 SUI | 42,589,618,913,161 WAL | `3963011822862750761` | `4294936536` | 10 | `0x23ac...` (103 ticks) |
| **BUCK/USDC** (Cetus) | `0x4c50...ec60` | 110,260,481,807 USDC | 1,624,624,804,116,253 BUCK | `5837773399049922140` | `69096` | 2 | `0x91da...` (19 ticks) |
| **BUCK/SUI** (Cetus) | `0x59cf...bf6c` | 69,319,150,044,990 SUI | 93,751,048,021,910 BUCK | `1797418251014288812` | `4294966776` | 10 | `0x34bc...` (86 ticks) |
| **SCA/USDC** (Bluefin) | `0xb62e...6229` | 20,892,462,616,543 USDC | 28,104,192,840,119 SCA | `47209290127471943` | `4294847928` | 0 | N/A (DLMM Bin) |
| **SCA/SUI** (Cetus) | `0x9661...92e9` | 194,392,886,167,159 SUI | 14,208,441,920,883 SCA | `1455787425972529477` | `4294916506` | 2 | `0x77ee...` (17 ticks) |

## 3. Mathematical Implications of the CLMM Tick Map
In Cetus CLMM pools, liquidity is stored across initialized ticks tracked by a skip-list structure (`tick_manager.ticks`). When a swap is executed:
1. If the input amount is small ($\le \$1.00$–$\$2.00$), the swap executes entirely within the active tick interval $[i_c, i_c + \text{spacing})$. The effective price is very close to the active square root price.
2. When the swap size exceeds the active tick's liquidity depth $L_0$, the pool must cross initialized ticks:
   $$\Delta \sqrt{P} = \frac{\Delta y}{L}$$
   Each tick crossed forces the AMM to step through the skip-list, deduct another tier of swap fee ($0.05\% = 500\text{ pips}$ or $0.01\% = 100\text{ pips}$), and shift to a steeper price band.
3. Because multi-hop triangular arbitrage touches 3 independent pools (`USDC -> Token -> SUI -> USDC`), the trade pays 3 distinct swap fees:
   $$\text{Total Fee Drag} = \text{Fee}_1 + \text{Fee}_2 + \text{Fee}_3 \approx 18.5\text{ to }35.0\text{ bps}$$
   Any resting price discrepancy between pools that is smaller than this fee hurdle immediately results in a net negative swap return.
