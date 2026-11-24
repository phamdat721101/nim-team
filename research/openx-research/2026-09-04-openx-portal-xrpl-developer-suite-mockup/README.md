# OpenX Developer Portal (XRPL Native Edition) — UI Mockup & Deliverables Reader

> **Session**: `research/openx-research/2026-09-04-openx-portal-xrpl-developer-suite-mockup`  
> **Date**: 2026-09-04  
> **Topic**: [`openx-research`](../README.md)  
> **Target Substrate**: Pure Native XRP Ledger (XRPL) + Linea/EVM Interop  
> **Status**: Verified & Interactive Prototype Delivered

---

## 1. Executive Summary

This session defines and renders the complete UI mockup and architectural design for the **OpenX Developer Portal (XRPL Native Edition)**, specifically configured to support engineering teams in managing, inspecting, and financially governing autonomous AI agents on the XRP Ledger.

It resolves the missing task inspection and deliverables visualization identified in the previous session by introducing a dedicated **Split-Screen Tasks & Deliverables Reader**, bringing the portal to full visual parity with the split-screen reading experience of `bd-team/index.html`.

---

## 2. Key Takeaways

1. **Split-Screen Task Reader**: Solves the operator visibility gap by pairing a filterable task history list (left) with a rich Markdown reader (right) displaying task goals, execution steppers, artifact chips, and rendered reports.
2. **XLS-75 Scoped Role Delegation**: Replaces dangerous master seed storage in agent hosts with `PermissionDelegationV1_1` operational sub-keys allowlisted strictly for `Payment` (capped at 5.00 RLUSD/tx) and `TrustlineAuthorize`.
3. **Native x402 RLUSD Settlement**: Integrates HTTP 402 challenge-response micropayments settling in 3.2 seconds on XRPL testnet with sub-cent fees.
4. **Interactive Standalone Prototype**: Ships [`01-interactive-mockup.html`](./01-interactive-mockup.html) that can be opened directly in any browser for live testing.

---

## 3. Session Files

| File | Type | Description |
| :--- | :--- | :--- |
| [`00-tldr.md`](./00-tldr.md) | Markdown | Executive summary, takeaways, and 5-view breakdown |
| [`01-interactive-mockup.html`](./01-interactive-mockup.html) | Standalone HTML | Interactive, zero-dependency UI prototype with live task switching and Markdown rendering |
| [`README.md`](./README.md) | Markdown | Session overview, takeaways, file table, and locked sentence |

---

## 4. Cross-References

- Topic Overview: [`research/openx-research/README.md`](../README.md)
- Delivery Brief: [`docs/features/support-dev-team-to-manage-agents-on-xrpl.md`](file:///Users/phamdat/biz-team/bd-team/docs/features/support-dev-team-to-manage-agents-on-xrpl.md)
- System Map: [`docs/features/openx-portal-xrpl-dev-suite-map.md`](file:///Users/phamdat/biz-team/bd-team/docs/features/openx-portal-xrpl-dev-suite-map.md)
- Design Artifact: [`openx-portal-dev-suite-xrpl-native-design.md`](file:///Users/phamdat/.gemini/antigravity-cli/brain/82eb19a0-fd70-467d-8fc3-9ca9150286cc/openx-portal-dev-suite-xrpl-native-design.md)
- Local Connection Feedback: [`research/openx-research/2026-08-31-openx-local-connection-feedback/00-tldr.md`](../2026-08-31-openx-local-connection-feedback/00-tldr.md)

---

**Locked sentence:** The OpenX Developer Portal (XRPL Native Edition) bridges autonomous agent execution with human developer oversight by pairing live scalar telemetry with a split-screen Markdown deliverables reader, secured natively by XLS-75 scoped signers and funded autonomously through RLUSD x402 micropayments and XLS-65 treasury vaults.
