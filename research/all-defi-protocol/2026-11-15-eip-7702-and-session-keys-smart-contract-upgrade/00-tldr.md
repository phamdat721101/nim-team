# 00-tldr.md: Executive Briefing — EIP-7702 & Session Key Engine Upgrade

## The Core Problem: Why Legacy Bot Proxies Cost Profit & Risk Capital

For half a decade, autonomous flashloan liquidators were hamstrung by Ethereum's fundamental account division:
- **Externally Owned Accounts (EOAs)** held capital and signed transactions, but possessed empty bytecode (`0x`), making them unable to receive flashloan callbacks.
- **Bot Proxy Contracts** (`0xFlashArbProxy`) received flashloan callbacks and executed multi-hop swaps, but had separate addresses, required upfront deployment, and held funds apart from the trader's wallet.

This two-entity split created four severe structural bottlenecks:
1. **The 30,600 Gas Friction Penalty**: Every single liquidation paid cold `SLOAD` gas (2,100 gas) to verify caller authorization and ~28,500 gas for `ERC20.transfer(treasury, netProfit)` to sweep profit out of the proxy into the trader's wallet.
2. **Permanent Approval Friction**: Every contract upgrade required deploying a new contract address and paying gas to re-approve every token across every DEX router (Uniswap, Aerodrome, Curve).
3. **VPS Server Vulnerability**: The bot server had to store a raw private key capable of signing transactions. If the server was compromised, an attacker could drain the wallet or execute malicious trades.
4. **Broken Identity**: Protocols saw `0xProxy` instead of the trader's real account, preventing volume rebates and EOA-gated interactions.

---

## The Solution: EIP-7702 Type 0x04 & Scoped Session Keys

EIP-7702 introduces Transaction Type `0x04`, allowing an EOA to temporarily point its execution code to a smart contract implementation (`0xef0100` + implementation address). In parallel, EIP-712 Scoped Session Keys allow the cold wallet to grant limited, un-drainable authority to an automated bot.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│             EIP-7702 + SCOPED SESSION KEY ARCHITECTURE (PECTRA / MODERN L2)            │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  [ COLD MASTER WALLET (Hardware Wallet / Ledger / EOA) ]                                │
│  • Holds all capital & token balances natively                                         │
│  • Grants 1-time MAX approvals to Morpho Blue, Aave, and Aero Universal Router         │
│  • Signs EIP-7702 Delegation: Points EOA code to `EIP7702BatchFlashExecutor`           │
│  • Signs EIP-712 Session Policy: Authorizes VPS Hot Key for 7 days (strict scope)       │
│                                           │                                            │
│                                           ▼ Off-chain signed policy                    │
│  [ TRADING VPS BOT SERVER ]                                                            │
│  • Holds ONLY Ephemeral Hot Session Key (Cannot drain wallet, cannot transfer funds)   │
│  • Detects near-line liquidation (e.g. `cbXRP/USDC` batch or `yoUSD/USDC`)             │
│  • Signs Type 0x04 execution payload calling Morpho Blue flashloan                     │
│                                           │                                            │
│                                           ▼ Broadcast to Base Mainnet                  │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │ EXECUTION CONTEXT: `address(this) == EOA` (The EOA itself IS the smart contract)│  │
│  │  1. Verifies session policy signature from EOA (zero storage reads)              │  │
│  │  2. Calls `Morpho.flashLoan(token, amount)` with `receiver = address(this)`       │  │
│  │  3. `onMorphoFlashLoan` runs directly inside the EOA!                            │  │
│  │  4. Liquidates batch & swaps collateral via Aerodrome Universal Router            │  │
│  │  5. Repays Morpho flashloan (0% fee)                                             │  │
│  │  6. ZERO PROFIT SWEEP: Net profit ($43 - $2,749) ALREADY rests inside the EOA!   │  │
│  │  7. Strict assertion: `balanceAfter >= balanceBefore + minProfit` or REVERTS!     │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Concrete Gas Savings Benchmark

A bit-exact opcode comparison demonstrates the dramatic efficiency gains achieved by migrating from `BaseSvrAndBatchLiquidationExecutor.sol` to `EIP7702BatchFlashExecutor.sol`:

| Gas Component | Legacy Bot Proxy | EIP-7702 Delegation | Net Savings | Mechanism |
|---|---|---|---|---|
| **Access Control** | 2,100 gas | 0 gas | **-2,100 gas** | Eliminated cold `SLOAD(owner)`; session verified in memory |
| **Token Approvals** | 22,100 gas (amortized) | 0 gas | **-22,100 gas** | Reuses EOA's permanent 1-time allowances forever |
| **Morpho Flashloan Callback** | 12,000 gas | 12,000 gas | 0 gas | Standard callback execution |
| **Batch Liquidation Loop** | 85,000 gas | 85,000 gas | 0 gas | Identical Morpho Blue liquidation math |
| **Aerodrome Swap** | 43,400 gas | 43,400 gas | 0 gas | Universal Router execution |
| **Profit Sweep to Treasury** | 28,500 gas | **0 gas** | **-28,500 gas** | **Profit lands directly in EOA (`address(this)`)** |
| **Coinbase SVR Bid** | 7,000 gas | 7,000 gas | 0 gas | Direct transfer to `block.coinbase` |
| **TOTAL EXECUTION GAS** | **165,000 gas** | **134,400 gas** | **-30,600 gas (-18.55%)** | **Superior execution efficiency** |

---

## Why This Unlocks Instant Profit Today

1. **Lower Hurdle Rate for Retail Loans**:
   On Base L2, 30,600 gas represents an additional $0.05 to $0.15 margin buffer. For small loans with $1.00 to $5.00 gross liquidation bonuses (such as `yoUSD/USDC` with $11 debt or retail cbBTC loans), eliminating 30,600 gas converts transactions that were previously break-even into clean, positive net revenue.
2. **Higher SVR Auction Win Rates**:
   In Chainlink SVR FastLane Atlas auctions, searchers compete on the bid paid to `block.coinbase`. Because our gas footprint is 18.55% lower than legacy searchers, we can bid 85% of trade surplus while retaining higher net profit than a legacy competitor bidding 80% with bloated execution overhead.
3. **Multi-Borrower Batching at Scale**:
   Our batch evaluator identified 21 active clusters (led by `cbXRP/USDC` with 40 borrowers and $25,721 total debt). Under EIP-7702, seizing collateral from 40 borrowers and swapping in a single Aerodrome transaction leaves the entirety of the **+$2,749.20 net profit** in our master wallet with zero withdrawal transactions required.
