# 06 -- Karak Network & Mitosis: Universal Multi-Asset Restaking & Programmable Cross-Rollup Liquidity

> **Session:** [`2026-11-06-frontier-defi-wave-3-lvr-amms-btc-l2-move-evm`](./README.md)  
> **Topic:** [All DeFi Protocol](../README.md)  
> **Classification:** Universal Cryptoeconomic Security & Cross-Rollup Liquidity Virtualization

---

## 1. Karak Network V2: Universal Multi-Asset Restaking

While EigenLayer pioneered restaking exclusively for ETH and Liquid Staking Tokens (stETH, rETH), billions of dollars in non-ETH assets (stablecoins, BTC, ERC-20 tokens) remained unable to earn cryptoeconomic security yields.

**Karak** pioneers **Universal Restaking** across multiple chains:
- **Multi-Chain V2 Mainnet:** Deployed natively across **Ethereum, Arbitrum, Base, Optimism, and Mantle**.
- **Asset-Agnostic Collateral:** Secures **Distributed Secure Services (DSS)** using stablecoins (USDC, USDe, USD0), Bitcoin variants (cbBTC, LBTC, WBTC), and traditional LSTs.
- **Slashing Risk Segregation:** Allows DSS developers to specify distinct slashing risk profiles per asset tier (e.g. 5% slashing for volatile tokens, 0% slashing / interest-penalty-only for stablecoins).

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              KARAK UNIVERSAL RESTAKING FLOW                            │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Multi-Asset Deposit:                                                                │
│    - Depositor locks USDC, cbBTC, or wstETH on Base/Arbitrum                           │
│    - Receives a transferable Restaked Receipt Token                                    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 2. DSS Validation Service Allocation:                                                  │
│    - Restaked capital is delegated to validate decentralized AI coprocessors,          │
│      cross-chain bridges, and zero-knowledge prover networks (DSS)                    │
│    - Yield is paid in native service fees + restaking incentive multipliers            │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 3. Native Layer-2 Slashing Guard:                                                      │
│    - Slashing contracts execute on L2, eliminating expensive Ethereum L1 gas burns    │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Mitosis: Cross-Rollup Modular Liquidity Matrix

Modular blockchains (Celestia, Dymension, Rollup frameworks) have fragmented liquidity across dozens of isolated L2/L3 execution environments. An LP providing liquidity on Rollup A cannot easily earn fees or back loans on Rollup B without cumbersome bridging.

**Mitosis** solves this by establishing a **programmable cross-chain liquidity matrix**:
- **Scale:** Exceeds **$200 Million USD in cumulative deposits** across its Ecosystem-Owned Liquidity (EOL) and Matrix vaults.
- **Programmable `miAssets`:** When users deposit assets (e.g. USDC, ETH), Mitosis mints synthetic **`miAssets` (e.g. `miUSDC`)** that can be utilized simultaneously across multiple rollups.
- **Yield Aggregation:** `miAssets` automatically harvest yields from whichever modular rollup currently offers the highest lending or swap volume, rebasing balances continuously.

---

## 3. Autonomous Agent Integration Blueprint

### Touchpoint 1: Multi-Asset Staking Yields in [`n-payment SDK`](file:///Users/phamdat/biz-team/bd-team/n-payment/README.md)
The `n-payment` SDK can expose a Karak V2 restaking adapter:
- Allows agents holding stablecoin balances (USDC on Base or Arbitrum) to restake into Karak DSS services.
- Earns an additional 4%–7% restaking APY on idle payment balances with zero ETH exposure.

### Touchpoint 2: Cross-Rollup Rebalancing in [`openx-rollover`](file:///Users/phamdat/biz-team/bd-team/openx-rollover/README.md)
By leveraging Mitosis `miAssets`:
- `openx-rollover` can shift debt collateral between Arbitrum, Optimism, and Base without paying third-party bridge slippage or waiting for multi-hour optimistic withdrawal periods.
