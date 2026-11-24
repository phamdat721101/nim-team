# Prompt Upgrade — 2026-10-29 (v1.01 → v1.02)

> Uses the AutoResearch skill methodology: continuous parallel web sweep across 18+ canonical surfaces, live MCP API probe (`mcp.aave.com`), cross-product repository verification, delta identification, and rule formulation.

---

## 1. Upgraded Invariant Rules

### Rule #05 (Agentic MCP Governance & Tooling Invariant): NEW

**What is new:**
1. **Dynamic Tool Surface Discovery:** The official Aave MCP server (`https://mcp.aave.com`) expanded its tool count from 53 to **56 tools** on October 29, 2026. Automated agents must query `tools/list` at session initialization rather than assuming a static toolset.
2. **First-Party Governance Introspection:** Agents tracking protocol risk or proposal status must utilize the native governance tools:
   - `search_governance_proposals`: Search proposals by keyword, state, and version.
   - `get_governance_proposal`: Retrieve detailed proposal metadata, stage, and targets.
   - `get_proposal_votes` & `get_user_vote`: Query live voting tallies, quorum, and voter distribution.
   - `get_proposal_payloads`: Inspect on-chain execution payloads.
   Never rely on fragile HTML scrapers when native MCP tools provide cryptographically grounded governance data.
3. **Savings & Migration Operations:** When interacting with GHO savings, use `get_sgho_vault`, `get_sgho_preview`, and `prepare_sgho_action` to ensure deterministic APY preview (4.50% APY baseline).

### Rule #06 (Institutional Curator Guardrails & Timelock Verification): NEW

**What is new:**
1. **Curator Timelock Invariant:** Third-party curated Aave V4 Liquidity Hubs (e.g. Sentora's RLUSD/PYUSD/OUSD/kBTC Hub on Ethereum, or future V4 deployments like Tempo) operate under specific DAO-mandated constraints:
   - A minimum **48-hour timelock** on all risk-increasing parameter changes.
   - Core contract ownership and upgrade authority anchored to the Aave DAO.
   - A **50% protocol revenue share** back to the Aave DAO treasury.
2. **Preflight Capital Gating:** Before any autonomous agent or vault routes liquidity into an externally-curated V4 Spoke, it must verify that the 48h timelock is enabled and active. Never deposit into a curator hub where the operator retains instant-upgrade privileges.

---

## 2. Metric Additions & Live Baseline

- **`mcp.aave.com` Tool Surface:** **56 tools** (live verified via JSON-RPC `tools/list`, up from 53 on Oct 25).
- **V4 Served vs NotServed Chains:**
  - Served (4 chains): **Ethereum (1), Arc (5042), Base (8453), Avalanche (43114)**.
  - V3 Active Chains (21 chains): Ethereum, Arbitrum, Avalanche, Base, BSC, Celo, Gnosis, Linea, Metis, Optimism, Polygon, Scroll, Soneium, Sonic, zkSync, Plasma, Ink, Mantle, MegaETH, X Layer, Monad.
  - **Arbitrum remains strictly V3-only.**
- **Aave V4 TVL & Borrowing:**
  - V4 TVL: **$753.0 million** (up from $710.1M on Oct 27 and <$250M thirty days ago).
  - V4 Active Loans: **$476.0 million**.
- **GHO & sGHO Metrics:**
  - Circulating Supply: **$697.7 million**.
  - sGHO Savings Rate: **4.50% APY**.
- **Aave Protocol Totals:**
  - Total TVL (all versions): **$17.083 billion**.
  - Total Active Loans: **$11.980 billion**.

---

## 3. New Canonical Monitoring Surfaces

- **#19 — `mcp.aave.com` Live Governance API:**
  - Endpoint: `https://mcp.aave.com` (tools: `search_governance_proposals`, `get_proposal_votes`, `get_proposal_payloads`).
- **#20 — Aave V4 Curated Hubs Registry & Governance Threads:**
  - `governance.aave.com/t/direct-to-aip-asset-listing-spcx-to-the-aave-v4-equities-hub-on-base` (SPCXc listing tracker)
  - `governance.aave.com/t/arfc-aave-v4-deployment-on-tempo` (Tempo V4 deployment proposal)
  - `governance.aave.com/t/direct-to-aip-whitelist-cow-protocol-flash-borrowers` (CoW Protocol flash borrower tracker)
- **#21 — Aave V3.8 Transient Storage Reentrancy Specification:**
  - Offchain Labs / Aave Labs technical discussion on transient storage reentrancy protection and flashloan carve-outs.

---

## 4. Preflight Extension (v1.02)

*"Does this claim/build name V3 vs V4 and the chain (verified via live `get_chains`), enforce the prepare-don't-sign custody model with `preview_action` validation, verify that flashloan callbacks conform to V3.8 reentrancy carve-outs, check that external curator hubs enforce the 48h DAO timelock and 50% revenue split (Rule #06), and use first-party MCP governance tools (`search_governance_proposals`) to inspect active proposal stages (Rule #05)?"*
