# Build With All Products — Aave Daily, 2026-10-25

> Impact + Build-with-products states of the 4-state matrix. Every claim about our own code below was **grep-verified this session** unless marked *(unverified)*. Signals referenced are in [`00-tldr.md`](./00-tldr.md).

## Core filter

*Does this strengthen OpenX (hire) or HyperMove (pay)?* Aave now hands out free data and calldata (53-tool MCP) and wallets now own authorization (MetaMask Agent Wallet Guard Mode). The defensible gap for us is **policy + simulation + attestation + paid settlement**. Every move below is scored against that gap.

## Ground truth from repo grep (2026-10-25)

| Repo | Aave footprint | V4? |
|---|---|---|
| `payment/n-payment` | 65 files; `src/aave/{client,delegation,flash,gho,vault,yield}.ts`. `AAVE_POOL_ADDRESSES` for ethereum / base-mainnet / arbitrum. `contracts/src/AutonomousDeFiAllocationVault.sol` uses `IAaveV3Pool` | ❌ none; no sGHO either |
| `openx/openx-rollover` | 40 files (Arbitrum strategy ingest, WebMCP rollover page) | ❌ |
| `openx/rollover-skill` | 57 files; flash executors in `contracts/` | ❌ |
| `payment/payment-skill` | 21 files | ❌ |
| `hypermove/hypermove-app` | 10 files (flashloan research executor, tool generator) | ❌ |
| `openx/fhe-ai-context` (OpenX) | 0 | — |
| `payment/agent-payment`, `payment/test-payment` | 0 | — |

**Implication:** V4's whole growth surface (Base Equities Hub, Arc, Avalanche, USDG/PAXG spokes, sGHO 4.5%) is invisible to every product we ship.

## 13-product build matrix

