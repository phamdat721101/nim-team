# Executive TL;DR: A Plus Roofings Platform Redesign

> **Session:** `research/a-plus-roofing/2026-08-29-premium-digital-sales-platform-and-instant-estimator-prd/`  
> **Artifact:** `00-tldr.md`  
> **Status:** Production Ready  

---

## 1. Executive Summary

This session delivers the complete product specification, system architecture, mathematical estimation model, and outsourcing handover PRD for the comprehensive redesign of **A Plus Roofings & Construction** (`https://aplusroofings.com/`).

The project shifts the company from a static contractor brochure site to an **automated 24/7 Digital Sales Engine** centered on customer self-service, instant aerial price transparency, and rapid sales team lead response.

```mermaid
graph LR
    A[Homeowner Enters Address] -->|Google Solar API| B[Aerial Roof Analysis & Squares Calc]
    B -->|Select System Scope| C[Lead Capture: Name/Phone/Email]
    C -->|Dynamic Formula Engine| D[3-Tier Estimate: Good / Better / Best]
    D -->|Instant Booking Widget| E[Schedule Free Roof Inspection]
    C -->|Simultaneous Webhook & SMS| F[Sales Rep Alert in <5s]
```

---

## 2. Core Strategic Pillars

1. **Sub-60s Instant Estimator Funnel:** Homeowners enter their address, system pulls building footprint and pitch from Google Solar API, and calculates estimated roofing squares.
2. **3-Tier Price Range Presentation:** Displays Good (Standard 30-Yr Architectural), Better (High-Definition Class 3 / Recommended), and Best (Class 4 Impact Resistant / Metal) estimates with preliminary non-binding disclaimers.
3. **Automated Multi-Channel Lead Dispatch:** Persists customer records to Supabase PostgreSQL and dispatches instant SMS alerts to sales reps, SendGrid transactional emails, and outbound CRM webhooks.
4. **Instant Free Inspection Booking:** Directly books qualified on-site inspections into the company calendar.
5. **Zero-Code Admin Pricing Engine:** Allows ownership to modify $/square, pitch surcharges, material multipliers, and uncertainty tolerance percentages via a secure admin portal.
6. **Houston Local SEO Domination:** 10+ programmatic city landing pages (Houston, Katy, Sugar Land, The Woodlands, Cypress, Pearland, Spring, Tomball, Conroe, Pasadena) enriched with Schema.org JSON-LD structured data.

---

## 3. High-Level System Specifications

| Component | Target Technology | Key Capability |
|---|---|---|
| **Frontend Framework** | Next.js 15 App Router + React 19 | Server Components, sub-second route transitions, mobile-first design. |
| **Styling & Motion** | Tailwind CSS v4 + Framer Motion | Modern brutalist & glassmorphic styling, interactive sliders. |
| **Database & Auth** | Supabase PostgreSQL + NextAuth | Relational lead tracking, pricing history, secure role-based admin access. |
| **Aerial & Geodata** | Google Solar API + Google Places Autocomplete | Automated segment, pitch, and area calculation with fallback algorithm. |
| **SMS & Email Dispatch** | Twilio Programmable SMS + SendGrid / Resend | $<5\text{s}$ SMS alerts to sales team and branded customer confirmation emails. |
| **Hosting & Edge** | Vercel Edge Network + Cloudflare WAF | Global CDN, Upstash Redis rate limiting, Turnstile anti-bot protection. |

---

## 4. Key Metrics & Business Targets

- **Average Estimate Completion Time:** $<60\text{ seconds}$.
- **Visitor-to-Lead Conversion Rate:** Target $\ge 35\%$ from estimator starts.
- **Estimate-to-Inspection Booking Rate:** Target $\ge 25\%$.
- **Sales Rep Response Time:** Lead alerts received within $5\text{ seconds}$.
- **Mobile Lighthouse Performance:** Score $\ge 90$, LCP $\le 1.8\text{s}$, CLS $\le 0.05$.
