# Build In! Payments Hackathon — Deep Dive

> Source: [blog.morph.network/build-in-payments-hackathon-build-what-moves-money/](https://blog.morph.network/build-in-payments-hackathon-build-what-moves-money/) (Andrew Azarias, 13 May 2026).

## Headline facts

| Field | Value |
|---|---|
| Name | **Build In! Payments** |
| Organizers | **Morph** + **Blockchain4Youth** + **DvCode Technologies Inc.** |
| Total prize pool | **$3,500 USDC** |
| Tracks | 5 (pick one) |
| Team size | 3–4 members |
| Focus geography | **Philippines + Southeast Asia** |
| AI tools allowed | Yes |
| Hashtags (required) | `#MorphBuildSprint` and `#MorphBuildPH` |
| Registration | [forms.gle/SPVXefmccjCBuZQU7](https://forms.gle/SPVXefmccjCBuZQU7) |

## Timeline

```
May 13  Blog post published
May 18  Opening kickoff
May 18 → 29   Build period
May 22  Video submissions due (per blog table — likely a typo or pre-checkpoint)
May 29  Build period ends ← TODAY (2026-05-29)
Jun 1–2 Technical review & judging
Jun 4   Onsite awarding ceremony (Venue TBA)
```

**Timing reality check:** Today is May 29, 2026. The blog table places "Video submissions due" on **May 22** *before* "Build period ends" on May 29 — that ordering is internally inconsistent. The most likely interpretation is one of:
- Video submission was a mid-sprint checkpoint, full project submission is at end of build period.
- The "May 22" is a typo for "May 29" or "Jun 1."

A team registering today should treat the active deadline as the build-period end (May 29 evening, local time PH/SEA) and confirm with the organizers via the registration form / Telegram.

## The five tracks

Each track maps to a real, unsolved problem. The winning project picks **one** and goes deep.

### Track 1 — Cross-Border Remittance
- **Problem:** OFW remittance fees, slow corridors, opaque FX.
- **Build target:** Payment app that cuts friction and fees for OFWs and international transfers.
- **PH/SEA fit:** Bullseye. The Philippines has ~2M OFWs; the World Bank tracks ~$36B in annual remittance inflows.

### Track 2 — SME Payments
- **Problem:** Small businesses get slow settlements and opaque fees from traditional payment rails.
- **Build target:** Merchant payment system with fast settlement and transparent fees on stablecoin rails.

### Track 3 — Payroll + B2B
- **Problem:** Payroll is broken by design — slow, expensive cross-border, schedule-locked.
- **Build target:** Payroll/treasury system with batch payouts and onchain accounting. "Programmable, borderless payday."

### Track 4 — FX Treasury
- **Problem:** Businesses lose money to FX volatility and middlemen.
- **Build target:** Treasury, conversion, or FX tooling for businesses using digital dollars.

### Track 5 — x402 Agentic Payments ⭐
- **Problem:** Agentic AI is shipping faster than the money layer behind it.
- **Build target:** AI-native or API-based **micropayment systems** with low-cost settlement.
- **Quote from blog:** *"Build the money layer the agentic internet is waiting for."*

This track is unique because:
- It's the only **infrastructure** track. The other four are end-user apps.
- It's the only track that maps directly to the **x402 standard** (Coinbase / Linux Foundation).
- It's the only track where Morph's **$0.003 tx cost** is the *core* product feature, not just a benefit.
- It explicitly invites **API + AI + micropayments**.

For any builder who already ships an x402 surface on Morph, Track 5 is the obvious lane.

## Submission requirements (mandatory)

Every team must deliver:

| Artifact | Spec |
|---|---|
| **Project Write-Up** | Max **200 words**. Cover problem, chosen Morph use case, features and APIs used, why it matters for PH/SEA. |
| **Public Demo URL** | Live demo or interactive prototype. **No logins, no paywalls.** |
| **Public Repository** | Required if no live demo. (For most serious teams: provide both.) |
| **Demo Video** | **Max 2 minutes**: 30s problem statement, 60s live product demo, 30s what's next. **1920×1080, 16:9.** Public on YouTube or X. |
| **Build Diary Posts** | **Minimum 3 public posts** during build period using `#MorphBuildSprint` and `#MorphBuildPH`. Required for **Community Choice eligibility**. |
| **Architecture Diagram** | *Optional but bonus-scored.* Tech architecture, smart-contract flow, or payment infra design. |

## Prize structure

| Prize | Amount | What it really is |
|---|---|---|
| **Grand Prize** | $1,200 USDC + **Morph ecosystem spotlight** + **accelerator intro call** | The real prize. The cash is incidental; the spotlight + accelerator door is the long-term value. |
| **Track Winner × 5** | $300 USDC each + Morph LinkedIn + X feature | Per-track winner. 5 of these total. |
| **Community Choice** | $400 USDC | The "organic amplification" prize. Only build-diary-complete teams eligible. |
| **Best B4Youth Team** | $400 USDC | For top student or under-25 team. Blockchain4Youth award. |
| **Total** | **$3,500 USDC** | |

The judges may also give bonus consideration to:
- Working integrations
- Deployment completeness
- Open-source quality
- Scalability potential

## Judging rubric (the scorecard)

| Criterion | Weight | What "max points" looks like |
|---|---|---|
| **Technical Execution** | **30%** | Clean code, real Morph integration, audit-grade contracts (or explicit testnet acknowledgment), fast & stable demo. |
| **Real-World Use Case** | **25%** | A specific user (named persona, PH/SEA-relevant) with a quantified pain. "OFWs in Manila losing 8% to fees on $200 monthly transfers" beats "users want cheap remittance." |
| **Product Design & UX** | **15%** | Web2-quality polish. <1 min onboarding. No seed-phrase UX. Mobile-friendly. |
| **Innovation** | **15%** | Either a new mechanism, a new combination of existing mechanisms, or a new UX gesture nobody has shipped. |
| **Demo Quality & Presentation** | **10%** | The 2-min video that wins is rehearsed, on-brand, and shows live mainnet/testnet calls. Not a deck walkthrough. |
| **Build-in-Public Participation** | **5%** | At least 3 posts. Better: daily build diary on X with screenshots and tx hashes. |

**Combined hard rule (read the weights carefully):** Technical (30) + Use case (25) = **55% of the score.** A team that ships great technical execution against a sharp real-world payment use case has the math against them locked in. The other 45% is polish + storytelling.

## Tooling and infra Morph provides

The blog post explicitly lists the technical resources:

| Resource | URL |
|---|---|
| Morph SDK | [docs.morph.network/docs/build-on-morph/sdk/globals/](https://docs.morph.network/docs/build-on-morph/sdk/globals/) |
| Testnet Faucet | [morph-rails-hoodi.morph.network/faucet](http://morph-rails-hoodi.morph.network/faucet) |
| Hoodi ETH Faucet | [QuickNode Hoodi Faucet](https://faucet.quicknode.com/ethereum/hoodi) |
| Morph Hoodi Bridge | [bridge-hoodi.morph.network](http://bridge-hoodi.morph.network/) |

Note: the testnet is **Hoodi** (Ethereum testnet name). The Morph testnet sits as an L2 on top of Hoodi.

The flow: get Hoodi ETH → bridge to Morph Hoodi → mint test asset → build.

## Rules at a glance

- Projects must be **built during the official hackathon period.**
- **Existing products are allowed only if significant new functionality is developed during the sprint.** (Critical for any team with an existing product like Kinetic — the ship must be clearly *new* this sprint.)
- Plagiarism / unauthorized code copying is disqualifying.
- AI-assisted development is allowed.
- Teams retain full ownership.
- Organizers may feature submitted content for promotional purposes with credit.
- Judges' decisions are final.

## What this hackathon is *really* asking for

Reading the structure as a whole, the unstated optimization function is:

> *"Show me a team that can ship a real payment product on Morph this fast, with this quality, against a real PH/SEA pain — because that's the team I want to fund through the $150M Payment Accelerator next."*

The hackathon is the **filter**. The accelerator is the **funnel.** A team that wins this hackathon is signaling: **we can ship, we can pick a real problem, we can do build-in-public, we can survive a 2-week sprint.** That's exactly the team Morph wants to give a check to.

## Strategic implications for a winning submission

1. **Pick one track. Go deep.** Spreading across two tracks signals indecision.
2. **Ship live on testnet at minimum, mainnet preferred.** "Coming soon" loses the technical-execution beat.
3. **Bake in BGB.** A submission that uses BGB alongside USDC scores higher on ecosystem alignment, even though the rubric doesn't say so explicitly.
4. **Pick a named PH/SEA persona.** "Maria, OFW nurse in Riyadh, sends $200/month home" beats "users."
5. **Polish the 2-min video.** It is the single artifact judges will rewatch. Treat it as your demo day pitch.
6. **Three build-diary posts is the floor; treat as 5–7 with progress shots.** Community Choice becomes plausible, and judges see the velocity.
7. **Frame the submission as Year 1 of an accelerator-fundable business**, not just a hackathon project. The grand prize awards an accelerator intro — show you're worth the call.