| # | Product | Move | Version / chain | Size | Serves |
|---|---|---|---|---|---|
| 1 | **n-payment** | Add `src/aave/v4.ts`: read-only Hub/Spoke adapter (hubs, spoke configs, risk premium) via GraphQL `api.v4.aave.com` or MCP, not hardcoded addresses (Rule #01). Add `sgho.ts` for agent-treasury idle yield (4.50% APR) | V4 Base/Arc/Avalanche/Ethereum; sGHO Ethereum | M | RAIL → both |
| 2 | **HyperMove** | "Aave via HyperMove" WebMCP bundle: proxy the free `mcp.aave.com` read/prepare tools and add **one paid x402 tool**, `guarded_prepare`: fork-sim + policy check + signed risk receipt before handing back unsigned calldata | V3 + V4 | M | CORE (pay) |
| 3 | **OpenX** | List an **"Aave Position Guardian"** seller-agent: `get_user_summary` → `preview_action` → TEE-attested health-factor and liquidation-distance report, per-query x402. The defi-lending-researcher skill already covers the read/audit loop | V3 Arbitrum/Base + V4 Base | M | CORE (hire) |
| 4 | **openx-rollover** | Add a **weekend-gap scenario** for tokenized-equity collateral (LlamaRisk modeled −41% off-hours) as a deterministic sim preset. Second venue: V4 Base Equities Hub. Stays read-only | V4 Base | S-M | LIGHTHOUSE |
| 5 | **rollover-skill** | Finish the Rule #03 grep: audit `AeroSplitFlashExecutorV2`, `MultiVenueArbitrageExecutor`, and `ImmutableArbitrageExecutor` for owner-gated entry + authenticated callback (the Portable executor passed today). Add the Aave 5 bps vs Morpho 0 bps lender choice to the route planner *(planner behavior unverified)* | V3 Arbitrum/Base | S | LIGHTHOUSE safety |
| 6 | **payment-skill** | Map its policy-gated dispatcher onto MetaMask Guard Mode's shape (network + address + recipient allowlist, 24h outbound cap), so an agent using Aave MCP through payment-skill gets the same guarantees with any wallet *(dispatcher field names unverified)* | chain-agnostic | S | SDK |
| 7 | **agent-payment** | ERC-8004 identity for the Position Guardian agent (#3) so its attestation is portable across marketplaces | — | S | SDK |
| 8 | **test-payment** | Add a "prepare → preview → sign" demo page: Aave MCP `prepare_action` on Base, signed by a test wallet, gated by `fetchWithPayment` on the paid HyperMove tool (#2) | V3 Base | S | EXAMPLE |
| 9 | **OpenX-S** | Watch only. USAT/Anchorage and the Avalanche RWA hub do not touch Stellar rails. No build | — | — | VARIANT |
| 10 | **Kinetic** | Governance prediction cards: "Will SPCXc / USAT / Babylon pass AIP by date X?" resolved against the on-chain AIP state (Rule #04 stage tags give clean resolution criteria) | — | S | LIGHTHOUSE |
| 11 | **openx-deep-research-analyst** | Governance watchdog feed: diff `aave.com/docs/resources/changelog` + `governance.aave.com` daily and emit stage-tagged items (repo missing on this box; clone first) | — | S | LIGHTHOUSE |
| 12 | **brain-skill / openx-builder-skill** | Ingest the AL monthly development update into `_ingest/` each month. Publish #3 through openx-builder-skill (both repos missing on this box) | — | S | SDK |
| 13 | **nim-skill** | Promote Rule #03 into a `nim-lessons` trigger shape: any Write to `contracts/**/*Executor*.sol` containing `router` + `calldata` surfaces the FlashLoopAdapter lesson (proposal, needs owner approval) | — | S | harness |

## 5 KILLER cross-product compositions

1. **Guarded Aave Prepare (HyperMove × n-payment × payment-skill)**: The agent calls HyperMove's paid `guarded_prepare` (x402 via n-payment). HyperMove proxies `mcp.aave.com` `prepare_action`, fork-simulates it, and checks payment-skill-style policy. It returns unsigned calldata plus a signed risk receipt, and the user's wallet signs. *This is the "iOS layer" between Aave's free prepare and the wallet's authorize.*
2. **Hire-a-Guardian (OpenX × agent-payment × defi-lending-researcher)**: The buyer hires the Position Guardian on OpenX. It runs in a TEE, reads V3 Arbitrum/Base and V4 Base positions, and returns an attested health report each query. The ERC-8004 identity carries its track record.
3. **Agent Treasury Yield (n-payment × payment-skill)**: Agent wallets park idle USDC → GHO → sGHO (4.50%) between x402 payments, with a liquidity floor kept for upcoming payments. Third parties (Clicks Protocol) already market this on Base, so the pattern is validated but crowded.
4. **Equities-collateral Rollover Sim (openx-rollover × rollover-skill)**: Deterministic weekend-gap and SPCXc-unlock stress on Base Equities Hub positions. The output is a read-only "time to liquidation" report, which can be sold through #2.
5. **Governance-stage Oracle (Kinetic × openx-deep-research-analyst)**: A daily stage-tagged Aave governance feed resolves Kinetic cards and gives OpenX buyers a trusted "is this listing live yet?" answer.

## Day-1 execution list (ordered)

1. **(S)** rollover-skill: audit the 3 unchecked executors for the FlashLoopAdapter bug class (owner-gated entry + authenticated callback). Record the results in the topic README.
2. **(S)** n-payment: spike a read-only `get_hubs` / `get_spoke_configs` client against `mcp.aave.com` for Base, and confirm V4 Base addresses come from the API, not constants.
3. **(M)** HyperMove: PRD for `guarded_prepare` (one paid tool, behind the existing `FEATURE_HM_PLATFORM` flag). Route through `/research build-with-products`.
4. **(S)** openx-rollover: add the weekend-gap preset spec (−41% off-hours shock) to the PRD backlog.
5. **(S)** Re-check `get_chains` next session. If OP Mainnet flips to served, raise a 🟡 Important item.

## Pipeline note

No pipeline dollar figure is claimed. None of these moves has a named buyer yet, and the workspace's cash-gate discipline forbids inventing weighted uplift. The nearest revenue path is #2 (paid tool) plus #3 (hire), both CORE.
