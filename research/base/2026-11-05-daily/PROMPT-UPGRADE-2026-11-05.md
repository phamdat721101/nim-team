# Base Prompt Upgrade v1.06 -> v1.07 — 2026-11-05

> AutoResearch prompt upgrade codifying Rule #09 (CDP AgentKit V2 Action Provider & Flashblocks Sub-Block Quoting Invariant) and expanding monitoring surfaces from 26 to 29.

---

## 1. Upgrade Summary

- **From Version:** `v1.06` (2026-11-03)
- **To Version:** `v1.07` (2026-11-05)
- **Rule Added:** **Rule #09** (CDP AgentKit V2 Action Provider & Flashblocks Sub-Block Quoting Invariant)
- **Total Rules:** 9 rules
- **Total Monitoring Surfaces:** 29 surfaces (added #27: Flashblocks 200ms WebSocket Preconfirmation Listener; #28: CDP AgentKit V2 MCP Tool Action Validator; #29: cbBTC Isolated Market Liquidation Radar)

---

## 2. Rationale & Empirical Justification

1. **Flashblocks Sub-Block Acceleration:**
   - Base's production deployment of Flashblocks provides 200ms preconfirmation streams. Autonomous agents executing arbitrage or liquidation protection can no longer rely on 2-second HTTP polling without suffering severe latency disadvantage against competing backrunners.
2. **Coinbase CDP AgentKit V2 Standard:**
   - The standardization of AgentKit on the Model Context Protocol (MCP) requires agent tool providers to validate schema conformance and implement ERC-4337 Smart Wallet signing natively.

---

## 3. Specification of Rule #09

### Rule #09 (CDP AgentKit V2 Action Provider & Flashblocks Sub-Block Quoting Invariant)
1. **Flashblocks WebSocket Subscription Mandatory for Fast Lanes:**
   - Production keeper, arbitrage, and liquidation daemons operating on Base must subscribe to the official Flashblocks WebSocket endpoint (`wss://mainnet.flashblocks.base.org`). HTTP RPC polling is restricted to cold-start discovery and fallback sync.
2. **CDP AgentKit MCP Conformance:**
   - When exposing Base on-chain capabilities to autonomous LLM agents, tools must conform to MCP v1.0 specification and route execution through Coinbase Smart Wallet ERC-4337 paymasters.
3. **cbBTC Isolated Market LLTV Separation:**
   - When evaluating borrow positions against cbBTC collateral, the calculation must strictly isolate cbBTC liquidation parameters (LLTV typically 86.0% or 91.5%) from standard ETH/USDC vaults to prevent false-positive liquidation alarms.
