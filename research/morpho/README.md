# Morpho — Research Topic

Tracking Morpho as a lending network: **Morpho Blue** (immutable, permissionless, isolated variable-rate markets), **Morpho Midnight** (fixed-rate, fixed-term offer-book credit, live since 2026-07-21), and **Morpho Vaults** (curator-managed allocation across markets). The strategic angle is twofold. Morpho is the **0-fee flashloan lender** and isolated-market venue our rollover/flashloan tooling depends on (n-payment `MorphoBlueAdapter`, rollover-skill executors). And it is the credit backend that fintechs embed (Coinbase, Robinhood, Ledger, Circle/Arc, Turnkey), which is the same "invisible infrastructure behind someone else's app" position HyperMove targets for agents.

Before this topic existed, Morpho was covered inside other topics. See **Cross-references**.

## Sessions

| Date | Session | Folder | Notes |
|---|---|---|---|
| 2026-11-24 | Retail-business credit to cash | [Session](./2026-11-24-retail-credit-to-cash/README.md) | Live collateral-backed rails, receivables funding status, worked costs and a processor-led pilot. |
| 2026-10-29 | Daily briefing (canonical sweep, prompt v1.02 → v1.03) | [`2026-10-29-daily/`](./2026-10-29-daily/) | Live GraphQL verification of 14-chain singleton registry; prompt upgraded to v1.03 with Rule #06; Base cbBTC/USDC tops borrows at $1.62B (90.35% util); Robinhood stock tokens verified at $0 active borrow against $1.14B chain TVL (stablecoin carry); Arbitrum USDG pool reaches $128.32M borrow; protocol fee switch confirmed 0.00%; Midnight deposits sustained >$200M; 13-product matrix mapped with `n-payment` singleton patch. |
| 2026-10-27 | Daily briefing (off-cadence ad-hoc, prompt v1.01 → v1.02) | [`2026-10-27-daily/`](./2026-10-27-daily/) | Midnight deposits roughly doubled in 4 days (>$100M → >$200M); 973K MORPHO ($2.3M) stolen from an institutional wallet via EIP-7702 delegation abuse — classified as wallet-custody, not a Morpho contract exploit, under new Rule #05; Blue TVL closed to $11.32B (#2 lending protocol). Daily prompt now v1.02. |
| 2026-10-25 | First daily briefing (topic + prompt bootstrap v1.00 → v1.01) | [`2026-10-25-daily/`](./2026-10-25-daily/) | Live `api.morpho.org` + RPC probes: 14 chains, per-chain singleton addresses (found an n-payment adapter bug on Arbitrum/OP), unlisted HERMES markets inflating Base borrow rankings, Robinhood stock-token markets ~$50K vs a "$484M" headline, Arbitrum 0-fee flashloan caps. Daily prompt: [`00-daily-research-prompt.md`](./00-daily-research-prompt.md). |

## Working hypotheses (evolving)

- **Morpho wins as embedded credit infrastructure, not as a destination app.** Coinbase Lend ($500M), Robinhood Earn ($500M), Robinhood Chain ($1B in 3 months), Arc (>$500M), and Ledger loans all present Morpho behind a partner's UI. See [`2026-10-25-daily/00-tldr.md`](./2026-10-25-daily/00-tldr.md).
- **Permissionless markets make naive metrics wrong.** Unlisted markets (e.g. HERMES/USDC on Base, 98% LLTV, ~298,000% APY) sit in the top-5 by borrow, so every ranking must filter `listed: true`.
- **"0xBBBB…" is not Morpho everywhere.** The canonical singleton address holds only on Ethereum and Base. Other chains each have their own address, resolvable via the API's `morphoBlues` query and formalized into prompt v1.03 Rule #06 across 14 verified chains.
- **Risk sits in curators and collateral, not in the core contracts.** 2026's losses (Resolv in March, 15 vaults; AlphaUSDC Delta V2 in June, ~$18M) were collateral/curator failures in isolated markets, not Morpho Blue bugs.
- **The fee switch is still off.** `fee = 0` across all top markets verified live on 2026-10-29, and DefiLlama shows $0 protocol revenue.
- **Losing MORPHO the token is not the same as a Morpho exploit.** A $2.3M theft of governance tokens from an institutional wallet (2026-10-27, EIP-7702 delegation abuse) involved zero Morpho contracts — see Rule #05. Midnight's deposits also roughly doubled in the same 4-day window (>$100M → >$200M).
- **Robinhood stock-token markets carry negligible borrow.** Despite $1.14B chain TVL, TSLAon, AMZNon, and GOOGLon tokenized equity collateral markets have near-zero active borrowing ($0 on 2026-10-29), with TVL overwhelmingly concentrated in USDe and syrupUSDG stablecoin looping.

## Open research questions

1. What is Midnight's real on-chain deposit figure? Morpho says ">$100M" (Oct 23) against ~$30M in September. Find a Midnight query in the API or a contract-level read.
2. Where are Vaults V2 deployed, and do any Vaults V2 allocate to Midnight yet? (`supplyingVaultV2s` exists on `Market` in the API.)
3. Who deployed the HERMES markets, and is the ~$537M+ "borrow" a self-loop? Check the oracle and borrowers.
4. Does Morpho ship an official agent/MCP surface comparable to `mcp.aave.com`? None was found on 2026-10-25, only third-party MCP listings.

## Cross-references

- **Aave**: the pooled-lending counterpart, and the 5 bps vs 0 bps flashloan comparison. See [`../aave/`](../aave/).
- **Base**: the cbBTC/USDC market record and the Morpho/Aave split on Base. See [`../base/README.md`](../base/README.md).
- **Pendle / pendle-yield-strategy**: Morpho P2P → isolated-primitive arc, PT collateral. See [`../pendle/2026-09-18-pendle-morpho-rate-arbitrage-and-defi-hidden-mechanics/`](../pendle/2026-09-18-pendle-morpho-rate-arbitrage-and-defi-hidden-mechanics/).
- **XRPL**: "xMorpho" blueprint for XLS-65/66 lending. See [`../xrpl/2026-08-28-xrpl-lending-morpho-playbook/`](../xrpl/2026-08-28-xrpl-lending-morpho-playbook/).
- **OpenX**: 1-click allocation via 1inch + Morpho on Arbitrum Sepolia. See [`../openx/2026-09-12-1click-allocation-morpho-1inch-graph-creditcoin/`](../openx/2026-09-12-1click-allocation-morpho-1inch-graph-creditcoin/).
- **Arbitrum / robinhood**: flashloan rounds that use Morpho Blue as the 0-fee lender. See [`../arbitrum/`](../arbitrum/).
- **External**: [morpho.org/blog](https://morpho.org/blog), [docs.morpho.org](https://docs.morpho.org), GraphQL `https://api.morpho.org/graphql`, [DefiLlama morpho-v1](https://defillama.com/protocol/morpho-v1).

## How to add a session here

1. New folder: `research/morpho/<YYYY-MM-DD-slug>/`
2. Copy `_templates/session-README.md` → that folder's `README.md`
3. Drop content as `01-*.md`, `02-*.md`, etc.
4. Add a row to the **Sessions** table above.
5. Update **Working hypotheses** if anything changed; promote answers from **Open research questions**.
