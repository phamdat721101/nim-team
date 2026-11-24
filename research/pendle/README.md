# Topic — Pendle

> *Tokenize yield, hedge funding rates, and unlock deterministic returns for autonomous agent treasuries.*

This topic tracks **Pendle Finance** (`pendle.finance`), the leading on-chain yield-tokenization and interest rate swap (IRS) protocol in decentralized finance. Through its core protocol (EIP-5115 Standardized Yield tokens, Principal Tokens `PT`, and Yield Tokens `YT`) and its next-generation platform **Boros** (margin-based funding-rate trading on an on-chain central limit order book), Pendle provides the foundational interest rate and yield-hedging primitive for Web3 finance and autonomous agent treasuries.

| | |
|---|---|
| **Ecosystem & Core** | Pendle V2 AMM (Ethereum, Arbitrum, Base, Mantle, BNB Chain, Robinhood Chain, X Layer) + Boros IRS |
| **Key Primitives** | SY (Standardized Yield), PT (Principal Token / zero-coupon bond), YT (Yield Token), YU (Yield Unit on Boros) |
| **Target Integration** | OpenX Statement Tracking & 1-Click Allocation, HyperMove WebMCP yield tools, n-payment PT treasury buffer |
| **Owner** | Biz/BD Team |
| **Sister Topics** | [`openx/`](../openx/) (DeFi statement tracking & agent allocation), [`n-payment/`](../n-payment/) (agentic payment rails), [`tech-pulse/`](../tech-pulse/) (DeFi & money market frontiers) |

---

## The Yield-Tokenization Playbook

Pendle separates any yield-bearing asset into two distinct components:
1. **Principal Token (PT)**: Entitles the holder to redeem the underlying principal 1:1 upon maturity. PTs trade at a discount, acting as on-chain zero-coupon fixed-income instruments with locked, guaranteed APY.
2. **Yield Token (YT)**: Entitles the holder to all floating yield accrued by the underlying asset until maturity.
3. **Boros (On-Chain IRS)**: Margin-based trading platform that tokenizes perpetual contract funding rates (from Binance, Hyperliquid, etc.) into Yield Units (YU), enabling capital-efficient hedging and speculation without locked capital.

---

## Sessions

| Date | Session | Folder | Notes |
|---|---|---|---|
| 2026-09-18 | **The Exact TradFi Instruments Translated by Pendle & Morpho — US Treasury STRIPS, Plain Vanilla IRS, CME Eurodollar futures, ITG POSIT crossing networks, and bankruptcy-remote SPVs.** | [`2026-09-18-tradfi-translation-mechanics-pendle-and-morpho/`](./2026-09-18-tradfi-translation-mechanics-pendle-and-morpho/) | Exhaustive architectural mapping of the exact multi-hundred-billion-dollar Wall Street and commercial banking instruments translated by Pendle and Morpho, covering bond stripping, crossing networks, SPVs, and IRS swaps. |
| 2026-09-18 | **Pendle, Morpho, and the Hidden Mechanics of DeFi Arbitrage — Unpredictable yield gap, Aave spread deadweight, TradFi STRIPS translation, points financialization, and modular unbundling.** | [`2026-09-18-pendle-morpho-rate-arbitrage-and-defi-hidden-mechanics/`](./2026-09-18-pendle-morpho-rate-arbitrage-and-defi-hidden-mechanics/) | Comprehensive architectural teardown of how Pendle and Morpho realized the structural flaws of Aave/Compound pooled money markets, arbitraged rate spreads via P2P matching and bond stripping, and deconstructed whether founders were 'too smart' vs. the 6 hidden mechanics of DeFi. |
| 2026-09-16 | **Genesis of Pendle's Two-Token Model — TradFi STRIPS translation, unpredictable lending yield dilemma, time-decay AMM evolution, and agentic treasury laddering.** | [`2026-09-16-two-token-model-genesis/`](./2026-09-16-two-token-model-genesis/) | Deep-dive synthesis into how TN Lee and Vu Nguyen adapted 1980s Wall Street bond stripping to solve Compound/Aave floating-rate volatility with PT + YT, YieldSpace Logit AMMs, and flash-swaps. |
| 2026-09-15 | **Pendle Daily Research (Tue kickoff) — Robinhood Chain deployment + Boros funding swap engine + Institutional whitelist PT/YT markets + $1.25B TVL.** | [`2026-09-15-daily/`](./2026-09-15-daily/) | Kickoff research session. Establishes daily research prompt v1.01 with Rule #01 (Deterministic Fixed-Yield Allocation Invariant) and Rule #02 (Boros Funding Rate Hedging Discipline). Maps integrations across all 12 workspace products. |

---

## Working Hypotheses (Evolving)

- **Hypothesis 1 (Fixed-Yield Treasury for Autonomous Agents):** Autonomous agents managing operational reserves cannot afford volatile or negative carry. Allocating idle USDC/USDT/RLUSD into short-duration PTs provides deterministic risk-free cash flows with guaranteed redemption at maturity.
- **Hypothesis 2 (Boros Funding Rate Arbitrage & Hedging):** As agentic liquidity provision grows on perpetual DEXes (e.g. Hyperliquid), agents will use Pendle Boros to hedge variable funding fee spikes, transforming volatile carry into locked fixed-cost streams.
- **Hypothesis 3 (Robinhood & TradFi Onboarding Bridge):** Pendle's expansion to Robinhood Chain (tokenized stock dividends: `NVDA`, `PFE`) and compliant whitelist-gated institutional markets positions it as the premier bridge between institutional capital and on-chain fixed income.

---

## Open Research Questions

1. What are the slippage and liquidity depth parameters for autonomous agents swapping into PT pools via 1inch / Paraswap / Pendle Router across Arbitrum and Base?
2. How can OpenX Statement Tracking (APSD-L v2.1) incorporate Pendle PT fixed-yield curves and maturity countdowns alongside Aave and Morpho continuous-curve lending positions?
3. What is the validator and contract architecture for Boros on-chain margin liquidation engine?

---

## Cross-References

- **OpenX DeFi Lending PRD**: [`research/openx/2026-09-11-defi-lending-statement-tracking-and-agent-research-prd/`](../openx/2026-09-11-defi-lending-statement-tracking-and-agent-research-prd/)
- **Product State Snapshot**: [`_brain/product-state.md`](../../_brain/product-state.md)
- **Official Documentation**: https://docs.pendle.finance and https://boros.pendle.finance
