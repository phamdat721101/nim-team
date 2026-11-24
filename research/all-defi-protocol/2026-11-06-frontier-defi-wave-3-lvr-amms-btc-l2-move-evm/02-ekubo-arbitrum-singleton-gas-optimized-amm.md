# 02 -- Ekubo Protocol: Singleton Architecture, Fractional Ticks & Hyper-Gas-Optimized AMM

> **Session:** [`2026-11-06-frontier-defi-wave-3-lvr-amms-btc-l2-move-evm`](./README.md)  
> **Topic:** [All DeFi Protocol](../README.md)  
> **Classification:** High-Efficiency Singleton AMMs, Concentrated Liquidity & Modular Extension Hooks

---

## 1. Architectural Overview & The Multi-Hop Gas Bottleneck

On traditional multi-contract AMMs (Uniswap v2/v3, Sushiswap):
- Each trading pair is a separate factory-deployed contract.
- Routing a swap across 3 hops (`USDC -> WETH -> ARB -> USDT`) requires **3 distinct external contract calls and 6 token transfers (`transferFrom`)**.
- On Layer-2 networks, state access (`SLOAD`/`SSTORE`) and external calls account for over 70% of total transaction gas costs.

**Ekubo Protocol** (originally pioneered on Starknet and now deployed across Layer-2s including **Arbitrum**) eliminates this overhead through an **extreme singleton storage model**:
- **Single Core Contract:** All token pairs, liquidity positions, and balances live in a single contract.
- **Fractional Tick Precision:** Eliminates Uniswap’s rigid tick spacings (1, 10, 60), allowing liquidity providers to set ultra-precise concentrated price boundaries down to fractional basis points.
- **Internal Balance Shifting:** Multi-hop swaps execute entirely within memory and transient storage slots; physical ERC-20 transfers only occur once at entry and once at exit.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              EKUBO SINGLETON ROUTING                                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ MULTI-CONTRACT AMM (UNISWAP V3):                                                       │
│  User ──[transfer]──> Pool 1 (USDC/ETH) ──[transfer]──> Pool 2 (ETH/ARB)               │
│                                        ──[transfer]──> Pool 3 (ARB/USDT) ──> User      │
│  [Cost: 6 Token Transfers + 3 External Contract Invocations = ~180,000 Gas]           │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ EKUBO SINGLETON AMM:                                                                   │
│  User ──[Single Entry Transfer]──> [Ekubo Core Singleton Contract]                    │
│                                      - Internal balance shift: USDC -> ETH             │
│                                      - Internal balance shift: ETH -> ARB              │
│                                      - Internal balance shift: ARB -> USDT             │
│       <──[Single Exit Transfer]──── (Dispatched back to User)                          │
│  [Cost: 2 Token Transfers + 0 External Hops = ~65,000 Gas (64% Reduction)]             │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Modular Extension Hooks

Similar to Uniswap v4, Ekubo supports **custom extension hooks**:
- **Custom AMM Curves:** Extensions can implement logarithmic, constant-sum, or dynamic volatility curves on top of the singleton.
- **Pre-Swap and Post-Swap Oracles:** Real-time geometric mean TWAP updates computed in-line without separate contract oracle calls.
- **KYC / Compliance Allowlisting:** Institutional pools can enforce compliance checks directly within the hook callback without modifying core pool state.

---

## 3. Autonomous Agent Integration Blueprint

### Touchpoint 1: High-Frequency Flash Arbitrage in [`flashloan-agent`](file:///Users/phamdat/biz-team/bd-team/openx-flashloan/README.md)
When scanning Arbitrum One for price dislocations across Camelot, Uniswap v3, and Ekubo:
- Ekubo's 60%+ gas reduction lowers the minimum profitable spread hurdle from 12 bps down to **4 bps**.
- Multi-split atomic trades route through Ekubo with sub-cent gas overhead, unlocking dozens of micro-arbitrage opportunities per hour.

### Touchpoint 2: Low-Slippage Payment Settlement in [`HyperMove`](file:///Users/phamdat/biz-team/bd-team/HyperMove/README.md)
HyperMove's WebMCP payment facilitator routes cross-token payments through Ekubo's singleton router, ensuring client agents pay minimum execution gas when swapping user-deposited tokens into merchant-requested USDC.
