# XRPL Cross-Product Build Matrix & Tactical Execution Plan — 2026-08-28

This document translates today's 3 KILLER signals (Ripple Prime **Delta One** securities prime-brokerage, XRP spot-ETF cumulative flows **>$1.57B** holding the **$1.40** support floor, and the protocol/security rail advancing via **Clio 2.8.0 + xrpld 3.3.0** while the **Manifest-Flood** advisory lands) into concrete engineering across our **12 workspace products**.

## 1. Product Execution Matrix (12 Products)

| Role | Product | Today's Strategic Unlock | Immediate Engineering Action |
|---|---|---|---|
| **CORE** | [`n-payment`](file:///Users/phamdat/payment/n-payment) | **Delta-One institution payment-class + manifest-hardened x402** | Add an `institutional` settlement route for prime-broker/RLUSD total-return-swap flow + harden the x402 client with manifest-fetch rate-limit/allow-list (Manifest-Flood defensive layer). |
| **CORE** | [`HyperMove`](file:///Users/phamdat/hypermove/hypermove-app) | **Prime-broker/collateral WebMCP tools + corporate agent lane** | Expose `prime.broker.quote` & `prime.broker.collateral` WebMCP methods binding Delta One + RLUSD dual-chain feeds; add a Mastercard-hackathon demo mode. |
| **CORE** | [`OpenX`](file:///Users/phamdat/openx/fhe-ai-context) | **Securities/funds FHE underwriting** | Extend the FHE AI Credit Analyst to score prime-broker + Delta One collateral records; enforce policy over XLS-75 delegated credentials. |
| **VARIANT** | `OpenX-S` (Stellar) | **Cross-chain institution corridor** | Repo MISSING; plan dual-rail corridor (XRPL Delta One ↔ Soroban). |
| **LIGHTHOUSE** | [`Kinetic (signal)`](file:///Users/phamdat/initia/signal) | **ETF-flow momentum prediction cards** | Ship card: "Cumulative spot-ETF flow > $2.0B by Sep 30?" + "XRP closes weekly > $1.40 support?". |
| **SDK** | [`brain-skill`](file:///Users/phamdat/openx/brain-skill) | **Institutional + security knowledge index** | Ingest Ripple Prime terms, XRPL security advisories (Manifest-Flood), and xrpld 3.3 / Clio 2.8 amendment schemas. |
| **SDK** | `openx-builder-skill` | **Manifest-secure agent scaffolding** | `openx init --xrpl-secure` template defaulting safer manifest-refresh + allow-listed endpoints. |
| **SDK** | [`payment-skill`](file:///Users/phamdat/payment/payment-skill) | **`xrpl_institutional_pay` + `xrpl_secure_manifest` tool** | Holds RLSUD-denominated institutional invoices + hardening MCP tools. |
| **SDK** | [`agent-payment`](file:///Users/phamdat/payment/agent-payment) | **Institutional delegated budget** | Client-side caps + manifest rate-limit guardrails in runtime. |
| **EXAMPLE** | [`test-payment`](file:///Users/phamdat/payment/test-payment) | **Delta-One + security tutorial** | Tutorial: settle a prime-broker swap on XRPL testnet + a manifest-hardening example. |
| **LIGHTHOUSE** | [`openx-deep-research-analyst`](file:///Users/phamdat/openx/openx-deep-research-analyst) | **Institutional & security research feed** | Auto-generate paywalled briefs on prime-broker flows, ETF cumulative metrics, advisory risk marks. |
| **COMMUNITY** | [`OverGuild Page`](file:///Users/phamdat/overguild/overguild_page) | **Mastercard NYC Hackathon showcase** | Publish dev showcase "Vietnamese builders prepare the Agentic Finance track" (Oct 2026). |

## 2. The 3 KILLER Compositions

```
      Ripple Prime Delta One (securities collateral)  ←   Mastercard NYC hackathon (corporate sponsor lane)
                        │                                          │
       ┌────────────────┴───────────────┐            ┌──────────────┴─────────────┐
       ▼                                ▼            ▼                            ▼
  ┌──────────────┐                  ┌──────────────┐  ┌──────────────┐        ┌──────────────┐
  │  n-payment   │  ×             │    OpenX      │  │   Kinetic     │        │ HyperMove     │
  │  Delta-One   │  XRPL/RLUSD    │  FHE underwrite│ │  ETF-card     │        │  prime-broker │
  │  settlement  │  support/security│ securities    │  │               │        │  WebMCP       │
  └──────────────┴────────────────┘ └──────────────┘  └──────────────┘        └──────────────┘
     └───────────────────────────────────────────────────────────────┬──────────────────┘
                                                                     ▼
                                          n-payment + payment-skill + agentic x402
```

### Composition 1 — `n-payment` × Delta-One institutional class + hardened x402
- **Arch**: an agent settles a prime-broker total-return-swap lien by routing collateral through an `institutional` route on RLUSD; the client hardens manifest refresh (rate-limit + allow-list) against the Manifest-Flood advisory. One `fetchWithPayment()` call gets an institutional settlement guarantee.
- **Value**: captures an institutional paycheck every time Ripple/Delta One touches the treasury — a "first-and-only agentic settlement of prime-brokerage" composition claimable for BD.

### Composition 2 — `OpenX` × Delta-One collateral FHE underwriting
- **Arch**: borrowers submit encrypted prime-broker/equity collateral (fund/book records); OpenX's FHE analyst verifies backing inside a Phala TEE and emits a credit cert to the RLUSD/Delta-One credit pool on XRPL.
- **Value**: unlocks undercollateralized institutional working-capital lending without disclosing hedge-fund positions.

### Composition 3 — `HyperMove` × Mastercard NYC Hackathon Agentic lane + Dream-Cycle
- **Arch**: HyperMove's Dream-Cycle engine runs the Oct 2026 NYC hackathon Agentic track demo; Mastercard sponsorship turns the headline lane into corporate visibility with `prime.broker.quote` as the live settlement.
- **Value**: a corporate-recognized autonomous-settlement demonstration — reusable escalation hook for BD outreach.

## 3. Day-1 Implementation Roadmap (Next 48 Hours)

1. **`n-payment`** — add `src/xrpl/institutional.ts` (`XrplInstitutionalRoute`) + manifest-hardening config; export `xrpl_institutional_*` tools.
2. **`HyperMove`** — add `prime.broker.quote` schema + Mastercard-hackathon demo mode to the WebMCP catalog.
3. **`n-payment` security patch** — manifest-fetch allow-list + rate-limit against the advisory (`manifest-fetch.ts`).

## 4. Locked Sentence

"Fri Aug 28: Ripple Prime's Delta-One prime brokerage (total-return swaps on US equities/indexes/digital assets) and Mastercard's sponsorship of the NYC XRPL Hackathon give the workspace an institutional-collateral + corporate-agentic lane to lock a **first-and-only "agentic settlement of institutional prime-brokerage"** claim in n-payment, with HyperMove prime-broker WebMCP methods and OpenX FHE securities underwriting riding the same rally — while the XRPL Manifest-Flood advisory forces a same-week hardening patch across n-payment/agent-payment, and XRP spot-ETF cumulative flow past $1.57B holds the $1.40 support floor for the whole product stack."