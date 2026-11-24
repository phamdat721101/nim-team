# Lead Capture, CRM Dispatch & Inspection Booking Architecture

> **Session:** `research/a-plus-roofing/2026-08-29-premium-digital-sales-platform-and-instant-estimator-prd/`  
> **Artifact:** `03-lead-capture-crm-dispatch-and-booking-architecture.md`  
> **Status:** Production Ready  

---

## 1. End-to-End Lead Ingestion & Real-Time Dispatch Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Homeowner
    participant Frontend as Estimator Modal
    participant Backend as Next.js API (/api/leads/submit)
    participant DB as PostgreSQL (Supabase)
    participant Twilio as Twilio SMS API
    participant Email as SendGrid / Resend API
    participant CRM as CRM Webhook (HubSpot/GHL/Roofr)
    actor Sales as A Plus Sales Team

    Customer->>Frontend: Enters Name, Phone, Email & Timeline
    Frontend->>Backend: POST /api/leads/submit (Payload + UTM)
    Backend->>DB: Atomic INSERT into leads & estimates tables
    Backend-->>Frontend: Returns Estimate Ranges (Instant Response)
    
    par Async Dispatch (< 5 seconds)
        Backend->>Twilio: Send SMS to Sales Rep Phone (+18327389630)
        Twilio-->>Sales: "🚨 NEW LEAD: John Doe | 32 Sq | Est: $14.8k-$17.2k"
    and
        Backend->>Email: Send HTML Estimate PDF to Customer & Sales
    and
        Backend->>CRM: HTTP POST JSON Webhook (with retry queue)
    end
```

---

## 2. Notification Payloads & Templates

### 2.1 SMS Alert to Sales Dispatch
- **Target:** `+18327389630`
- **Latency Target:** $<5\text{ seconds}$ from lead submission.
- **Message Content:**
  ```text
  🚨 NEW HIGH-INTENT ROOF LEAD!
  Name: Michael Sterling
  Phone: (832) 555-0199
  Address: 9999 Bellaire Blvd, Houston, TX 77036
  Roof: 32.8 Squares (6/12 Pitch)
  Est: $14.9k - $17.3k (Better Tier)
  Timeline: Urgent / Immediate
  Action: Call lead immediately at (832) 555-0199
  ```

### 2.2 CRM Webhook Contract
- **HTTP Method:** `POST`
- **Security:** Signed HMAC-SHA256 in `X-Aplus-Signature` header.
- **Payload Schema:**
  ```json
  {
    "event": "lead.estimate_completed",
    "timestamp": "2026-08-29T11:00:00Z",
    "leadId": "lead_9a8b7c6d5e4f",
    "contact": {
      "name": "Michael Sterling",
      "phone": "+18325550199",
      "email": "m.sterling@example.com"
    },
    "property": {
      "address": "9999 Bellaire Blvd",
      "city": "Houston",
      "state": "TX",
      "zip": "77036",
      "roofSquares": 32.8,
      "pitch": "6/12",
      "stories": 1
    },
    "estimate": {
      "selectedTier": "BETTER_RECOMMENDED",
      "estimatedRange": "$14,900 - $17,300",
      "goodRange": "$12,800 - $14,500",
      "betterRange": "$14,900 - $17,300",
      "bestRange": "$18,400 - $21,800"
    },
    "marketing": {
      "utmSource": "google_ads",
      "utmCampaign": "houston_storm_hail"
    }
  }
  ```

---

## 3. Integrated Inspection Booking System

1. **Embedded Calendar Engine:** Integrates a seamless date/time slot picker directly beneath the 3-tier price cards.
2. **Buffer Rules:** Minimum 4-hour advance booking, maximum 14-day scheduling window.
3. **Automated Reminders:**
   - Immediate SMS & Email confirmation upon booking.
   - 24-Hour pre-appointment SMS reminder with assigned inspector details.
   - 2-Hour pre-arrival SMS notice.
4. **Two-Way Sync:** Automatically syncs appointments with Google Calendar and creates an updated activity record in the CRM.
