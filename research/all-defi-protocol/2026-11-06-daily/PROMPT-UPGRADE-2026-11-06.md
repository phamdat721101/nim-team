# All DeFi Protocol Prompt Upgrade v1.01 -> v1.02 — 2026-11-06

> AutoResearch prompt upgrade codifying Rule #09 (Unified Cross-Chain Liquidity Singleton & Agent MCP Interface Conformance Gate) and expanding monitoring surfaces from 28 to 32.

---

## 1. Upgrade Summary

- **From Version:** `v1.01` (2026-11-03)
- **To Version:** `v1.02` (2026-11-06)
- **Rule Added:** **Rule #09** (Unified Cross-Chain Liquidity Singleton & Agent MCP Interface Conformance Gate)
- **Total Rules:** 9 rules
- **Total Monitoring Surfaces:** 32 surfaces (added #29: Aave v4 Unified Liquidity Layer Spec & MCP Interface; #30: Morpho Blue 14-Chain Singleton Liquidity Radar; #31: Fluid Smart Collateral / Smart Debt Liquidation Rebalance Monitor; #32: Pendle Boros Institutional Margin Engine & Yield Token Registry)

---

## 2. Rationale & Empirical Justification

1. **Singleton Supremacy Across 14 Chains:**
   - Morpho Blue deposits have surpassed $11.1B USD across 14 chains, proving that immutable singletons with 0 bps fees are the default liquidity engine for autonomous agents.
2. **First-Party Protocol MCP Interfaces:**
   - With Aave shipping its official MCP server (`mcp.aave.com`, 56 tools), agent integrations must standardize on MCP schemas and avoid raw, ad-hoc RPC JSON-RPC scraping.

---

## 3. Specification of Rule #09

### Rule #09 (Unified Cross-Chain Liquidity Singleton & Agent MCP Interface Conformance Gate)
1. **MCP Schema Conformance for DeFi Tooling:**
   - Any autonomous agent workflow invoking money markets or AMMs must prioritize officially maintained Model Context Protocol (MCP) servers (such as `mcp.aave.com`) or validated WebMCP tool wrappers. Unverified JSON-RPC scraper endpoints are quarantined.
2. **Dynamic Flashloan Fee Hurdle Engine:**
   - Routing algorithms must dynamically parameterize flashloan borrowing fees per venue: exactly 0 bps for Morpho Blue and Uniswap v4 `unlock`, exactly 5 bps for Aave v3, and variable rates for Fluid, strictly refusing execution if projected net spread fails the minimum $10 hurdle after gas.
3. **Curator Timelock Verification Invariant:**
   - Meta-vault allocations (Steakhouse, Gauntlet, Sentora) must verify active on-chain timelocks (>= 48 hours) before shifting liquidity into new asset pairs.
