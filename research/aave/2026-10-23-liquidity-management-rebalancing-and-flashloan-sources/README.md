# Session — Aave Liquidity Management, Rebalancing, BE/FE Integration, and Flashloan Liquidity Sources

**Date:** 2026-10-23 (Friday)
**Topic:** [Aave](../README.md)
**Owner:** Kiro (agent-run research session)
**Methodology:** Live documentation read via browser (`aave.com/docs/aave-v3/*`, `aave.com/docs/aave-v4`) + direct JSON-RPC on-chain verification of a specific Arbitrum contract address (Arbiscan's and Blockscout's UIs both returned a Cloudflare bot-challenge to the headless browser this session, so the target address was verified by probing chain state directly instead — see file 03 for the full method).

## Source

- `aave.com/docs/aave-v3/concepts/liquidity-pool`, `aave.com/docs/aave-v3/smart-contracts/pool`, `aave.com/docs/aave-v3/smart-contracts/pool-configurator`, `aave.com/docs/aave-v3/smart-contracts/interest-rate-strategy`, `aave.com/docs/aave-v3/guides/flash-loans`, `aave.com/docs/aave-v4`, `aave.com/llms.txt`.
- On-chain: `https://arbitrum-one-rpc.publicnode.com` (public RPC), probing `0x053D55f9B5AF8694c503EB288a1B7E552f590710` and the Arbitrum USDC aToken `0x724dc807b04555b71ed48a6896b6F41593b8C637` (address confirmed live via `mcp.aave.com`'s `get_reserve_details` this session).
- Cross-referenced against this workspace's same-day sessions: [`2026-10-23-agent-mcp-and-frontend-tx-flow/`](../2026-10-23-agent-mcp-and-frontend-tx-flow/README.md) (Aave MCP + frontend audit) and [`research/openx/2026-10-23-rollover-skill-ground-truth-and-aave-lending-tool-design/`](../../openx/2026-10-23-rollover-skill-ground-truth-and-aave-lending-tool-design/README.md) (rollover-skill's real Aave flashloan/liquidation integration).

## Files in this session

| # | File | What it covers | Read time |
|---|------|---------|-----------|
| 1 | [`01-liquidity-pool-management-and-rebalancing.md`](./01-liquidity-pool-management-and-rebalancing.md) | Every mechanism Aave uses to manage/"rebalance" liquidity — V3's rate curve + admin levers + legacy stable-rate rebalancing, and V4's Hub & Spoke credit/debit-line model — with exact contract functions cited from official docs | 9 min |
| 2 | [`02-be-fe-integration-and-flashloan-liquidity-sources.md`](./02-be-fe-integration-and-flashloan-liquidity-sources.md) | The three-layer BE/FE integration stack (on-chain read-helpers, Aave's GraphQL/MCP backend, the frontend), and exactly which liquidity resource flashloan arbitrage draws from, the two call shapes, the fee split, and Aave's own named use cases | 8 min |
| 3 | [`03-onchain-case-study-arbitrum-collector.md`](./03-onchain-case-study-arbitrum-collector.md) | Direct RPC identification of the target Arbitrum address as (very likely) the Aave V3 Collector/treasury, full reproducible evidence trail, and an honest confidence statement on what was and wasn't independently cross-confirmed | 6 min |
| 4 | [`04-internal-call-flow-per-user-action.md`](./04-internal-call-flow-per-user-action.md) | ASCII sequence diagrams, sourced from Aave's real library code on GitHub, showing exactly which contract functions run in what order for supply, withdraw, borrow, repay, liquidate, and flashLoan/flashLoanSimple | 14 min |

**Recommended reading order:** `00-tldr.md` → `01` → `02` → `03`.

## Headline takeaways

1. Aave V3 doesn't rebalance liquidity across pools automatically — "rebalancing" is really the per-reserve utilization-priced interest curve plus manual governance/risk-admin levers (caps, freeze, pause, reserve factor), plus a now-deprecated stable-rate-rebalance function.
2. Real cross-market liquidity rebalancing is a V4 feature: the Hub & Spoke model, where a central Hub issues each Spoke a credit line (borrow) and debit line (supply) and enforces system-wide caps.
3. The exact functions that manage liquidity pool activity live in `Pool.sol` (user actions), `PoolConfigurator.sol` (admin levers), and `DefaultReserveInterestRateStrategy.sol` (the rate math) — all cited with signatures from Aave's live docs.
4. BE/FE integration is three layers: on-chain batched-read helper contracts, Aave's own public GraphQL/MCP backend (no API key), and the frontend — which, per last session's decompiled-bundle finding, always bottoms out in the same plain `Pool.sol` calldata no matter how many UI layers sit on top.
5. Flashloan arbitrage draws from the reserve's own regular pooled liquidity (not a separate flash-loan pot), capped by `availableLiquidity` and the `flashLoanEnabled` flag, with a 0.05%-default fee split between LPs and the protocol treasury — exactly matching the integration this workspace's `rollover-skill` audit found already built against Aave on Arbitrum and Base.
6. The specific Arbitrum address asked about, `0x053D55f9B5AF8694c503EB288a1B7E552f590710`, is — by direct on-chain evidence (EIP-1967 proxy, `AccessControl` + `FUNDS_ADMIN` role string in its implementation's bytecode, ~168,795 aArbUSDC held) — very likely the Aave V3 Arbitrum Collector (protocol treasury), the real destination of the reserve-factor and flash-loan-premium skims described in files 01 and 02. Arbiscan's own UI could not be used to independently confirm the "Collector" label this session (Cloudflare blocked headless access), so this is flagged as a strong inference, not a citation of Aave's own address registry.

## Open follow-ups

- Independently confirm the Collector identification against Aave's `aave-address-book` npm/GitHub package or a non-headless browser session, since Arbiscan/Blockscout were both inaccessible to automation this session.
- If pursuing the lending-tool design from the earlier `rollover-skill` session, note that `rollover-skill` currently only uses `flashLoanSimple` — `flashLoan()`'s multi-asset and open-debt-position (`interestRateModes = 2`) capability is unused and could be a genuine extension point for more complex arbitrage/liquidation strategies.
- A future session could query `api.v4.aave.com/graphql` directly (confirmed public, no key required) to compare its schema/response shape against `mcp.aave.com`'s tool outputs — they likely share a backend, but this wasn't independently verified this session.

## Cross-references

- **Aave MCP + frontend audit (same day)** — [`2026-10-23-agent-mcp-and-frontend-tx-flow/`](../2026-10-23-agent-mcp-and-frontend-tx-flow/README.md), source of the "frontend always bottoms out in plain Pool.sol calldata" finding reused in file 02.
- **rollover-skill ground-truth + lending-tool design (same day)** — [`research/openx/2026-10-23-rollover-skill-ground-truth-and-aave-lending-tool-design/`](../../openx/2026-10-23-rollover-skill-ground-truth-and-aave-lending-tool-design/README.md), the real-world flashloan-arbitrage/liquidation integration this session's file 02 cross-checks against.

## How this session was produced

```
aave.com/docs live reads (V3 Pool/PoolConfigurator/InterestRateStrategy/flash-loans, V4 Hub&Spoke)
  → Arbiscan/Blockscout blocked by Cloudflare → direct JSON-RPC probing of the target address
  → cross-check against mcp.aave.com's live get_reserve_details (aToken address, reserve factor)
  → synthesis against same-day Aave MCP/frontend and rollover-skill sessions
  → 00-tldr.md + 01-*.md + 02-*.md + 03-*.md (this session)
```
