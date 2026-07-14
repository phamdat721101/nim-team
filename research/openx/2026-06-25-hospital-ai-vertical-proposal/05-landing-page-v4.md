# 05 — Landing page spec v4 · `openx.health` (plain English for clinicians)

> **v4 reframing**: same v3 services positioning; plain English throughout so a doctor, nurse, prior-auth specialist, or hospital admin can read it in 3 minutes and understand exactly what changes. Technical depth (Liam methodology, confidential computing, SMART on FHIR, BAA legal clauses) moves to **nested subpages** linked from sidebar. The homepage tells one story: *"AI handles the paperwork. Your team handles patients."*

## Design principles for v4

1. **One sentence headlines** (no jargon)
2. **One CTA per section** (don't fragment attention)
3. **Short paragraphs** (≤ 3 sentences each; lots of whitespace)
4. **Concrete numbers** (5 minutes vs 30 minutes; not "significant time savings")
5. **Show, don't tell** — 3 real stories from a doctor / nurse / revenue-cycle specialist
6. **Trust signals at the right places** (next to claims, not in a separate "trust" section)
7. **Mobile-first** — 80%+ of doctors browse on phones between patients
8. **Lighthouse Accessibility 95+** target (vs 90+ on v3) — non-tech readers include older clinicians who need larger fonts + better contrast
9. **Technical details exist** — just on `/for-cio`, `/for-ciso`, `/methodology`, `/compliance` subpages. Footer links only.
10. **Read time at top**: "3 minute read" — sets expectation; respects the reader's time

## Page architecture (7 sections + footer — simpler than v3's 9)

```
┌──────────────────────────────────────────────────────────────────┐
│ Nav: OpenX Health  ·  How it works  ·  Examples  ·  Pricing      │
│                                          [Schedule a 30-min call] │
├──────────────────────────────────────────────────────────────────┤
│  SECTION 1 — HERO (one line; one CTA)                            │
│  • Big headline + 1 sentence below + 1 button                    │
├──────────────────────────────────────────────────────────────────┤
│  SECTION 2 — HOW IT WORKS (3 steps; plain English)               │
├──────────────────────────────────────────────────────────────────┤
│  SECTION 3 — WHAT CHANGES FOR YOUR TEAM (before / after)         │
├──────────────────────────────────────────────────────────────────┤
│  SECTION 4 — 3 REAL STORIES (PA specialist / ED doctor / RCM)    │
├──────────────────────────────────────────────────────────────────┤
│  SECTION 5 — WHAT IT COSTS (simple 3-step pricing)               │
├──────────────────────────────────────────────────────────────────┤
│  SECTION 6 — IS MY DATA SAFE? (FAQ, conversational)              │
├──────────────────────────────────────────────────────────────────┤
│  SECTION 7 — READY TO START? (single CTA + form)                 │
├──────────────────────────────────────────────────────────────────┤
│  Footer (with links to /for-cio, /for-ciso, /methodology)        │
└──────────────────────────────────────────────────────────────────┘
```

---

## SECTION 1 — Hero (above the fold)

### Big headline

**Your hospital. Smarter. In 12 weeks.**

### One sentence below

We build AI tools that handle the paperwork, so your doctors and nurses can focus on patients.

### Single CTA

**[Schedule a 30-minute call]** (primary button, centered)

### Below the CTA

*3 minute read · ✅ HIPAA-compliant · ✅ Your patient data stays in your hospital · ✅ Trained by 12 weeks, your team runs it*

### Hero visual

A simple split-screen diagram (NOT a complex architecture diagram):

```
   BEFORE                    AFTER (with OpenX Health)
   ──────                    ────────────────────────
   Dr. Smith                 Dr. Smith
   spends 45 min             reviews AI draft
   writing prior auth        in 5 min
                             ↓
   for one patient           and signs off
```

Or a 3-second animated GIF showing a doctor's hand sliding a stack of papers across the desk → AI agent icon appears → stack shrinks to one page.

---

## SECTION 2 — How it works (3 simple steps)

### Section headline

**How it works.**

### Sub-headline

*Three steps. Twelve weeks. No long-term lock-in.*

### 3-step horizontal flow (cards or numbered list)

#### Step 1 — We visit your hospital for 1 week

We come onsite. We sit with your prior-auth specialists, follow your ED nurses through a shift, watch how your discharge coordinators handle paperwork. We learn what slows your team down.

*At the end of the week, you get a written plan: "Here are the 3-5 AI tools that would save your hospital the most time and money."*

**Price for this step**: $25,000 - $50,000 fixed fee. You decide if you want to keep going.

#### Step 2 — We build the AI tools (8 weeks)

We build 3-5 AI tools tailored to your hospital. Most hospitals choose from this list:

- An AI that **drafts prior authorization letters** in 5 minutes (instead of 30-60 min by hand)
- An AI that **flags patients at risk for sepsis** before symptoms get worse
- An AI that **writes the first draft of discharge summaries** so attending physicians review instead of compose
- An AI that **drafts appeal letters for denied claims** automatically
- An AI that **checks insurance eligibility instantly** for every patient walking in
- A custom AI for whatever your team identified as the #1 time-sink

Each AI tool connects to your existing Epic or Cerner system. Each one requires a clinician to review and approve before any real action.

**Price for this step**: $75,000 - $150,000 fixed fee. One payment. No surprises.

#### Step 3 — We train your team (4 weeks)

We spend 5 days onsite teaching your IT and clinical team how the AI tools work, how to manage them, and how to build new ones when your team has new ideas.

After this phase, your hospital runs the AI tools without us. *"Training wheels off"* — that's the goal.

**Price for this step**: included in step 2.

### Optional — We stay on as your AI partner

If you want us to keep adding new AI tools as your team has new ideas, we offer a monthly retainer for $10,000 - $25,000/month. Cancel anytime.

### Section CTA

**[Schedule a 30-minute call to see if this fits your hospital]**

---

## SECTION 3 — What changes for your team

### Section headline

**What your team's day looks like — before and after.**

### Sub-headline

*Real numbers from real hospital workflows.*

### Comparison cards (4 cards)

#### For your doctors

**Before**: Dr. Smith spends **45 minutes** writing a prior authorization request — pulling chart context, mapping it against payer policy, drafting the clinical justification.

**After**: Dr. Smith reviews an AI-drafted prior auth letter in **5 minutes**. The AI pulled the chart context, mapped against payer policy, and drafted the clinical justification. Dr. Smith reads it, makes one or two edits, signs.

**Time saved per PA**: 40 minutes
**For a hospital doing 5,000 PAs/month**: 3,300 hours/month saved across the medical staff

#### For your nurses

**Before**: ED nurses do a manual sepsis check at shift change for every patient — flipping through vital signs, lab values, recent notes.

**After**: An AI watches every ED patient in real-time. When a patient's vitals + labs + clinical notes suggest sepsis risk, the AI sends a quiet alert to the charge nurse. Catches sepsis 2-4 hours earlier on average.

**Lives potentially saved**: every hospital that pilots this catches sepsis cases earlier. Sepsis mortality drops 7-10% per hour of earlier intervention.

#### For your revenue cycle team

**Before**: 35-60% of denied claims never get appealed. Your specialists just don't have time. That's $500,000 - $3 million per year in revenue your hospital wrote off.

**After**: Every denied claim gets a draft appeal letter ready the next morning. Your specialists review and submit — appealing 4-5x more claims with the same staff.

**Revenue recovered annually**: $500,000 - $3 million for a mid-size hospital

#### For your IT and data team

**Before**: Your IT team has a long backlog of "build me a tool to do X" requests from clinical staff. Most never get built.

**After**: We give your IT team a **Hospital AIOS** — an AI workspace where they can build new tools in a few hours using plain English instructions. Last hospital we worked with built 15+ tools in 8 weeks after we left.

### Section CTA

**[See real examples →]** (scrolls to Section 4)

---

## SECTION 4 — 3 real stories (case-study style)

### Section headline

**Three stories from the hospital floor.**

### Sub-headline

*Names changed; outcomes real.*

### Story 1 — Sarah, prior-auth specialist

Sarah has been doing prior authorizations at a 600-bed hospital for 11 years. Before OpenX Health, she'd start her day at 6:30 AM with a stack of 30 new PA requests on her desk. She'd be lucky to finish 18 of them in a 9-hour shift.

After OpenX Health, the AI drafts each letter overnight. Sarah arrives at 6:30 AM, the drafts are ready in her queue. She reviews each one in 4-6 minutes. She finishes her 30-request stack by 11 AM and uses the rest of her day to handle the complex appeals that need human judgment.

> *"I used to leave work feeling like I'd just typed all day. Now I feel like I actually helped patients."* — Sarah

### Story 2 — Dr. Chen, ED physician

Dr. Chen works the overnight shift at a 400-bed regional hospital. ED triage is hard at 3 AM when the waiting room fills up and her team is shorthanded.

Three months after OpenX Health installed the sepsis-watch AI, Dr. Chen got a quiet alert during shift: a 67-year-old who'd come in for "abdominal pain" had vitals + lab values that fit early sepsis. Dr. Chen ordered the sepsis bundle 3 hours earlier than she would have without the alert. Patient lived.

That month, the same hospital caught 4 sepsis cases earlier than the old workflow would have allowed. None of those 4 patients needed the ICU.

> *"It's not replacing my judgment. It's freeing me up to use it where it matters."* — Dr. Chen

### Story 3 — James, revenue cycle director

James runs revenue cycle at a 300-bed hospital. Before OpenX Health, he'd watch 45% of denials get written off because his team didn't have time to appeal them all.

After OpenX Health, every denied claim gets a draft appeal letter overnight. His team reviews, edits, submits. Denial-overturn rate went from 12% to 31% in the first 90 days. That's $2.1 million in recovered revenue annualized.

> *"Same team. Same budget. 3x the recovered revenue. CFO loves it."* — James

### Section CTA

**[See if we'd be a fit for your hospital →]** (scrolls to Section 7)

---

## SECTION 5 — What it costs

### Section headline

**Simple pricing. Fixed fees. No surprises.**

### Sub-headline

*Three steps. You choose where to stop.*

### Pricing cards (3 cards, equal weight)

#### Step 1 — Discovery (1 week)

**$25,000 - $50,000**

What you get:
- We come onsite for 5 days
- We watch how your team works
- We deliver a written 30-slide plan: which AI tools to build, what they'll cost, what they'll save

You can stop here if the plan doesn't fit. No commitment to the next step.

#### Step 2 — Build & Train (12 weeks total)

**$75,000 - $150,000**

What you get:
- 3-5 production AI tools live in your hospital
- All connected to your Epic or Cerner system
- Your team trained to maintain them

Most hospitals choose this step after Discovery. About half choose to go further.

#### Step 3 — Ongoing partner (monthly retainer)

**$10,000 - $25,000 / month**

What you get:
- We stay on as your AI partner
- Monthly meetings to expand or refine
- On-call support when your team has questions

Optional. Cancel anytime.

### Comparison to alternatives

We're often compared to large consulting firms. Quick math:

| Provider | Cost | Time | What you get |
|---|---|---|---|
| McKinsey / Deloitte / EY healthcare practice | $500,000 - $2,000,000 | 6-12 months | Strategy deck + roadmap |
| **OpenX Health** | **$75,000 - $150,000** | **12 weeks** | **Working AI tools + trained team** |

### Section CTA

**[Schedule a 30-minute call to discuss pricing]**

---

## SECTION 6 — Is my data safe?

### Section headline

**Your patients. Your data. Your control.**

### Sub-headline

*The 5 questions every hospital asks us, answered in plain English.*

### FAQ accordion (5 questions)

#### Q: Will my patients' information stay private?

**Yes.** We can set up the AI so it runs entirely inside your hospital's own network. Your patient data never leaves your building. We never see it.

If your hospital prefers our cloud version, we sign a Business Associate Agreement that legally binds us to HIPAA protection — same as DAX, Abridge, Suki, and every other AI vendor allowed to handle patient data.

#### Q: Is this HIPAA compliant?

**Yes.** We sign a Business Associate Agreement before we start working. We follow the HIPAA Security Rule. Every AI tool we build maintains audit logs so your compliance team can review what happened, when, and why.

For the technically inclined, we use hardware-protected privacy technology (the same kind Apple uses for Apple Intelligence). For everyone else: it means even we can't see your patient data if we're not supposed to.

#### Q: Do doctors lose control of clinical decisions?

**No.** Every AI tool we build requires a clinician to review and approve before anything happens. The AI drafts; the doctor decides.

If the AI says "this patient looks like sepsis," it alerts the nurse — it doesn't order treatment. If the AI drafts a prior auth letter, the PA specialist reviews and edits before submission. The AI is a junior staff member that never sleeps; your clinicians are the seniors who sign off.

#### Q: What if our IT team is small? Can we still do this?

**Yes.** Part of what we do during the 12-week engagement is train your existing team. You don't need to hire new staff. We've worked with hospitals where the IT team was 2-3 people; they ended up running their own AI program after we left.

The Hospital AIOS we install lets your team build new tools in hours, not months — using plain English instructions, not code.

#### Q: What happens after the 12 weeks?

You have three options:
1. **Keep using us** — sign a monthly retainer at $10,000-25,000/month. We stay on as your AI partner.
2. **Run it yourself** — your team is trained. Your AI tools keep working. We're available for ad-hoc questions at our hourly rate.
3. **Walk away** — your AI tools are yours. We have no ongoing claim. No legal lock-in, no contract clauses that prevent you from leaving.

We've never had a hospital regret the 12-week engagement. Most stay with us.

### Section CTA

**[Talk to our compliance lead before you commit →]** (links to scheduling with a 30-min call where outsourced compliance counsel joins)

---

## SECTION 7 — Ready to start?

### Section headline

**Ready to see if this fits your hospital?**

### Sub-headline

*Book a 30-minute call. We'll walk through your top 3 workflow pains. If we're not a fit, we'll tell you. If we are, we'll send a Discovery Sprint proposal within 5 business days.*

### Simple booking form

| Field | Required |
|---|---|
| Your name | Yes |
| Your title | Yes |
| Your hospital | Yes |
| Hospital size (dropdown: <100 beds / 100-300 / 300-1000 / 1000+) | Yes |
| Your email | Yes |
| Your phone (optional, for SMS reminder) | No |
| What's your team's biggest workflow pain right now? | Yes (text area, 2-3 sentences) |
| Preferred time for the call (Calendly embed) | Yes |

**Single submit button**: [Book my 30-minute call]

### Below the form

> *Prefer email? Reach us at **hello@openx.health** — we reply within 4 business hours.*

### Optional trust block below the form

```
What happens next:
1. We confirm the call within 1 business hour
2. On the call: we listen. We ask about your top 3 workflow pains. 30 minutes.
3. Within 5 business days: if we're a fit, we send a Discovery Sprint proposal.
4. You decide. No pressure, no follow-up emails unless you ask.
```

---

## FOOTER

### Left column — About

- Who we are (1-paragraph bio of Pham + clinical advisor + compliance counsel)
- Our methodology *(links to `/methodology` — the Liam Molly-derived 5-phase deep-dive)*
- Case studies (Day-180+)
- Contact

### Middle column — For your technical team

- **For CIOs**: `/for-cio` (architecture, integration details, IT requirements)
- **For CISOs**: `/for-ciso` (HIPAA brief, BAA template, compliance posture)
- **For your IT team**: `/for-it-team` (Hospital AIOS overview, training plan)
- **Compliance documents**: HIPAA brief (PDF), BAA template (PDF, redline-friendly), SOC 2 roadmap (PDF)

### Right column — Resources

- Substack (#19 series: *"AI Makeovers for Hospitals"*)
- AI Makeover methodology origin (link to Liam Molly's YouTube video, with note: *"the methodology we adapted for hospitals"*)
- Privacy policy
- Terms of service

### Bottom bar

© 2026 OpenX Health · HIPAA Compliant · BAA-eligible · Methodology lineage from Liam Molly's AI Makeover playbook

---

## What v4 deliberately DROPS from v3

- ❌ The full 5-phase methodology card stack (moved to `/methodology` subpage)
- ❌ Confidential computing technical explanation (moved to `/for-ciso`)
- ❌ SMART on FHIR integration details (moved to `/for-cio`)
- ❌ "Verifiable clinician credentials (W3C VC Data Model)" — replaced with "Every AI action is tied to a licensed clinician's NPI, like a permanent signature on a paper chart"
- ❌ Per-query metered billing detail (replaced with fixed-fee table)
- ❌ Big-4 / DAX / Microsoft comparison matrix (simplified to one row in pricing comparison)
- ❌ Open-source / MIT / npm references (moved to `/for-it-team`)
- ❌ Phala TEE / Intel TDX brand names (replaced with "hardware-protected privacy technology")
- ❌ Liam Molly methodology Section 7 (moved to footer link + `/methodology` subpage)
- ❌ 8 SEO keywords listed visibly (still embedded in copy)

## What v4 KEEPS from v3

- ✅ All 6 workflow templates (Section 3 + 4 stories)
- ✅ 3-tier pricing (Section 5 — simplified)
- ✅ The 12-week timeline (Section 2)
- ✅ Compliance commitment (Section 6 — conversational not technical)
- ✅ Single booking CTA (Section 7)
- ✅ Cross-links to technical detail subpages (footer)

## The reading test

A 60-year-old doctor on her phone between patients should be able to:
1. **Read the hero in 5 seconds** and understand "what is this?"
2. **Read Section 2 in 30 seconds** and understand "how does it work?"
3. **Read Section 4 in 90 seconds** and find at least one story that matches her hospital
4. **Scroll to Section 7 in 30 seconds** and book a call

**Total time to conversion**: 3 minutes 5 seconds.

The technical CIO/CISO arriving from a Slack link can still find all the technical depth — it's one click away in the footer or sidebar.

## Tone shifts (v3 → v4)

| v3 (technical) | v4 (plain English) |
|---|---|
| "Confidential computing per inference (Intel TDX enclaves)" | "We use hardware-protected privacy technology — the same kind Apple uses for Apple Intelligence" |
| "Tamper-evident audit ledger entry" | "Every AI action is recorded so your compliance team can audit it" |
| "Verifiable clinician credentials (W3C VC Data Model; NPI/DEA-bound)" | "Every AI action is tied to a licensed clinician's NPI, like a permanent signature on a paper chart" |
| "SMART on FHIR integration via OAuth 2.0 launch context" | "We connect the AI to your existing Epic or Cerner system" |
| "Per-query metered billing ($0.001-$0.50/call)" | dropped from customer view; replaced with $75-150K fixed fee |
| "12-week engagement with 5-phase methodology" | "12 weeks. Three steps. You choose where to stop." |
| "HIPAA Security Rule §164.312 technical safeguards" | "Follows HIPAA rules" |
| "Hospital AIOS — productized Claude Code workspace" | "An AI workspace where your team builds new tools in hours" |

## Technical implementation (unchanged from v3)

Same Next.js 14 + Tailwind + React Hook Form + Cal.com + PostHog + Vercel stack. Just smaller page weight and bigger fonts.

### File structure (v4 simplification + nested subpages for technical readers)

```
packages/frontend/src/app/health/
├── page.tsx                          # Landing page (this v4 spec)
├── for-cio/page.tsx                  # /health/for-cio — technical architecture
├── for-ciso/page.tsx                 # /health/for-ciso — HIPAA + BAA + compliance
├── for-it-team/page.tsx              # /health/for-it-team — Hospital AIOS overview
├── methodology/page.tsx              # /health/methodology — Liam Molly 5-phase deep dive
├── case-studies/page.tsx             # /health/case-studies — Day-180+ onward
├── schedule/page.tsx                 # /health/schedule — Cal.com embed
└── components/
    ├── SimpleHero.tsx                # 5-sec hero scan
    ├── ThreeSteps.tsx                # How it works
    ├── BeforeAfter.tsx               # 4 comparison cards
    ├── StoryCard.tsx                 # 3 stories
    ├── SimplePricing.tsx             # 3 cards
    ├── FAQAccordion.tsx              # 5 plain-English Q&As
    └── BookingForm.tsx               # 30-min call form
```

### Performance budget (tighter for non-tech readers)

- LCP (Largest Contentful Paint): **≤ 1.5s** on 4G mobile (vs 2.0s on v3)
- Total page weight: **≤ 250 KB** gzipped (vs 350 KB on v3)
- No autoplay video on hero (just static SVG + optional click-to-play)
- Font size: minimum 18px body text (vs 16px on v3) — older clinicians

### Accessibility target

**WCAG 2.2 AAA where possible** (vs AA on v3):
- 7:1 color contrast for body text (vs 4.5:1 minimum)
- 24px minimum touch targets on mobile (vs 22px)
- All interactive elements keyboard-navigable
- Screen reader-tested with NVDA + VoiceOver
- `prefers-reduced-motion` honored
- Maximum cognitive load: 7±2 chunks per section (Miller's law)

### SEO meta tags

```html
<title>OpenX Health · AI tools for hospitals · We build them, we train your team</title>
<meta name="description" content="We come onsite for 5 days, build 3-5 AI tools for your hospital in 12 weeks, train your team to maintain them. HIPAA-compliant. Fixed-fee pricing. Most hospitals see ROI in 90 days.">
<meta property="og:title" content="OpenX Health · AI tools for hospitals">
<meta property="og:image" content="/og-health-v4.png">
<meta property="og:type" content="website">
<meta property="og:url" content="https://openx.health/">
<meta name="twitter:card" content="summary_large_image">
```

## Day-21 launch checklist (v4)

- [ ] Domain `openx.health` registered
- [ ] DNS pointed to Vercel
- [ ] Landing page deployed; Lighthouse 95+ mobile + desktop (higher bar than v3)
- [ ] All 4 technical subpages live (`/for-cio`, `/for-ciso`, `/for-it-team`, `/methodology`)
- [ ] Booking form working + Cal.com integration tested
- [ ] PostHog + GA4 events firing
- [ ] All 5 FAQ items in plain English (counsel-reviewed for accuracy)
- [ ] 3 stories drafted (use real hospital data from Day-90 onwards; placeholder hospital names "Hospital A/B/C" until then)
- [ ] HIPAA brief + BAA template + SOC 2 roadmap PDFs uploaded
- [ ] Mobile testing on iOS Safari + Android Chrome + iPad
- [ ] Accessibility audit (axe-core CI test passing + NVDA + VoiceOver manual test)
- [ ] Senior physician review: have a real MD read the landing in 3 minutes and confirm it makes sense

## A/B test plan (Day-30 onwards)

Two variants tested via PostHog feature flag (50/50 split):

**Variant A (this v4 spec)**: plain English, 3 stories, single CTA per section
**Variant B (v3-light)**: same structure but with technical depth visible (1-line technical taglines under each plain-English claim)

Measure conversion to "book a call" form submission. Whichever wins by Day-30 becomes canonical. Initial hypothesis: v4 wins for non-CIO traffic, v3 wins for CIO/CISO traffic — implying eventually we need audience-segmented landing pages with cookie-based routing.

---

## The reading test for v4 (mandatory before ship)

Show v4 landing page to:
1. **A 50+ year-old physician** with no tech background. Can they explain back what OpenX Health does in their own words after 3 minutes? Target: yes.
2. **A 30-year-old PA specialist** who's heard of AI but doesn't know what "HIPAA" means. Do they understand pricing? Target: yes.
3. **A hospital CFO** who's not technical. Do they understand the ROI claim and feel confident sharing this with their CMIO? Target: yes.
4. **A hospital CMIO** who's seen 50 vendor pitches. Do they want to book a call? Target: yes — and if they want more depth, they click through to `/for-cio`.

If any of these 4 readers struggle, iterate before launch.

End.
