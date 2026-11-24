# Session: A Plus Roofings & Construction Platform Redesign & Estimator PRD

> **Topic:** `research/a-plus-roofing/`  
> **Session Slug:** `2026-08-29-premium-digital-sales-platform-and-instant-estimator-prd`  
> **Status:** Completed & Gstack Verified  
> **Date:** 2026-08-29  

---

## Executive Takeaways

1. **Strategic Shift:** A Plus Roofings & Construction (`https://aplusroofings.com/`) is elevated from a static WordPress (Divi 4.5.1) brochure into a high-performance 24/7 Digital Sales Engine.
2. **Sub-60s Instant Estimator:** Integrates Google Maps Places Autocomplete and Google Solar API (`buildingInsights`) to calculate true roof area, slope pitch, and roofing squares with a robust fallback geometry formula.
3. **3-Tier Dynamic Pricing Matrix:** Delivers tailored ballpark price ranges across Good (Standard), Better (Recommended / Class 3), and Best (Impact-Resistant / Class 4) tiers with explicit preliminary/non-binding legal disclaimers.
4. **Instant Multi-Channel Lead Dispatch:** Automatically persists customer and property metrics to Supabase PostgreSQL and dispatches real-time alerts via Twilio SMS ($<5\text{s}$), SendGrid/Resend emails, and outbound CRM webhooks (HubSpot/GoHighLevel/JobNimbus/Roofr).
5. **Integrated Inspection Scheduling:** Embeds real-time slot selection for Free Onsite Inspections directly on the confirmation screen with two-way calendar sync.
6. **No-Code Admin Control:** Empowers the business owner to dynamically adjust $/square rates, pitch surcharges, story factors, and buffer percentages via `/admin/pricing` without developer assistance.
7. **Houston Local SEO Domination:** 10+ programmatic local landing pages (Houston, Katy, Sugar Land, The Woodlands, Cypress, Pearland, Spring, Tomball, Conroe, Pasadena) enriched with JSON-LD `RoofingContractor` schema and full GTM/GA4 UTM marketing attribution.

---

## File Inventory

| File | Content Description |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | High-level executive summary, conversion mechanics, and architecture highlights. |
| [`01-current-website-audit-and-benchmark-analysis.md`](./01-current-website-audit-and-benchmark-analysis.md) | Technical audit of legacy `aplusroofings.com` and deep comparative analysis against Serenity Roofing, Forte, Mr. Roof, Firehouse, and Northpoint. |
| [`02-instant-roof-estimator-and-pricing-engine-spec.md`](./02-instant-roof-estimator-and-pricing-engine-spec.md) | Mathematical formulas, Google Solar API segment processing, 3-tier pricing algorithms, and admin configuration JSON schema. |
| [`03-lead-capture-crm-dispatch-and-booking-architecture.md`](./03-lead-capture-crm-dispatch-and-booking-architecture.md) | Multi-channel dispatch engine, Twilio SMS payloads, SendGrid templates, CRM webhook contracts, and Cal.com inspection booking integration. |
| [`04-gstack-system-architecture-and-full-prd.md`](./04-gstack-system-architecture-and-full-prd.md) | Gstack Master PRD, Next.js 15 App Router architecture, Prisma PostgreSQL database schema, security isolation, and API route specs. |
| [`05-local-seo-houston-strategy-and-page-blueprints.md`](./05-local-seo-houston-strategy-and-page-blueprints.md) | Houston geo-targeting architecture, 17+ core page blueprints, Schema.org JSON-LD blueprints, and GTM/GA4 conversion tracking matrix. |

---

## Cross-References

- **Outsourcing Handover Package:** [`/Users/phamdat/out-source/a-plus/`](file:///Users/phamdat/out-source/a-plus/)
  - Master PRD: [`/Users/phamdat/out-source/a-plus/01-PRODUCT-REQUIREMENTS-DOCUMENT-PRD.md`](file:///Users/phamdat/out-source/a-plus/01-PRODUCT-REQUIREMENTS-DOCUMENT-PRD.md)
  - Estimator Engine: [`/Users/phamdat/out-source/a-plus/02-INSTANT-ROOF-ESTIMATOR-AND-PRICING-ENGINE.md`](file:///Users/phamdat/out-source/a-plus/02-INSTANT-ROOF-ESTIMATOR-AND-PRICING-ENGINE.md)
  - System Architecture & DB: [`/Users/phamdat/out-source/a-plus/03-SYSTEM-ARCHITECTURE-AND-DATABASE-SCHEMA.md`](file:///Users/phamdat/out-source/a-plus/03-SYSTEM-ARCHITECTURE-AND-DATABASE-SCHEMA.md)
  - UI/UX & Pages: [`/Users/phamdat/out-source/a-plus/04-UI-UX-DESIGN-SYSTEM-AND-PAGE-SPECIFICATIONS.md`](file:///Users/phamdat/out-source/a-plus/04-UI-UX-DESIGN-SYSTEM-AND-PAGE-SPECIFICATIONS.md)
  - Local SEO & Tracking: [`/Users/phamdat/out-source/a-plus/05-LOCAL-SEO-AND-CONVERSION-TRACKING-SPEC.md`](file:///Users/phamdat/out-source/a-plus/05-LOCAL-SEO-AND-CONVERSION-TRACKING-SPEC.md)
  - Handover Checklist: [`/Users/phamdat/out-source/a-plus/06-DEVELOPMENT-ROADMAP-AND-HANDOVER-CHECKLIST.md`](file:///Users/phamdat/out-source/a-plus/06-DEVELOPMENT-ROADMAP-AND-HANDOVER-CHECKLIST.md)

---

## Locked sentence

A Plus Roofings transforms from a passive WordPress brochure into an active 24/7 digital sales platform through a sub-60s Google Solar-powered instant roof estimator, dynamic 3-tier Good/Better/Best pricing, real-time SMS/CRM lead dispatch, and zero-code owner pricing administration.
