# Session — Kinetic on Somnia × LiFi: June 3 Upgrade Plan (Gstack-grounded)

**Date:** 2026-06-03 (Wednesday)
**Topic:** [Kinetic](../README.md)
**Owner:** Pham
**Methodology:** AutoResearch refresh (Somnia + LiFi June 2026) + brain-skill confirmation + Gstack 15-frame lens (per [`../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/)) + source-code re-audit at `/Users/phamdat/initia/signal/`

## Why this session exists

The June 1 session (`../2026-06-01-somnia-lifi-integration/`) modeled three tracks for the Kinetic × Somnia × LiFi integration based on whether Somnia was on LiFi. **As of May 25 2026 the answer is yes — Somnia is officially a LiFi-supported chain.** The June 1 session's "Track A: ship now" is the live path. This session updates the plan to reflect:

1. **The LiFi partnership is live and 9 days old.** First-mover window for press + ecosystem attention is now.
2. **Somnia mainnet is more mature than the May 30 plan assumed.** 2B+ transactions processed since September 2025 — mainnet (chain 5031) deployment is no longer a stretch goal; it's the baseline.
3. **The Gstack 15-frame lens** (from the June 3 cross-product session) reshapes the bet. We now have an explicit checklist for what makes this an asymmetric bet versus a feature ship.
4. **The agentic-DeFi category on Somnia is empty.** Per the live ecosystem page, no agentic-DeFi product is in the LIVE list. DreamDEX (zero-fee CLOB) is "soon"; Vistara (AI-native app factory) is "soon". **The category is open and Kinetic is positioned to claim leadership.**

## Source

- **Web research (June 3):**
  - https://li.fi/knowledge-hub/bringing-cross-chain-liquidity-to-somnia-powered-by-li.fi (the May 25 partnership announcement, fetched verbatim)
  - https://somnia.network/ecosystem (live partner list, fetched verbatim)
  - https://somnia.games/ (refreshed product page; "Somnia integrates with LI.FI" headline)
  - https://www.binance.com/en/square/post/327235100331121 (Somnia × LiFi press)
  - https://crypto-economy.com/somnia-taps-li-fi-to-supercharge-crosschain-liquidity-for-its-agentic-l1/
  - https://bsc.news/news/somnia-network-lifi-cross-chain-integration
- **Prior bd-team sessions (rebaselined here, not duplicated):**
  - [`../2026-06-01-somnia-lifi-integration/`](../2026-06-01-somnia-lifi-integration/) — initial integration architecture (still valid; updated for live partnership context)
  - [`../2026-05-30-somnia-gap-and-build-plan/`](../2026-05-30-somnia-gap-and-build-plan/) — 8-gap analysis (still valid)
  - [`../2026-06-02-sosovalue-buildathon-competitor-intel/`](../2026-06-02-sosovalue-buildathon-competitor-intel/) — 6-upgrade sprint plan (parallel; doesn't conflict)
  - [`../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/) — the 15 Gstack frames applied here
- **Source code re-audit:** `/Users/phamdat/initia/signal/contracts/src/Somnia*.sol`, `backend/app/somnia_payment.py`, `frontend/src/pages/`, `frontend/src/components/`

## Files in this session

| # | File | What it covers | Read time |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive summary + the asymmetric-bet shape + the 30-day commit | 5 min |
| 1 | [`01-somnia-state-june-2026.md`](./01-somnia-state-june-2026.md) | Latest Somnia market intel — LiFi partnership, ecosystem map, agentic-DeFi gap, mainnet stats | 9 min |
| 2 | [`02-kinetic-current-state.md`](./02-kinetic-current-state.md) | What's shipping today at `/Users/phamdat/initia/signal/` — 4 contracts + somnia_payment.py + frontend gaps | 7 min |
| 3 | [`03-gstack-asymmetric-bet.md`](./03-gstack-asymmetric-bet.md) | Apply the 15 universal frames — convergence, only-X, leader-in-space, forcing function, tail | 11 min |
| 4 | [`04-upgrade-architecture.md`](./04-upgrade-architecture.md) | Technical changes: `CrossChainCardExecutor.sol`, `/somnia` page, LiFi Widget, `/somnia-api/lifi-quote` route, mainnet deployment | 10 min |
| 5 | [`05-30-60-90-execution.md`](./05-30-60-90-execution.md) | 30/60/90-day sprint plan with milestone tranches + concrete daily moves | 9 min |
| 6 | [`06-kpis-and-pre-mortem.md`](./06-kpis-and-pre-mortem.md) | KPIs, dashboard spec, Gstack pre-mortem (Tigers / Paper Tigers / Elephants) | 7 min |

**Recommended reading order:**
- **Got 5 minutes:** `00-tldr.md` only.
- **Got 30 minutes:** `00 → 01 → 03 → 05`.
- **Executing:** `02 → 04 → 05`. Use `06` as the daily check-in.

## Headline takeaways

1. **The Somnia × LiFi partnership is the unlock.** Live since May 25 2026. Kinetic can integrate immediately with no partnership overhead. Every piece of LiFi's product stack (API, SDK, Widget, Deposit, Jumper) is available on Somnia today.
2. **Kinetic's Somnia foundation is shipped.** 4 contracts + somnia_payment.py x402 rail + 5,816-prediction track record. The work to win is **mainnet deployment + LiFi wiring + frontend `/somnia` page**, not net-new architecture.
3. **The agentic-DeFi category is empty on Somnia.** Per the official ecosystem page, the LIVE partners are 14 projects, none of which are agentic-DeFi. DreamDEX and Vistara are "soon" but still positional. **Kinetic claims leadership now.**
4. **The asymmetric-bet shape (Gstack-clean):** Convergence × Only-X × Leader × Forcing × Tail. All 5 frames score ≥2 on this project. Anti-establishment + composability + rebalancing-alignment are already strong. The gaps are public dashboard + tail commitment — both fixable in 14 days.
5. **The 30-day commit:** mainnet deploy + LiFi Widget on `/somnia` + `CrossChainCardExecutor.sol` + `/somnia-api/lifi-quote` route + Substack post. Day 30 hits with the first cross-chain swipe-to-trade demo on Somnia mainnet.
6. **The 60/90-day arc:** Day 60 — 3 paid B2B verdicts shipping daily through `SomniaAgentMarket` + Dreamathon Cohort 2 application or partnership conversation with @SomniaEco team. Day 90 — public dashboard at `kinetic.somnia.run` with 1,000+ verdict transactions on mainnet + 2 named DeFi partners using the verdict marketplace.

## Open follow-ups

- Confirm **chainId 5031** (Somnia mainnet) appears in LiFi's `/v1/chains` API (the API returned 403 for direct fetch — verify via `curl https://li.quest/v1/chains | grep 5031`).
- DM @SomniaEco / @SomniaDevs on X with the LiFi-integration Substack draft as the warm intro.
- Confirm Dreamathon Cohort 2 application window status (current page says "applications close Aug 31, 2026" — confirm whether reviewing rolling or batched).
- Decide whether to ship the LiFi Widget on `/somnia` only, or also on `/swap` standalone for SEO / ecosystem partner reuse.

## Cross-references

- **Prior Kinetic Somnia sessions** — reused, not duplicated. See [`../2026-06-01-somnia-lifi-integration/`](../2026-06-01-somnia-lifi-integration/) for the integration architecture, and [`../2026-05-30-somnia-gap-and-build-plan/`](../2026-05-30-somnia-gap-and-build-plan/) for the gap analysis.
- **Gstack universal playbook** — [`../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/) — frame numbering used throughout.
- **External:**
  - LiFi × Somnia announcement: https://li.fi/knowledge-hub/bringing-cross-chain-liquidity-to-somnia-powered-by-li.fi
  - LiFi For Agents: https://docs.li.fi/agents/overview
  - Somnia ecosystem: https://somnia.network/ecosystem
  - Somnia docs: https://docs.somnia.network/
  - Somnia mainnet RPC: https://api.infra.mainnet.somnia.network
  - Source: `/Users/phamdat/initia/signal/`
  - Live: `https://ai.overguild.com`

## How this session was produced

```
Read prior Kinetic Somnia + LiFi sessions (May 30 + June 1)         → baseline locked
Web-fetch li.fi May 25 announcement (full article)                   → fresh signal #1
Web-fetch somnia.network/ecosystem (live partner list)               → fresh signal #2
Web-search Somnia mainnet stats + agentic project state              → fresh signal #3
Re-read /Users/phamdat/initia/signal/ source files                   → engineering anchor
Cross-reference Gstack 15-frame playbook (June 3 cross-product)      → analysis lens
Synthesize: 00 TL;DR → 01 Somnia state → 02 Kinetic state →
            03 asymmetric bet → 04 architecture → 05 sprint → 06 KPIs
```
