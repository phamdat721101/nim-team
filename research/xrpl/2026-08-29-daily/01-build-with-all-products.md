# XRPL Cross-Product Build Matrix & Tactical Execution Plan — 2026-08-29

This document translates today's 4 KILLER signals (Ripple's **XLS-38 bridge withdrawal** recommendation consolidating interop onto **Axelar**, **Evernorth** becoming the first Nasdaq-listed **XRP treasury company**, **Gemini** enabling XRPL deposit/withdrawal rails in Singapore, and **RLUSD crossing $2B** with XRPL supply near $1B) into concrete engineering across our **12 workspace products** — against an **XRP pullback to $1.38** testing below the $1.40 shelf.

## 1. Product Execution Matrix (12 Products)

| Role | Product | Today's Strategic Unlock | Immediate Engineering Action |
|---|---|---|---|
| **CORE** | [`n-payment`](file:///Users/phamdat/payment/n-payment) | **Axelar-as-interop + treasury-company collateral class** | Document "XRPL bridge = Axelar" (drop any XLS-38-native dependency); add an `institutional/treasury` route for RLUSD balances backing Evernorth-style treasury vehicles; keep dual-chain RLUSD routing independent of the withdrawn amendment. |
| **CORE** | [`HyperMove`](file:///Users/phamdat/hypermove/hypermove-app) | **Treasury-company + exchange-rail settlement tools** | Expose `treasury.quote` & `xrpl.exchange.rail` WebMCP methods binding RLUSD balances to treasury-company and Gemini-Singapore rail feeds. |
| **CORE** | [`OpenX`](file:///Users/phamdat/openx/fhe-ai-context) | **Treasury/XRP-balance FHE underwriting** | Extend the FHE AI Credit Analyst to score public XRP-treasury-company (XRPN) balance-sheet records as collateral alongside Delta One. |
| **VARIANT** | `OpenX-S` (Stellar) | **Axelar-based cross-chain corridor** | Repo MISSING; plan a Soroban ↔ XRPL corridor via Axelar (aligns with the interop-direction signal). |
| **LIGHTHOUSE** | [`Kinetic (signal)`](file:///Users/phamdat/initia/signal) | **XLS-38/treasury-event prediction cards** | Ship cards: "Does XChainBridge formally withdraw by Oct 30?" + "Does Evernorth complete the XRPN listing?" — governance/treasury event-driven. |
| **SDK** | [`brain-skill`](file:///Users/phamdat/openx/brain-skill) | **Bridge-governance + treasury knowledge index** | Ingest XLS-38 withdrawal rationale, Evernorth/XRPN terms, Gemini XRPL rail, RLUSD $2B milestone. |
| **SDK** | `openx-builder-skill` | **Interop-secure scaffolding** | `openx init --xrpl-axelar` template defaulting cross-chain routes via Axelar instead of XLS-38. |
| **SDK** | [`payment-skill`](file:///Users/phamdat/payment/payment-skill) | **`xrpl_treasury_pay` + `xrpl_axelar_bridge` tool** | RLUSD treasury-company settlement + Axelar-based cross-chain bridge methods. |
| **SDK** | [`agent-payment`](file:///Users/phamdat/payment/agent-payment) | **Treasury-class delegated budget** | Client-side caps for treasury/RLUSD settlement + Gemini-rail on/off-ramp guardrails. |
| **EXAMPLE** | [`test-payment`](file:///Users/phamdat/payment/test-payment) | **Axelar bridge + treasury tutorial** | Tutorial: move RLUSD XRPL↔EVM via Axelar (not XLS-38) + a treasury-company settlement example. |
| **LIGHTHOUSE** | [`openx-deep-research-analyst`](file:///Users/phamdat/openx/openx-deep-research-analyst) | **Treasury & governance research feed** | Auto-generate paywalled briefs on XLS-38 status, XRP treasury-company filings, Gemini/RLUSD rail flow. |
| **COMMUNITY** | [`OverGuild Page`](file:///Users/phamdat/overguild/overguild_page) | **Gemini APAC + treasury-atty distribution** | Publish dev showcase: "XRPL rails in APAC — Gemini deposit/withdrawal + RLUSD $2B" for the Vietnam builder community. |


---

## 2. 3 KILLER Compositions

- **Composition 1 — `n-payment` × Axelar interop + treasury-company rail.** RLUSD moves XRPL↔EVM via **Axelar** (the interop substrate that replaced XLS-38), while a new `institutional/treasury` route settles balances that back Evernorth/XRPN-style treasury vehicles. One `fetchWithPayment()` gets both cross-chain interop and treasury-class settlement. *Value*: positions n-payment on the durable interop path Ripple just endorsed instead of a withdrawn native bridge.
- **Composition 2 — `OpenX` × public XRP-treasury underwriting.** Borrowers submit encrypted treasury-company (XRPN) / RLUSD balance-sheet collateral; OpenX's FHE analyst verifies backing inside a TEE and emits a credit cert into the RLUSD/treasury credit pool on XRPL. *Value*: unlocks institutional working-capital lending against public XRP-treasury balance sheets without disclosing positions.
- **Composition 3 — `Kinetic` × governance/treasury prediction cards + `payment-skill` bridge tool.** Kinetic ships event cards ("XLS-38 formally withdrawn by Oct 30?", "Evernorth completes XRPN listing?") while `payment-skill` adds `xrpl_axelar_bridge` — turning protocol-trimming + treasury-company events into tradeable signals and cross-chain capability.

---

## 3. Day-1 Implementation Roadmap (Next 48 Hours)

1. **`n-payment`** — add `src/xrpl/axelar.ts` (Axelar-based RLUSD bridge client) + `src/xrpl/institutional.ts` treasury/RLUSD route; note "bridge = Axelar" in docs.
2. **`payment-skill`** — add `xrpl_axelar_bridge` + `xrpl_treasury_pay` MCP tools (mirror existing x402 tool surface).
3. **`Kinetic`** — draft the two governance/treasury event cards (XLS-38 withdrawal, XRPN listing).

---

## 4. Locked Sentence

"Sat Aug 29: Ripple's XLS-38 bridge-withdrawal recommendation tells us to **build cross-chain interop on Axelar** (the substrate that actually replaced native XRPL bridges and that 0G uses too), while the **Evernorth/XRPN treasury-company** path and **Gemini's XRPL deposit/withdrawal rails in Singapore** hand n-payment a **treasury-institutional + exchange-distribution** lane to lock a 'first-and-only agentic settlement of public XRP-treasury and Axelar-bridged RLUSD' claim — with OpenX FHE treasury underwriting and Kinetic governance cards riding the same events, even as XRP's pullback to $1.38 tests the $1.40 floor and the Manifest-Flood advisory keeps agent-wallet hardening mandatory."
