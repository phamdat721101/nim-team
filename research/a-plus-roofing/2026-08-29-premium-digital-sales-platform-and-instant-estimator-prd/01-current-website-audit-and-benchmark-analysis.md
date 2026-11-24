# Current Website Audit & Competitor Benchmark Analysis

> **Session:** `research/a-plus-roofing/2026-08-29-premium-digital-sales-platform-and-instant-estimator-prd/`  
> **Artifact:** `01-current-website-audit-and-benchmark-analysis.md`  
> **Status:** Production Ready  

---

## 1. Technical Audit of Current A Plus Roofings Website

- **Current URL:** `https://aplusroofings.com/`
- **Current CMS & Framework:** WordPress 6.x running Divi Theme (Divi v.4.5.1).
- **SEO & Plugin Stack:** Yoast SEO v19.12, basic WP Forms.

### 1.1 Structural Deficiencies & Missed Opportunities

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        LEGACY VS. TARGET STATE ARCHITECTURE GAP                        │
├────────────────────────────┬────────────────────────────┬──────────────────────────────┤
│ ❌ Legacy WordPress Site   │ ⚡ Impact on Revenue       │ ✅ Target Next.js 15 Engine  │
├────────────────────────────┼────────────────────────────┼──────────────────────────────┤
│ • Static contact form only │ • High drop-off (>85%)     │ • 60s Instant Roof Estimator │
│ • No online quote engine   │ • Zero pricing transparency│ • 3-Tier Good/Better/Best    │
│ • Bloated Divi CSS/JS (4MB)│ • Slow mobile load (>4.5s) │ • Sub-second Next.js LCP     │
│ • Manual phone callbacks   │ • Delayed lead response    │ • Instant Twilio SMS & CRM   │
│ • Generic static gallery   │ • Low brand authority      │ • 4K Drone & Split Sliders   │
│ • No self-service pricing  │ • Hardcoded contractor fee │ • Dynamic Admin Calc Engine  │
└────────────────────────────┴────────────────────────────┴──────────────────────────────┘
```

1. **Passive Lead Capture:** Homeowners are forced to fill out a generic "Contact Us" form and wait hours or days for a phone callback, causing high abandonment rates.
2. **Zero Ballpark Price Guidance:** Modern homeowners demand instant price transparency. Without a preliminary quote, prospective customers bounce to competitors offering instant calculators.
3. **No Integration with Aerial / Property APIs:** Does not leverage modern satellite building footprint and pitch data (Google Solar API, Roofr, EagleView).
4. **Performance & Mobile Lag:** Heavy Divi builder DOM bloat results in slow mobile loading speeds ($>4.5\text{s}$ LCP on mobile 4G), damaging Google search ranking and paid ad conversion rates.
5. **No Localized Suburban SEO:** Focus is generic Houston, missing high-value suburban service areas like Katy, Sugar Land, The Woodlands, Cypress, Pearland, and Spring.

---

## 2. In-Depth Competitor Benchmark Analysis

| Competitor | Strengths Identified | Weaknesses / Gaps | A Plus Strategy & Differentiation |
|---|---|---|---|
| **Serenity Roofing** (Houston, TX) | High-end branding, strong local trust badges, neighborhood project focus. | Lacks an interactive instant online quote calculator; relies on manual lead forms. | Build native Google Solar-powered instant calculator; provide 3-tier price breakdown immediately. |
| **Mr. Roof** | High-urgency CTAs ("Same Day Roof"), prominent warranty guarantees. | Clunky, dated 2010s desktop UI; rigid lead forms; aggressive phone-gate before showing any range. | Modern, mobile-first aesthetic with "We Build to Last" slogan; transparent 3-tier ranges with non-binding disclaimer. |
| **Firehouse Roofing** | Photo-documented inspection process, strong trust factors, veteran/firefighter brand story. | Slow estimate turnaround; requires physical rep visit before any preliminary range is provided. | Combine photo-documented inspection reporting with instant online aerial estimation for rapid pre-qualification. |
| **Forte Roofing & Northpoint Roofing** | Modern visual layout, video/drone hero headers, clear financing monthly breakdowns ("As low as $129/mo"). | Estimators are third-party embedded iframes that break brand cohesion and slow down mobile page performance. | Proprietary native React/Next.js estimator component matching site design with sub-second API calculations. |

---

## 3. Strategic Recommendations for A Plus Platform

1. **Position as a 24/7 Digital Sales Engine:** The website must actively quote, qualify, capture, and book customers even outside of normal business hours.
2. **Implement Dual High-Intent CTAs:** Every page header and sticky mobile bar must feature `[ Get Instant Roof Estimate ]` and `[ Schedule Free Inspection ]`.
3. **Showcase Real Proof:** Replace stock photos with authentic Houston project galleries, drone footage, customer video testimonials, and live Google Review integrations.
4. **Offer Interactive Value:** Integrate an interactive Financing Calculator ($0 down, 0% interest, low monthly payment tiers) and Before/After image comparison sliders.
