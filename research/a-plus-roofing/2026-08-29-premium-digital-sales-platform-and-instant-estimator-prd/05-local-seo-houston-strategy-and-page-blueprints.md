# Local SEO Houston Strategy & Page Blueprints

> **Session:** `research/a-plus-roofing/2026-08-29-premium-digital-sales-platform-and-instant-estimator-prd/`  
> **Artifact:** `05-local-seo-houston-strategy-and-page-blueprints.md`  
> **Status:** Production Ready  

---

## 1. Houston Metro Hub-and-Spoke Local SEO Architecture

```mermaid
graph TD
    Hub[Service Areas Hub /service-areas]
    Hub --> C1[Houston /service-areas/houston]
    Hub --> C2[Katy /service-areas/katy]
    Hub --> C3[Sugar Land /service-areas/sugar-land]
    Hub --> C4[The Woodlands /service-areas/the-woodlands]
    Hub --> C5[Cypress /service-areas/cypress]
    Hub --> C6[Pearland /service-areas/pearland]
    Hub --> C7[Spring /service-areas/spring]
    Hub --> C8[Tomball /service-areas/tomball]
    Hub --> C9[Conroe /service-areas/conroe]
    Hub --> C10[Pasadena /service-areas/pasadena]
```

### 1.1 Programmatic City Landing Page Content Matrix
Each city page (`/service-areas/[city-slug]`) includes:
1. **Target Primary Keyword:** E.g., *"Premier Roofing Contractor in Katy, TX — Roof Replacement & Repair"*.
2. **Local Neighborhood Mentions:** Cinco Ranch, Grand Lakes, Elyson, Cane Island, Firethorne.
3. **Local Storm History Context:** References to recent Houston weather events (Hailstorms, Hurricane Beryl, Derecho wind damage).
4. **Geo-Targeted Project Gallery:** 3-5 completed roofs in that specific municipality.
5. **City-Specific FAQ Accordion with Schema Markup:** E.g., *"How much does a roof replacement cost in Katy, TX?"*.

---

## 2. JSON-LD Structured Data Schema

```json
{
  "@context": "https://schema.org",
  "@type": ["RoofingContractor", "HomeAndConstructionBusiness"],
  "@id": "https://aplusroofings.com/#contractor",
  "name": "A Plus Roofings & Construction",
  "url": "https://aplusroofings.com",
  "telephone": "+1-832-738-9630",
  "email": "office@aplusroofings.com",
  "slogan": "We Build to Last",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "9999 Bellaire Blvd, Suite 999",
    "addressLocality": "Houston",
    "addressRegion": "TX",
    "postalCode": "77036",
    "addressCountry": "US"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 29.7042,
    "longitude": -95.5562
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "reviewCount": "248",
    "bestRating": "5"
  }
}
```

---

## 3. Google Tag Manager & GA4 Conversion Event Matrix

| Event Name | Trigger Point | DataLayer Parameters Sent | Primary Business Value |
|---|---|---|---|
| `estimate_started` | User clicks address search input | `{ step: 1, method: "autocomplete" }` | Top-of-funnel engagement |
| `address_analyzed` | System returns roof geometry from Solar API | `{ address: "...", squares: 32.5, pitch: "6/12" }` | Property qualification |
| `contact_submitted` | User submits contact form on Step 3 | `{ lead_id: "...", customer_city: "Katy" }` | **Primary Lead Conversion** |
| `estimate_viewed` | 3-Tier pricing range is displayed | `{ tier_selected: "Better", est_value_mid: 16100 }` | High-value quote generated |
| `inspection_booked` | User picks date/time for free inspection | `{ booking_id: "...", appointment_date: "2026-09-02" }` | **Highest-Value Conversion** |
| `click_to_call` | User taps phone number in sticky header/footer | `{ location: "sticky_header", phone: "+18327389630" }` | Direct phone call lead |
