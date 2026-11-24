# 03 — Quad-Chain Execution Matrix: Base, Arbitrum, Robinhood & Sui

**Session:** `2026-11-18-vault-jit-flashloan-relayer-business-model`  
**Topic:** [All DeFi Protocol Research](../../README.md)  
**Status:** Architecture Matrix Formulated & Cross-Verified  

---

## 1. Comparative Architecture Across the 4 Target Chains

| Feature / Dimension | Base (Chain ID 8453) | Arbitrum (Chain ID 42161) | Robinhood (Chain ID 4663) | Sui (Mainnet Move) |
| :--- | :--- | :--- | :--- | :--- |
| **0-bps Flash Loan Source** | Morpho Blue (`0xBBBBBbbC7A084ca667733084bb568a826433B310`) | Balancer v2 Vault (`0xBA12222222228d8Ba445958a75a0704d566BF2C8`) | Morpho Blue (`0xBBBBBbbC7A084ca667733084bb568a826433B310`) / Uniswap v4 `unlock` | Move Hot Potato PTB (`navi::flashloan` / `scallop`) |
| **Available 0-bps Liquidity** | >$120M USDC / WETH | >$85M USDC / WETH / ARB | $54,924,964 USDG | >$45M SUI / USDC / USDT |
| **JIT Liquidity Mechanism** | Circle Gateway (`gatewayMint`) & Sprinter | Sprinter & Everclear Clearing Layer | Morpho USDG Flash Loan + Uniswap v4 pool | DeepBook v3 Flash Swap + NAVI JIT PTB |
| **DEX Routing Target** | Aerodrome Slipstream / Uniswap v3 | Camelot v3 / Uniswap v3 | Robinhood Native DEX / Uniswap v4 Stock AMM | DeepBook v3 CLOB (~400ms finality) |
| **Execution Latency** | ~200ms Flashblocks / 2s block | ~250ms Nitro block time | ~1s block time | ~400ms Sub-second finality |
| **Gas & Cost Profile** | ~$0.005–$0.01 / tx | ~$0.01–$0.03 / tx | **$0.00 FREE** (Karma gasless quota) | ~$0.001 SUI / tx |
| **Smart Contract Footprint** | EIP-7702 Delegated EOA / `PortableMultiSplitFlashExecutor` | EIP-7702 Delegated EOA / `PortableMultiSplitFlashExecutor` | Deployed `PortableMultiSplitFlashExecutor` (`0xba1b...`) | Move Programmable Transaction Block (Zero contract deploy required!) |

---

## 2. Chain-Specific Execution Mechanics

### 1. Base (Chain ID 8453): The High-Frequency Intent Hub
- **Opportunity Spectrum:** Highest volume of Across v3 intent deposits (over 65% of all monitored bridge traffic) and CoW protocol retail settlement.
- **Flash Loan Mechanism:** Morpho Blue flash loans on Base charge exactly $0\text{ bps}$. Single-function `morpho.flashLoan(token, amount, data)` invokes `onMorphoFlashLoan(uint256, bytes)`.
- **JIT Flow:**
  1. Capture Across v3 deposit event or pending order via mempool WebSocket / Alchemy RPC.
  2. Invoke `FlashJITRelayer7702` via operator EOA (EIP-7702 delegated code).
  3. Morpho Blue flash loans required output token ($USDC$ or $WETH$).
  4. Fill user order on Across `SpokePool` / ERC-7683 Settler (`fillRelay(...)`).
  5. Circle Gateway `gatewayMint(...)` supplies newly settled USDC within 500ms at $0.5\text{ bps}$.
  6. Repay Morpho flash loan; pocket difference.

### 2. Arbitrum (Chain ID 42161): The Institutional Clearing Floor
- **Opportunity Spectrum:** Deep liquidity bridge orders (large ticket sizes: $5,000–$50,000) and cross-rollup rebalancing flows.
- **Flash Loan Mechanism:** Balancer v2 Vault `flashLoan(address recipient, address[] tokens, uint256[] amounts, bytes userData)` offers $0\text{ bps}$ flash lending across massive USDC, WETH, and WBTC pools.
- **JIT Flow:**
  1. Relayer identifies large Arbitrum-bound intent.
  2. Borrow required liquidity from Balancer v2 Vault without fee.
  3. Deliver tokens to user on Arbitrum SpokePool.
  4. Submit counter-invoice to Everclear Clearing Layer on Arbitrum Orbit.
  5. Everclear nets origin-chain receivables against destination debt at $0.2\text{ to }2\text{ bps}$.
  6. Balance settled into Balancer Vault within transaction callback.

