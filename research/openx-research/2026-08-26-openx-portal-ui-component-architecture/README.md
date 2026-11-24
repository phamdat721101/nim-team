# 2026-08-26 — OpenX Portal UI Component & Functional Architecture

> **Topic**: [openx-research](../README.md)  
> **Date**: 2026-08-26 (Wednesday)  
> **Status**: Complete Technical Analysis & UI/UX Component Reference  
> **Target Codebase**: `openx-portal` (`openx-deep-research-analyst/portal/src`)  
> **Dependencies**: Next.js 14, Tailwind CSS, OpenX Gateway Sidecar (`:7411`), XRPL Testnet x402, HyperMove REM Engine

---

## Takeaways

1. **Complete 6-Screen Architecture Covers Full Agent Operator Lifecycle**:
   The OpenX Agent Portal cleanly separates multi-agent portfolio aggregation (`Studio Hub`), developer connection & telemetry ingestion (`Connect Agent`), revenue & cryptographic settlement auditing (`Wallet & Ledger`), tool capabilities & Enforcer health (`Skills & Tools`), paywall & economic modeling (`Credit Model & Pricing`), and offline cognitive learning (`Dream Cycle Bridge`).

2. **3-Way Revenue Attribution Reflects Real Multi-Modal Monetization**:
   Rather than treating AI queries as a single flat fee, the portal's balance hero model decomposes revenue into **Credit Share (71%)** for prepaid enterprise pools, **x402 Direct (24%)** for high-frequency XRPL micropayments, and **Sub-Agent Hires (5%)** for automated pipeline delegation royalties.

3. **Offline REM Consolidation Bridge Solves Continuous Learning Observability**:
   The Dream Cycle Bridge transforms HyperMove's 7-stage offline consolidation pipeline into a tangible operator dashboard displaying real-time episode diagnostics (loss entropy, convergence), morning brief summaries, and human-in-the-loop candidate skill promotion.

4. **1-to-1 Component Mapping Directly Implemented in Next.js 14**:
   Every visual UI card, metric pill, filter tab, and interactive slider maps directly to modular React components inside [`openx-deep-research-analyst/portal/src`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src).

---

## File Table

| File | Purpose | Read Time |
| :--- | :--- | :--- |
| [`00-tldr.md`](00-tldr.md) | Executive summary, core findings across all 6 views, and architectural overview diagram. | 3 min |
| [`01-openx-portal-complete-ui-component-breakdown.md`](01-openx-portal-complete-ui-component-breakdown.md) | In-depth technical breakdown of every screen, component, UI card, HTML element, data props, and backend contracts. | 12 min |

---

## Visual Assets

| Asset File | Screen Name | Route |
| :--- | :--- | :--- |
| [`assets/shot1_40918.png`](assets/shot1_40918.png) | Agent Studio Hub | `/` |
| [`assets/shot2_40923.png`](assets/shot2_40923.png) | Agent Connection & Ingestion Console | `/connect` |
| [`assets/shot3_40930.png`](assets/shot3_40930.png) | Agent Detail: Wallet & Ledger | `/[agentId]/wallet` |
| [`assets/shot4_40934.png`](assets/shot4_40934.png) | Agent Detail: Skills & Tools Catalog | `/[agentId]/skills` |
| [`assets/shot5_40941.png`](assets/shot5_40941.png) | Agent Detail: Credit Model & Pricing | `/[agentId]/credit-model` |
| [`assets/shot6_40945.png`](assets/shot6_40945.png) | Agent Detail: Dream Cycle Bridge | `/[agentId]/dream-cycle` |

---

## Cross-References

- **Portal Codebase**: [`/Users/phamdat/openx/openx-deep-research-analyst/portal`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal)
- **Prior Research Sessions**:
  - [2026-08-22 Agent Portal Subproject](../2026-08-22-agent-portal-subproject/)
  - [2026-08-22 Agent Portal Management Upgrade](../2026-08-22-agent-portal-management-upgrade/)
  - [2026-08-24 Agent Experience Feedback & Connection Gaps](../2026-08-24-agent-experience-feedback-and-portal-connection-gaps/)
  - [2026-08-25 Dream Cycle Trigger & Portal Dashboard Solution](../2026-08-25-dream-cycle-trigger-and-portal-dashboard-solution/)
  - [2026-08-25 0G Compute & Google Stack Lesson Management in OpenX Portal](../2026-08-25-0g-compute-google-stack-lesson-management-in-openx-portal/)

---

## Locked Sentence

The OpenX Agent Portal architecture unifies multi-agent portfolio management, cryptographic XRPL x402 settlement auditing, and HyperMove REM dream cycle telemetry into a modular Next.js 14 operator studio that bridges autonomous execution revenue with continuous offline cognitive learning.
