# Build With All Products — Morpho Daily, 2026-10-25

> Impact + Build-with-products states. Every claim about our own code is **grep- or RPC-verified this session** unless marked *(unverified)*. Signals are in [`00-tldr.md`](./00-tldr.md).

## Core filter

Morpho's growth path is "credit engine behind someone else's app" (Coinbase, Robinhood, Ledger, Circle, Turnkey). That is exactly the shape HyperMove wants for agents: **HyperMove makes Morpho agent-callable and paid; OpenX sells agents that use it safely.** Unlike Aave, Morpho has **no official MCP/agent surface** (none found 2026-10-25), so there is an open first-mover slot for us.

## Ground truth from repo grep / RPC (2026-10-25)

| Repo | Morpho footprint | Finding |
|---|---|---|
| `payment/n-payment` | 36 files; `src/research/adapters/morpho.ts` (`MorphoBlueAdapter`, read-only) | 🐛 hardcodes `0xBBBB…` for all chains while `RESEARCH_SUPPORTED_CHAINS` includes `arbitrum-one` and `optimism-mainnet`. `eth_getCode` there is **0 bytes**, so position reads throw and **liquidation-log reads silently return `[]`** |
| `openx/rollover-skill` | 82 files; Morpho as the 0-fee lender | ✅ per-chain addresses correct (Base `0xBBBB`, Arbitrum `0x6c24…8F5e` in `contracts/ArbitrumMultiSplitFlashExecutor.sol`, Robinhood `0x9D53…`) |
| `openx/openx-rollover` | 25 files | ⚠️ `scripts/local-graph-node.ts` mock: wrong address and inflated market for `morpho-blue-arbitrum` (fixture drift) |
| `payment/payment-skill` | 28 files | not audited this session |
| `hypermove-app`, `fhe-ai-context`, `agent-payment`, `test-payment` | 0 | — |
| Any repo | `uniqueKey` (removed API field) | ✅ none, so the schema drift breaks nothing |
| Any repo | Midnight / Vaults V2 support | ❌ none |

## 13-product build matrix

