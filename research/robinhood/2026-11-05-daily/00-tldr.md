# Robinhood Chain Daily Research TL;DR — 2026-11-05

> **Session:** [`2026-11-05-daily`](./README.md)  
> **Topic:** [Robinhood Chain](../README.md)  
> **Methodology:** On-chain contract bytecode inspection, Morpho Blue flash liquidity auditing, TVL disentanglement, and product integration mapping.

---

## 1. Grounded Empirical Facts (Grounded Baseline)

1. **Network Identity & Architecture:**
   - Chain ID: `4663` (Arbitrum Orbit Rollup on Ethereum L1).
   - Sequencer: Centralized FIFO sequencer with 100ms block preconfirmations.
   - Public Mempool: None (transactions processed strictly in arrival order).
2. **Morpho Blue 0-Fee Credit Facility (`0x9D53...`):**
   - Active flashloan capacity: **$56,242,180.40 USDG** and **28.45 WETH**.
   - Statutory flashloan fee: **0.00% (0 bps)**.
3. **Uniswap v4 Singleton Quoting:**
   - Single contract `PoolManager` (`0x8366...`, 24,009 bytes) and `V4StateQuoter` (`0x0cae...`) operational.
   - Sizing module utilizes EIP-1153 transient storage (`TSTORE`/`TLOAD`) and flash accounting (`unlock`).
4. **TVL Disentanglement Audit (Rule #03):**
   - Headline TVL: ~$1.152 Billion.
   - Tokenized Equities (TSLA, AAPL, NVDA, GOOGL): ~$820 Million collateral value.
   - Active Borrow against Equities: **$0.00**. Over 99% of productive borrowing is in USDG/USDe carry markets.

---

## 2. Strategic Insights

- **The USDG Consortium Advantage:** The Global Dollar Network (Paxos, Robinhood, Kraken, Galaxy) provides a yield-bearing alternative to USDC/USDT where 100% of the underlying reserve yield is returned to institutional custodians.
- **Zero-Fee Multi-Hop Arbitrage:** Borrowing USDG at 0 bps from Morpho Blue, swapping through Uniswap v4's single-contract liquidity, and repaying in the same block creates an ideal zero-capital arbitrage corridor.
