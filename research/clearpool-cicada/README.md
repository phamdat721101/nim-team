# Topic — Clearpool / Cicada Partners

> *Clearpool & Cicada Partners — Decentralized Institutional Credit & Curated Risk Underwriting.* Clearpool ($965M+ loans originated, CPOOL → CLEAR token migration) provides decentralized lending infrastructure, dynamic borrower pools, and curated single-asset vaults. Cicada Partners ($860M+ credit underwritten) serves as non-bank credit underwriter and General Partner, managing borrower diligence, spreads, and loan monitoring. Together with Ripple, they anchor the first institutional uncollateralized RLUSD Credit Fund on the XRP Ledger.

This topic tracks **daily research on Clearpool, Cicada Partners, and their institutional credit ecosystem across Ethereum, Mantle, Flare, and the XRP Ledger**, translating findings into cross-product build brainstorms for our 12 products.

| | |
|---|---|
| **Clearpool Homepage** | https://clearpool.finance |
| **Cicada Partners Homepage** | https://cicadapartners.com |
| **Clearpool Docs** | https://docs.clearpool.finance |
| **Governance** | https://gov.clearpool.finance (Snapshot: CPOOL → CLEAR Migration — **passed 97.16%, Oct 2, 2026; swap live since Oct 5**) |
| **DefiLlama** | https://defillama.com/protocol/clearpool **and** https://defillama.com/protocol/clearpool-lending (two slugs, unreconciled histories — see Rule #04) |
| **Primary Token** | CLEAR (migrated 1:1 from CPOOL, live since 2026-10-05; total supply 1.125B–1.429B, sources disagree) — **disambiguate from the unrelated, defunct Everclear CLEAR token (Rule #03)** |
| **Key Standards** | XRPL XLS-65 (Single Asset Vaults), XLS-66 / `LendingProtocolV1_1`, ERC-4626 |
| **Owner** | Pham (solo / lead) |
| **Sister topics** | [`../xrpl/`](../xrpl/) (RLUSD & protocol substrate), [`../pendle/`](../pendle/) (yield tokenization), [`../openx/`](../openx/) (APSD-L v2.1 statement tracking) |

---

## Why Now

1. **Strategic Pivot to XRP Ledger**: In September 2026, Clearpool initiated a historic pivot proposing to make XRPL a primary home for its institutional credit architecture, partnering with **Ripple** and **Cicada Partners** for an institutional credit fund denominated in **RLUSD**.
2. **CPOOL → CLEAR Token Migration**: Governance proposal opened September 11, 2026, with Snapshot voting taking place **September 25 – October 2, 2026**, migrating the native token 1:1 from CPOOL to CLEAR to support protocol expansion.
3. **Closing the Uncollateralized DeFi Gap**: With over **$965M in loans originated** across Web3, Clearpool and Cicada are bringing regulated working-capital credit off-chain and onto public ledgers, pioneering cash-basis accounting and closed-ended vaults.
4. **Direct Interlock with Our Agent Stack**: Clearpool's borrower pools and Cicada's credit facilities require verifiable statement indexing, autonomous monitoring, and programmatic repayment rails—capabilities directly supplied by **OpenX**, **HyperMove**, and **n-payment**.

---

## Sessions

| Date | Session | Folder | Notes |
|---|---|---|---|
| 2026-10-27 | **Daily research catch-up (33-day off-cadence ad-hoc gap) — migration completed (97.16% Snapshot, swap live Oct 5, Hex Trust custody named) + CLEAR/Everclear ticker-collision discovery + DefiLlama TVL-slug ambiguity + Arf competing RLUSD-on-XRPL entrant. Rules #03-#04 added.** | [`2026-10-27-daily/`](./2026-10-27-daily/) | The Sep 24 "pending vote" is now a live swap; XLS-65/66 validator support confirmed at only ~40%/~37% (well below the "active testing" framing); new Rule #03 (CLEAR-ticker disambiguation vs defunct Everclear) + Rule #04 (DefiLlama-slug TVL-scope gate). Prompt v1.01 → v1.02. F2 = 4/5, Grade A-. |
| 2026-09-24 | **Inaugural Clearpool/Cicada daily research — CPOOL → CLEAR Token Migration (Snapshot Sep 25) + Ripple RLUSD Credit Fund + $965M+ Loans Originated + Rules #01-#02.** | [`2026-09-24-daily/`](./2026-09-24-daily/) | Historic migration from CPOOL to CLEAR (1:1); Snapshot vote opens Sep 25; Ripple + Clearpool + Cicada RLUSD credit fund built on XLS-65/66 testing on Devnet; total loans cross $965M; TVL $21.08M; prompt v1.0 → v1.01 adds Rule #01 & Rule #02. F2 = 5/5, Grade A. |

---

## Working Hypotheses (Evolving)

- **Hypothesis 1 (Institutional Credit Anchoring on RLUSD)**: Traditional institutions will not borrow volatile crypto assets for working capital; uncollateralized lending on XRPL will be overwhelmingly denominated in RLUSD and backed by Cicada's cash-basis underwriting.
- **Hypothesis 2 (Token Value Accrual via CLEAR)**: Migrating from CPOOL to CLEAR allows Clearpool to align tokenomics with institutional vault volume on XRPL rather than purely EVM retail liquidity.
- **Hypothesis 3 (Verification Before Accrual)**: Autonomous credit monitoring agents must enforce cash-basis accounting: uncollected interest cannot be recognized as yield until repaid on-chain.

---

- **Hypothesis 4 (Ticker Collision Risk)**: Shared-ticker collisions (CLEAR/Everclear) are a real, dated failure mode for any automated price/news feed in this space — disambiguation by chain+contract, not ticker string, must be a standing SDK requirement, not a one-off fix.

## Open Research Questions

1. When `LendingProtocolV1_1` activates on XRPL mainnet, what will the exact fee split be between Cicada Partners (GP underwriter), Clearpool (infrastructure), and RLUSD LPs?
2. How will Clearpool coordinate liquidity between its EVM Layer 2 (Ozean) and its native XRPL vaults?
3. What oracles will Cicada Partners utilize on XRPL to verify borrower off-chain solvency and credit covenants?

---

## Cross-References

- **XRPL Topic** — [`../xrpl/`](../xrpl/)
- **Product State Snapshot** — [`../../_brain/product-state.md`](../../_brain/product-state.md)
- **OpenX Statement Tracking** — [`../openx/`](../openx/)
