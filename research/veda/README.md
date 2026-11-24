# Topic — Veda (Embedded Yield Earning)

> *Veda — The Native Yield Layer & Embedded Yield Infrastructure of Web3.* Veda (veda.tech) provides modular, non-custodial vault infrastructure (the **BoringVault** standard) enabling wallets, fintechs, and protocols to offer institutional-grade, embedded yield products without engineering custom smart contracts or active liquidity rebalancers. Powering Ether.fi Liquid ($750M+), Lombard, Kraken xStocks/DeFi Earn, MetaMask Money Account, and Privy's Earn API, Veda has secured over **$32 Billion** in cumulative deposits with platform TVL scaling past **$1.94B–$3.9B**.

This topic tracks **daily research on Veda, BoringVault architecture, embedded yield integrations, and the broader institutional Yield-as-a-Service (YaaS) ecosystem**, translating discoveries into cross-product build brainstorms for our 12 products.

| | |
|---|---|
| **Veda Homepage** | https://veda.tech |
| **Veda Documentation** | https://docs.veda.tech |
| **GitHub** | https://github.com/Veda-Labs/boring-vault |
| **DefiLlama** | https://defillama.com/protocol/veda |
| **Flagship Products** | Ether.fi Liquid, Kraken xStocks, MetaMask Money Account, Privy Earn API, Lombard LBTC Vault |
| **Key Architecture** | **BoringVault**, **Teller** (share locks), **Accountant** (rate bounds), **Manager** (Merkle-gated), **DecoderAndSanitizer**, **BoringQueue** |
| **Cumulative Deposits** | >$32 Billion |
| **Active TVL** | ~$1.94B (all-time peak ~$3.9B) |
| **Funding** | $18M Series A (June 2025) |
| **Legal / Compliance** | General Counsel: TuongVy Le (ex-SEC Senior Counsel, ex-Anchorage Digital GC) |
| **Owner** | Pham (solo / lead) |
| **Sister topics** | [`../pendle/`](../pendle/) (yield tokenization), [`../arbitrum/`](../arbitrum/) (DeFi lending & vaults), [`../clearpool-cicada/`](../clearpool-cicada/) (institutional credit), [`../openx/`](../openx/) (APSD-L statement tracking) |

---

## Why Now

1. **The "Vaultization" of DeFi & Embedded Yield Era**: Crypto UX has evolved from manual multi-step farming on DEXs to native, embedded yield. Wallets (MetaMask), fintech exchanges (Kraken), and auth providers (Privy) are embedding yield directly into consumer interfaces using Veda as the behind-the-scenes execution engine.
2. **BoringVault as an Industry Security Standard**: By separating funds custody (~100 LOC BoringVault) from strategy execution (`Manager` constrained strictly by on-chain Merkle trees), Veda eliminates rogue execution risk and has secured over $32B in deposit volume without security exploits.
3. **Institutional & Regulatory Preparedness**: With $18M in Series A backing and former SEC Senior Counsel TuongVy Le at the legal helm, Veda represents the institutional vanguard of compliant DeFi yield distribution (KYC/KYB hooks, whitelisted transfers).
4. **Direct Interlock with Our Agent Stack**: Autonomous AI agents managing operating budgets (`n-payment`), auditing yield statements (`OpenX`), or executing web3 actions (`HyperMove`) require automated, single-click yield sweeps and rate proofs. Veda's Teller, Accountant, and Merkle-verified Manager provide the exact primitives needed for programmatic agent treasury management.

---

## Sessions

| Date | Session | Folder | Notes |
|---|---|---|---|
| 2026-09-25 | **Veda as the Yield Layer & Whop Case Study — Creator Float Disruption, USDT0 on Plasma Network, BoringVault Architecture, and Aave v3 Lending Integration.** | [`2026-09-25-embedded-yield-layer-whop-case-study/`](./2026-09-25-embedded-yield-layer-whop-case-study/) | Deep architectural teardown of how Veda functions as the modular Yield Layer in Web3; complete dissection of Whop Treasury (21M+ users), creator float economics (Stripe/PayPal 5% float vs. creator payout), USDT0 on Plasma Network, Aave v3 allocation, and implications for autonomous agent floats in `n-payment` and `OpenX`. F2 = 5/5, Grade A. |
| 2026-09-25 | **Inaugural Veda daily research — Embedded Yield Revolution + BoringVault Architecture + $32B+ Cumulative Deposits + Rules #01-#02.** | [`2026-09-25-daily/`](./2026-09-25-daily/) | Topic initialization; deep-dive into BoringVault, Teller share-locks, Accountant rate bounds, and Merkle-verified Manager; analysis of MetaMask Money Account, Kraken xStocks, and Privy Earn API; 12-product cross-product matrix; prompt v1.00 -> v1.01 adds Rule #01 & Rule #02. F2 = 5/5, Grade A. |

---

## Working Hypotheses (Evolving)

- **Hypothesis 1 (Embedded Yield Dominance)**: Retail and enterprise users will not navigate fragmented DeFi protocols directly; >80% of on-chain yield will be consumed via embedded B2B2C interfaces (wallets, fintechs, neo-banks) powered by infrastructure layers like Veda.
- **Hypothesis 2 (Merkle-Gated Strategy Invariant)**: Off-chain AI and solver execution can only be safely entrusted with user funds when every single external transaction is cryptographically bounded by on-chain Merkle roots and parameter sanitizers.
- **Hypothesis 3 (Autonomous Agent Float Optimization)**: Autonomous software agents operating on x402 payment rails will not hold dead cash; idle operational balances will be programmatically swept into Veda BoringVaults via Teller contracts to earn 4%–12% APY between payment cycles.

---

## Open Research Questions

1. How does the `BoringQueue` solver fulfillment mechanism handle high-slippage market dislocations compared to traditional synchronous AMM redemptions?
2. What are the gas and latency overheads of verifying deep Merkle proofs in the `Manager` contract on L2s (Arbitrum, Base, Sonic) vs. Ethereum mainnet?
3. How can `OpenX` and `APSD-L v2.1` ingest the Veda `Accountant` exchange rate oracle stream to generate mathematically provable yield statements for institutional LPs?

---

## Cross-References

- **Pendle Topic** — [`../pendle/`](../pendle/)
- **Arbitrum Topic** — [`../arbitrum/`](../arbitrum/)
- **Clearpool / Cicada Topic** — [`../clearpool-cicada/`](../clearpool-cicada/)
- **Product State Snapshot** — [`../../_brain/product-state.md`](../../_brain/product-state.md)
- **OpenX Statement Tracking** — [`../openx/`](../openx/)