| # | Product | Move | Line / chain | Size | Serves |
|---|---|---|---|---|---|
| 1 | **n-payment** | **Fix the adapter:** replace `MORPHO_BLUE_ADDRESS` with a per-chain map (seeded from `api.morpho.org` `morphoBlues`, Rule #01). Assert `eth_getCode` is non-empty before `getLogs`, and throw rather than return `[]`. Then add a read-only Midnight offer-book reader | Blue (all), Midnight (Base) | S (fix) + M (Midnight) | RAIL |
| 2 | **HyperMove** | **"Morpho for agents" WebMCP bundle**, the first agent surface for Morpho. Free tools: `list_markets(listed:true)`, `get_position`, `flash_caps(chain, token)`. One paid x402 tool: `guarded_borrow_quote` (Blue variable vs Midnight fixed, plus a listed/badDebt/oracle risk screen and an unsigned tx) | Blue + Midnight | M | CORE (pay) |
| 3 | **OpenX** | List a **"Morpho Curator Watch" seller-agent**: per-query attested report on a vault's allocations, unlisted/long-tail exposure, `badDebt`, and timelock changes. This is the AlphaUSDC/Resolv lesson turned into a product | Vaults V1/V2 | M | CORE (hire) |
| 4 | **openx-rollover** | Fix the `morpho-blue-arbitrum` fixture to live values. Add a **"variable → fixed rollover"** simulation preset (Blue cbBTC/USDC at 5.04% variable vs a Midnight fixed offer on Base), read-only | Blue + Midnight, Base/Arbitrum | S | LIGHTHOUSE |
| 5 | **rollover-skill** | Make flashloan sizing read `balanceOf(singleton)` live per token and hard-cap routes at it (today: 181.5 WETH / 746,661 USDC on Arbitrum). Above the cap, auto-select Aave (5 bps) or Balancer *(current sizing logic unverified)* | Blue flashLoan, Arbitrum/Base/Robinhood | S | LIGHTHOUSE |
| 6 | **payment-skill** | Agent-treasury "park idle USDC/USDG in a named curated vault" with policy limits (curator allowlist, max vault share, `listed` markets only). The Robinhood Earn / Turnkey pattern, agent-side | Vaults | S-M | SDK |
| 7 | **agent-payment** | ERC-8004 identity + reputation for the Curator Watch agent (#3) | — | S | SDK |
| 8 | **test-payment** | Demo: `fetchWithPayment` → HyperMove `guarded_borrow_quote` → sign on Base | Blue Base | S | EXAMPLE |
| 9 | **OpenX-S** | Watch only. Morpho has no Stellar deployment. Note Tempo (OUSD) as an adjacent payments chain | — | — | VARIANT |
| 10 | **Kinetic** | Cards: "Will Midnight hit $250M by date X?", "Will the MORPHO fee switch be proposed by Q1?", resolved via API / forum | — | S | LIGHTHOUSE |
| 11 | **openx-deep-research-analyst** | Daily diff of `morphoBlues` (new chains), the `listed` set, and forum proposals (repo missing on this box) | — | S | LIGHTHOUSE |
| 12 | **brain-skill / openx-builder-skill** | Ingest the monthly *Morpho Effect* into `_ingest/`. Publish #3 via openx-builder-skill (repos missing on this box) | — | S | SDK |
| 13 | **nim-skill** | Lesson proposal: "hardcoded canonical protocol address across chains + `getLogs` returning `[]` = silent false negative", as a `nim-lessons` trigger on `src/**/adapters/*.ts` containing a single `*_ADDRESS` const plus a multi-chain enum (needs owner approval) | — | S | harness |

## 5 KILLER cross-product compositions

1. **Morpho-for-Agents (HyperMove × n-payment)**: the first agent-callable Morpho surface. Free reads and a paid `guarded_borrow_quote`, settled via n-payment x402. Aave already ships its own free MCP; Morpho does not. That gap is HyperMove's opening to become the default agent entry point to the #2 lender.
2. **Curator Watch (OpenX × agent-payment)**: buyers hire a TEE-attested agent that audits a vault's curator behavior. Demand is real: two 2026 curator/collateral loss events, >30 curators, >$11B curated.
3. **Variable↔Fixed Rollover Desk (openx-rollover × n-payment Midnight reader)**: shows a borrower the Blue-variable vs Midnight-fixed spread and simulates the refinance, read-only. Execution could later route through HyperMove.
4. **Cap-Aware Flash Router (rollover-skill × n-payment)**: live singleton-balance caps per chain, with automatic fallback Morpho (0 bps) → Balancer → Aave (5 bps). Directly reduces the InsufficientProfit / revert class logged in `.nim/lessons.jsonl`.
5. **Agent Treasury on Curated Vaults (payment-skill × n-payment)**: idle agent balances go to policy-gated curated vaults (listed markets only), the agent-native version of Robinhood Earn.

## Day-1 execution list

1. **(S)** n-payment: open a bug PRD for the per-chain `MORPHO_BLUE_ADDRESS` map + `getCode` guard. Commits to the product repo need your approval per `communications.md`.
2. **(S)** rollover-skill: confirm route sizing reads live `balanceOf(singleton)`. If not, add the cap check.
3. **(S)** openx-rollover: correct the `morpho-blue-arbitrum` mock fixture.
4. **(M)** HyperMove: PRD for the "Morpho for agents" WebMCP bundle behind `FEATURE_HM_PLATFORM`.
5. **(S)** Next session: re-query Midnight deposits on-chain (open question #1) and the HERMES market provenance (open question #3).

## Pipeline note

No dollar uplift is claimed; no named buyer exists yet. The nearest revenue paths are #1 (paid tool) and #2 (hire), both CORE.
