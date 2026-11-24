# Gstack System Architecture & Master PRD

> **Session:** `research/a-plus-roofing/2026-08-29-premium-digital-sales-platform-and-instant-estimator-prd/`  
> **Artifact:** `04-gstack-system-architecture-and-full-prd.md`  
> **Status:** Production Ready  

---

## 1. Product Master Header & Charter

| Attribute | Specification |
|---|---|
| **Product Name** | A Plus Roofings & Construction Digital Sales & Estimator Platform |
| **Target Version** | v1.0.0 (Production Release) |
| **Owner / Lead** | phamdat721101 (@nxNim9) |
| **Client** | A Plus Roofings & Construction (Houston, TX) |
| **Gstack Review Status** | **Approved / Delivery-Ready** |
| **Outsourcing Target** | `/Users/phamdat/out-source/a-plus/` |

### Charter Statement
Deliver a modern, high-converting, mobile-first web platform for A Plus Roofings & Construction featuring a sub-60s Google Solar-powered instant roof estimator, dynamic 3-tier Good/Better/Best pricing, real-time SMS/CRM lead dispatch, integrated free inspection booking, and zero-code owner pricing administration.

---

## 2. Technical Stack & Component Architecture

- **Frontend & App Framework:** Next.js 15 (App Router, Server Components, Server Actions, React 19).
- **Styling & UI Library:** Tailwind CSS v4, Framer Motion, shadcn/ui, Radix UI primitives, Lucide icons.
- **Database & Backend Persistence:** Supabase PostgreSQL 16 managed database with Prisma ORM.
- **Cache & Rate Limiting:** Upstash Redis for IP rate limiting and API response caching.
- **Third-Party APIs:**
  - Google Places Autocomplete API & Geocoding API.
  - Google Solar API (`buildingInsights` endpoint).
  - Twilio Programmable SMS.
  - SendGrid / Resend Transactional Email.
  - Outbound CRM Webhook (HubSpot, GoHighLevel, JobNimbus, Roofr).
  - Cal.com / Google Calendar API.
- **Hosting & Edge Infrastructure:** Vercel Edge Network + Cloudflare WAF & DNS.

---

## 3. Database Schema Overview

```prisma
model Lead {
  id                   String          @id @default(uuid())
  createdAt            DateTime        @default(now())
  status               LeadStatus      @default(NEW)
  customerName         String
  customerPhone        String
  customerEmail        String
  propertyAddress      String
  city                 String
  postalCode           String
  projectType          ProjectType     @default(ROOF_REPLACEMENT)
  timeline             TimelineOption  @default(IMMEDIATE_URGENT)
  preferredTier        PreferredTier?  @default(BETTER_RECOMMENDED)
  utmSource            String?
  utmCampaign          String?
  estimate             Estimate?
  booking              InspectionBooking?
}

model Estimate {
  id                   String          @id @default(uuid())
  leadId               String          @unique
  lead                 Lead            @relation(fields: [leadId], references: [id], onDelete: Cascade)
  roofSquares          Float
  roofPitchRatio       String
  goodLowPrice         Float
  goodHighPrice        Float
  betterLowPrice       Float
  betterHighPrice      Float
  bestLowPrice         Float
  bestHighPrice        Float
  pricingConfigSnapshot Json
}

model InspectionBooking {
  id                   String          @id @default(uuid())
  leadId               String          @unique
  lead                 Lead            @relation(fields: [leadId], references: [id], onDelete: Cascade)
  scheduledDate        DateTime
  timeSlot             String
  status               String          @default("CONFIRMED")
}
```

---

## 4. Acceptance Criteria & Definition of Done

1. **Sub-60s Estimator Execution:** Address input to 3-tier price display completes in $<60\text{s}$ on mobile 4G.
2. **Dynamic Admin Pricing Updates:** Changes made in `/admin/pricing` instantly reflect in frontend calculations without code rebuilds.
3. **Multi-Channel Notification Verification:** SMS and email alerts dispatched within $5\text{s}$ of lead creation.
4. **Inspection Booking Pipeline:** Direct date/time booking with automated confirmations and calendar sync.
5. **Mobile Core Web Vitals:** Google Lighthouse Mobile Score $\ge 90$, LCP $\le 1.8\text{s}$, CLS $\le 0.05$.
