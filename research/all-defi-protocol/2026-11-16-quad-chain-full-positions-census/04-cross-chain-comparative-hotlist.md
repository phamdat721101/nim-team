# 04 — Quad-Chain Comparative Hotlist: Top Targets by Expected Profitability

## 1. Unified Master Hotlist Across All 4 Chains

By combining data from **Base (8453)**, **Arbitrum (42161)**, **Robinhood (4663)**, and **Sui Mainnet**, we construct the definitive cross-chain liquidation hotlist, ranked by **Proximity to Strike (Buffer) and Risk-Adjusted Net Bounty**:

| Global Rank | Chain | Market Pair | Borrower Address | Outstanding Debt | Exact HF | Buffer to Liq | Drop Needed | Net Bounty ($ USD) | Primary Execution Advantage |
|---|---|---|---|---|---|---|---|---|---|
| **#1** | **Robinhood** | `spUSDG / USDG` | `0x39F434F2...` | **$5,217,308.95** | **1.00254** | **25.4 bps** | **-0.25%** | **+$234,778** | **Nitro FIFO (No MEV)** |
| **#2** | **Arbitrum** | `sUSDS / USDT0` | `0xc17A3F83...` | **$34,418.55** | **1.00262** | **26.2 bps** | **-0.26%** | **+$1,548** | **Low-Gas Flashloan** |
| **#3** | **Arbitrum** | `syrupUSDG / USDG` | `0x5163D210...` | **$24,649.15** | **1.00477** | **47.7 bps** | **-0.47%** | **+$1,109** | **Deep Liquidity Pool** |
| **#4** | **Robinhood** | `USDe / USDG` | `0x8986F939...` | **$26,511,102.99** | **1.00664** | **66.4 bps** | **-0.66%** | **+$1,193,000** | **Nitro FIFO (No MEV)** |
| **#5** | **Arbitrum** | `WBTC / USDC` | `0x2C5AD228...` | **$20,736.37** | **1.01378** | **137.8 bps** | **-1.36%** | **+$933** | **Volatile BTC Trigger** |
| **#6** | **Base** | `wstETH / WETH` | `0xc8DF8271...` | **$368,141.30** | **1.01355** | **135.5 bps** | **-1.33%** | **+$16,566** | **EIP-7702 Local Key** |
| **#7** | **Base** | `weETH / WETH` | `0x13B3080A...` | **$442,006.58** | **1.01405** | **140.5 bps** | **-1.38%** | **+$19,890** | **EIP-7702 Local Key** |
| **#8** | **Robinhood** | `ORBIT / SPCX` | `0xAE85EE07...` | **$2,424.74** | **1.06705** | **670.5 bps** | **-6.28%** | **+$307** | **12.7% LIF (Highest Margin)** |
| **#9** | **Sui** | `SUI / USDC` | `0x05118e69...` | **$9,327.40** | **1.04040** | **404.0 bps** | **-3.88%** | **+$466** | **Move PTB (Atomic)** |
| **#10**| **Sui** | `afSUI / SUI` | `0xfc08ef20...` | **$48,465.10** | **1.04270** | **427.0 bps** | **-4.10%** | **+$2,423** | **Move PTB (Atomic)** |

---

## 2. Key Takeaways & Strategic Shift

1. **Arbitrum One Holds the Closest Volatile Crypto Target in the Entire Universe**:
   - `WBTC / USDC` (`0x2C5AD228...`) on Arbitrum requires **only a -1.36% drop in Bitcoin price** ($64,333).
   - In comparison, Base cbBTC requires -5.20% ($62,010), and Base cbXRP requires -9.06% ($0.8712).
   - Focusing exclusively on Base blinded the operator to the fact that Arbitrum's WBTC loan is **3.8× closer to strike** than Base's cbBTC book!

2. **Robinhood Chain Holds the Highest Absolute Profit Margins**:
   - The absence of Flashbots / SVR private auctions means that **zero builder tips** are paid.
   - Retail positions like `ORBIT / SPCX` pay **12.7% liquidation incentive** vs 4.5% on Base blue chips.
   - For a small-balance operator ($1 to $10 in gas), Robinhood Chain delivers the highest net take-home cash per successful trade.

3. **Sui Mainnet Offers the Most Capital-Efficient Execution**:
   - Zero smart contract deployment or approval transactions required.
   - Programmable Transaction Blocks (PTBs) bundle flashloan borrow, debt liquidation, collateral swap, and repayment into a single atomic payload executed via RPC.
   - Whale `0x05118e...` at HF 1.0404 provides a high-conviction trigger on SUI spot dips.
