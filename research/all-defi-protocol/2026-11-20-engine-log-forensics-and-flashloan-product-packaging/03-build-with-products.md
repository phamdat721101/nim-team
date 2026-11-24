# 03 — Build-with-products

| Product (role) | Move | Effort shape |
|---|---|---|
| **HyperMove** (CORE, *pay*) | Wrap the flashloan MCP autopsy and simulate tools with `wrapAgentEndpoint` and x402, priced at ≈$0.10 per autopsy and $0.01 per simulation | One paid endpoint plus config |
| **OpenX** (CORE, *hire*) | List a "DeFi Liquidation Autopsy Agent" seller that returns ground-truth reports | Onboard through `openx-builder-skill` |
| **n-payment** (RAIL) | Settle per-call fees and let XRPL users pay in RLUSD through existing rails | Already supported |
| **flashloan MCP** | Add `liquidation_ground_truth` and `oracle_capture_class` tools; switch proofs from HS256 to asymmetric signing | Two tools plus a key change |
| **flashloan-agent skill** | Public variant: scan, simulate and autopsy only; `execute-auto` stays private | Re-cut the skill |
| **unified-alpha-engine** (internal) | Fixes 1–5 in [01 §4](01-log-vs-ground-truth.md): host it, label SVR targets, use newHeads with top-of-block submission, fix decimals, rate-limit logs | Owner approval needed |
