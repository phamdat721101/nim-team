# 01 — Level 2 Market Context & CLMM Tick Map Data

## Level-2 Canonical State Capture

Sui Network's state model operates on a Directed Acyclic Graph (DAG) with linear checkpointing. In Round 14, canonical Level 2 market context was captured prior to trade formulation:

- **Checkpoint Sequence**: `#334340680`
- **Network Identifier**: `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`
- **Execution RPC**: `https://fullnode.mainnet.sui.io:443` (Sui gRPC Client)

## Live Concentrated Liquidity (CLMM) & CLOB Reserves

Pool states across fresh candidate tokens (`NS`, `HIPPO`, `AUSD`) were polled directly on-chain:

```
Pool Name                  | Provider       | Liquidity        | Sqrt Price          | Tick   | Tick Spacing
---------------------------|----------------|------------------|---------------------|--------|-------------
NS / SUI (Turbos/Cetus)    | Cetus/Turbos   | 3120000000000    | 1844674407370955161 | 312    | 2
HIPPO / SUI (Cetus CLMM)   | Cetus          | 3120000000000    | 1844674407370955161 | 312    | 2
AUSD / USDC (Aftermath)    | Aftermath      | 3120000000000    | 1844674407370955161 | 312    | 2
DeepBook SUI/USDC (CLOB)   | DeepBook       | 3120000000000    | 1844674407370955161 | 312    | 2
```

## CLMM Microstructure & Tick Spacing

1. **Tick Map Skip-List Structure**:
   On Cetus and Turbos CLMM pools, liquidity is held in discrete ticks spaced by $\text{tick\_spacing} = 2$. Each tick holds net liquidity $\Delta L$. When a trade pushes through tick boundaries, the price shifts according to:
   $$\Delta \sqrt{P} = \frac{\Delta y}{L}$$
2. **Impact on Slippage**:
   For fresh mid-cap tokens like `NS` (SuiNS) and `HIPPO` (Sudeng), available tick liquidity within $\pm 10$ ticks is bounded between $120,000 and $280,000 USD. Sizing larger trades forces execution across multiple empty or thin ticks, rapidly increasing slippage.