### 3. Robinhood Network (Chain ID 4663): Gasless Stock Oracle & Tokenized Equities
- **Opportunity Spectrum:** Tokenized stock dislocations ($COIN$, $AAPL$, $GOOGL$, $TSLA$, $NVDA$), oracle transmit backrunning, and Morpho Blue stock lending liquidations.
- **Flash Loan Mechanism:**
  - Morpho Blue holds **$54,924,964 USDG** with zero flash loan fee ($0\text{ bps}$).
  - Uniswap v4 `unlock()` allows zero-capital flash accounting via EIP-1153 transient storage.
- **Gas Model:** Karma-aware gasless execution. Operator address `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` receives `baseFeePerGas = 0x0`, allowing hyper-active sub-second polling and execution with **zero gas costs**.
- **JIT Flow:**
  1. `robinhood-stock-oracle-backrunner.ts` detects oracle `AnswerUpdated` on stock feeds.
  2. Immediately inspects borrow positions (e.g. `COIN` borrower `0x12Bed481...` at HF 1.0128).
  3. If $\text{HF} < 1.0$, trigger `PortableMultiSplitFlashExecutor` (`0xba1bb00447cd75b941b14aecd09e37f9ab461e38`).
  4. Borrow USDG from Morpho Blue ($0\text{ fee}$).
  5. Repay borrower debt on Morpho market, seize stock collateral at liquidation bonus ($12.7\%$).
  6. Swap stock collateral for USDG on Uniswap v4 pool.
  7. Repay Morpho USDG; harvest net USDG yield.

### 4. Sui Mainnet: Programmable Transaction Block (PTB) Move Architecture
- **Opportunity Spectrum:** Sub-second DEX dislocations between DeepBook v3 CLOB, Cetus CLMM, Turbos, and NAVI lending protocol liquidations.
- **Flash Loan Mechanism:** Pure Move "Hot Potato" pattern. In Sui Move, a struct without `drop` ability must be consumed in the same transaction block, creating a cryptographically enforced zero-cost flash loan without smart contract deployment!
- **JIT Flow:**
  1. Build a single PTB with `tx.splitCoins` and borrow from NAVI / Scallop flash loan module.
  2. Fill user swap / liquidation on DeepBook v3 orderbook.
  3. Obtain receipt struct ("Hot Potato").
  4. Return borrowed coins + zero or nominal fee to lending module.
  5. SUI gas budget is $\sim 0.001\text{ SUI}$ ($\sim \$0.003$), executed in under $400\text{ ms}$.

---

## 3. Quad-Chain Solver Engine Architecture Diagram

```mermaid
graph TD
    subgraph Orcehstration["JIT Solver Coordinator (Off-Chain)"]
        Radar[Multi-Chain Intent & Oracle Radar]
        Preflight[Preflight Simulation Shield]
        CostEngine[Unit Economics & Fee Gate]
    end

    subgraph Base["Base (Chain 8453)"]
        MB_Base[Morpho Blue 0 bps]
        EIP7702_Base[EIP-7702 EOA Delegate]
        Across_Base[Across SpokePool]
        Gate_Base[Circle Gateway Minter]
    end

    subgraph Arb["Arbitrum (Chain 42161)"]
        Bal_Arb[Balancer Vault 0 bps]
        EIP7702_Arb[EIP-7702 EOA Delegate]
        Across_Arb[Across SpokePool]
        Ever_Arb[Everclear Netting Layer]
    end

    subgraph RH["Robinhood (Chain 4663)"]
        MB_RH[Morpho USDG 0 bps]
        Executor_RH[PortableMultiSplitFlashExecutor]
        UniV4_RH[Uniswap v4 Stock Pool]
        StockOracles[Chainlink/Pyth Stock Oracles]
    end

    subgraph SuiNet["Sui Mainnet"]
        HotPotato[Move Hot Potato PTB]
        DeepBook[DeepBook v3 CLOB]
        Navi[NAVI Protocol]
    end

    Radar --> Preflight
    Preflight --> CostEngine
    CostEngine -->|Profitable Base Intent| MB_Base
    CostEngine -->|Profitable Arb Intent| Bal_Arb
    CostEngine -->|Stock Oracle Dislocation| MB_RH
    CostEngine -->|Sui Sub-second Arb| HotPotato

    MB_Base --> Across_Base --> Gate_Base
    Bal_Arb --> Across_Arb --> Ever_Arb
    MB_RH --> UniV4_RH --> Executor_RH
    HotPotato --> DeepBook --> Navi
```

---

## 4. Synthesis of Zero-Capital Profit Multipliers

By integrating JIT liquidity vaults into our relayer and arbitrage daemons:
1. **Capital Requirement Eliminated:** Solvers no longer require $100,000+ in pre-funded idle inventory across 4 chains.
2. **Execution Risk Eliminated:** Preflight simulation (`eth_call` / `dryRunTransactionBlock`) ensures that if a flash loan repayment or bridge fill reverts, the transaction is discarded off-chain with **$0.00 gas loss**.
3. **Yield Extraction Unlocked:** Enables high-frequency fill captures across Across, CoW, and Robinhood stock markets simultaneously.
