# Instant Roof Estimator & Dynamic Pricing Engine Specification

> **Session:** `research/a-plus-roofing/2026-08-29-premium-digital-sales-platform-and-instant-estimator-prd/`  
> **Artifact:** `02-instant-roof-estimator-and-pricing-engine-spec.md`  
> **Status:** Production Ready  

---

## 1. Estimator Flow & Architectural Logic

The Instant Estimator executes a 4-step progressive disclosure funnel designed to capture leads within 60 seconds:

```
[ Step 1: Address Input ]
        │  (Google Places Autocomplete)
        ▼
[ Step 2: Property Analysis ]
        │  (Google Solar API buildingInsights -> Area, Pitch, Segments)
        ▼
[ Step 3: Project Type & Story Selector ]
        │  (Full Replacement, 1-Story vs 2-Story, Preferred Shingle)
        ▼
[ Step 4: Lead Contact Gate ]
        │  (Name, Phone, Email, Timeline) -> Dispatches to CRM & SMS
        ▼
[ Step 5: 3-Tier Price Range Reveal + Inspection Booking ]
           • Good: Standard System ($12.5k - $14.5k)
           • Better: Recommended / Class 3 ($14.8k - $17.2k) [POPULAR]
           • Best: Premium / Class 4 Impact ($18.5k - $22.0k)
           • [ Schedule Free On-Site Inspection ] Button
```

---

## 2. Mathematical Models & Pricing Formulas

### 2.1 Standard Roofing Measurement
- In US residential construction, roof area is quantified in **Roofing Squares**:
  $$1\text{ Roofing Square} = 100\text{ sq ft} = 9.29\text{ m}^2$$

### 2.2 Segment Summation & Waste Surcharge
Given $n$ roof planes extracted from Google Solar API:
1. **Total Surface Area in Square Feet:**
   $$A_{\text{sqft}} = \sum_{i=1}^{n} (\text{area\_m2}_i \times 10.7639)$$
2. **Gross Squares Including Waste Factor ($W$):**
   $$S = \left\lceil \frac{A_{\text{sqft}} \times W}{100} \right\rceil \quad \text{where } W = 1.15 \text{ (15\% standard waste)}$$

### 2.3 Fallback Geometry Formula
When Google Solar API coverage is unavailable for a given address:
$$S_{\text{fallback}} = \left\lceil \frac{A_{\text{living}} \times 1.10_{\text{overhang}} \times 1.15_{\text{pitch}} \times 1.15_{\text{waste}}}{100 \times \text{stories}} \right\rceil$$

### 2.4 Tier Cost Calculation Formula

$$\text{Base}(T) = S \times \left( C_{\text{material}}(T) + C_{\text{labor}} + C_{\text{tearoff}} + C_{\text{pitch}}(P) + C_{\text{complexity}} \right) \times M_{\text{story}}$$

$$\text{Price}_{\text{Low}}(T) = \max\left( \$5000, \text{Round}_{100}\left(\text{Base}(T) \times (1 - \delta_{\text{low}})\right) \right)$$
$$\text{Price}_{\text{High}}(T) = \max\left( \$6000, \text{Round}_{100}\left(\text{Base}(T) \times (1 + \delta_{\text{high}})\right) \right)$$

- **Tier Rates:**
  - **Good:** `$395/sq` base rate, 10-year workmanship warranty.
  - **Better (Recommended):** `$455/sq` base rate, 15-year workmanship warranty, Class 3 impact, 130 MPH wind resistance.
  - **Best (Premium IR):** `$560/sq` base rate, 25-year workmanship warranty, Class 4 impact resistance, insurance discount eligible.
- **Pitch Surcharges:**
  - Standard ($4/12 - 6/12$): `+$0/sq`
  - Moderate ($7/12 - 8/12$): `+$15/sq`
  - Steep ($9/12 - 11/12$): `+$35/sq`
  - Extreme ($12/12+$): `+$60/sq`
- **Story Multiplier:** 1-Story ($1.00\times$), 2-Story ($1.15\times$), 3-Story+ ($1.30\times$).

---

## 3. Dynamic Admin Configuration API & Schema

The business owner can modify all calculation constants directly via `/admin/pricing` without developer intervention. The configuration is stored as a validated JSON document in PostgreSQL:

```typescript
export interface PricingEngineConfig {
  version: string;
  minimumJobPrice: number; // e.g. 5000
  defaultWastePercentage: number; // e.g. 0.15
  lowRangeBufferPercentage: number; // e.g. 0.06
  highRangeBufferPercentage: number; // e.g. 0.08
  storyMultipliers: {
    oneStory: number;
    twoStory: number;
    threeStoryPlus: number;
  };
  pitchSurcharges: {
    flat_0_to_3: number;
    walkable_4_to_6: number;
    moderate_7_to_8: number;
    steep_9_to_11: number;
    extreme_12_plus: number;
  };
  tiers: {
    good: TierPricing;
    better: TierPricing;
    best: TierPricing;
  };
}
```

---

## 4. Legal Disclaimer Display

The interface displays a clear, prominent disclaimer under all price outputs:
> *"Notice: This is a preliminary, non-binding ballpark estimate generated using automated aerial and satellite property data. Final pricing is confirmed after an on-site inspection of actual measurements, roof decking condition, pitch complexity, and ventilation requirements."*
