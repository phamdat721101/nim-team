# Deal-flow structure — 6-step framework for XRPL Japan DMs

This is the deal-flow framework applied to every DM in [`03-dm-templates.md`](./03-dm-templates.md). Every DM follows the same 6 steps, adapted per recipient tier.

## The 6 steps

```
1. HOOK           →  Why now + why them (2-3 sentences)
2. VALUE STACK    →  3 concrete value points for the recipient
3. OFFER          →  Specific deliverable (not just "let's chat")
4. PROOF          →  1-2 tangible credentials / traction points
5. ASK            →  Clear next step + specific time-box
6. FOLLOW-UP      →  Day 3 nudge + Day 7 alt-path + Day 14 warm-drop
```

**Length target**: 5-7 sentences per DM (X limit is 10K chars; LinkedIn 300 chars for connection request + 8K for InMail; email flexible). **Keep it short**.

## Step 1 — HOOK: why now + why them

The hook is where 60% of cold DMs die. If the first 2 sentences aren't obviously specific to the recipient, the rest doesn't matter.

**Formula**: `[Specific recent event or observation about the recipient] + [Why that matters for both of us right now]`

**Good hook (Tequ example)**:
> "I saw your XLS-30d AMM pinned tweet — the Feb 2025 rippled C++ merge was the clearest 'one developer changed XRPL without Ripple' example of 2025. I've been building the Vietnamese-language analogue over the last 30 days on n-payment + xrpl-builder + payment-skill."

**Bad hook** (generic):
> "Hi Tequ, I love your work on XRPL. I've been building on XRPL too and would love to connect."

## Step 2 — VALUE STACK: 3 concrete value points

3 points, not 5. Each point is 1 sentence. Each point is **specific** to the recipient's stated interests.

**Formula per point**: `[Concrete thing you built or observed] → [Why it matters to recipient]`

**Good value stack (AWAJ Hinza Asif example)**:
> "1. Just shipped a 30-line XRPL x402 RLUSD paid endpoint via T54 facilitator (Jun 21 tutorial, 2 on-chain proofs) — matches SBI Ripple Asia's Jul 7 prepaid-token direction.
> 2. OpenX Studio ships 30-second agent onboarding via one POST — Japanese Web3 Salon grant recipients could publish agents same-day.
> 3. HyperMove turns any web3 dApp agent-callable in 3 lines of HTML across 27 chains — the platform layer beneath OpenX marketplace listings."

## Step 3 — OFFER: specific deliverable

**This is the highest-leverage step**. Weak DMs stop at "let's chat." Strong DMs offer a specific deliverable up-front.

**Categories of offers** (pick 1 per DM):
- **Content offer**: "I'll draft a Japanese-language version of Tutorial 1 (Paid HTTP for Agents) and credit you as reviewer" (~2h Pham cost; high acceptance)
- **Demo offer**: "Give me 15 minutes on Zoom and I'll show a Japanese XRPL builder onboarding OpenX in <60 seconds live" (compact commitment; low friction)
- **Introduction offer**: "I can introduce you to Kevin/[contact removed] at APAC DAO HCMC for XRPL SEA cross-region collaboration" (bilateral value)
- **Partnership offer**: "Would AWAJ consider adding HyperMove + OpenX + n-payment SDK as recommended stack for Web3 Salon grant applicants?" (institutional; higher stakes)
- **Grant-alignment offer**: "Pham's stack is grant-recipient-ready for Ripple × Web3 Salon $200K program — would you consider a technical-stack recommendation?" (indirect institutional)

## Step 4 — PROOF: 1-2 credentials

**Recipient tier determines proof selection**:

| Tier | Best proof types |
|---|---|
| **T1 Institutional apex** (Kitao) | Ripple Insights citation · Mastercard AP4M partner list · Ripple full MiCA CASP · HyperMove × GOAT funded Jun 16 · n-payment v0.29.1 shipped Jun 21 |
| **T1 Institutional entry** (AWAJ Hinza Asif) | AWAJ × SBI Ripple Asia MoU alignment · Ripple × Web3 Salon $200K grant recipient-stack fit · Japanese Web3 Salon grant applicants curriculum |
| **T2 Technical credibility** (Tequ) | 2 on-chain XRPL testnet `tesSUCCESS` proofs from Jun 21 tutorial · 27 MCP tools in xrpl-builder · npm downloads of n-payment (~765/week) |
| **T2 Bridge** (Joel Mun) | XRPL SEA + APAC DAO 3K-member Vietnamese Community warm relationships · cross-workspace 06-13 XRPL APAC session · openx-builder-skill MIT shipped Jun 28 |
| **T2 Community volume** (XRPL Japan Assoc) | Public 2 on-chain proofs · openx.the-valley.xyz live surface · HyperMove verified live at 27 chains + 14 protocols |
| **T3 Grant-path** (Web3 Salon program) | 3 Substack tutorials (Jun 21 + Jul 1 + Jul 5) as curriculum · 7-kit training pipeline · verified 2 on-chain XRPL testnet proofs |

**Proof selection rule**: pick 1-2 proofs that **specifically match** what the recipient values. Overwhelming with proof = red flag.

## Step 5 — ASK: clear next step

**Formula**: `[Specific action] + [Specific time-box or medium]`

**Good ASKs**:
- "15-min call this Thu Jul 10 or Fri Jul 11 (attaching Calendly: [link])"
- "Reply if you'd like the 3-tutorial curriculum in Japanese-language format"
- "Warm intro to XRPL Japan Association would be huge if you have a channel"
- "Reply `yes` if HyperMove + OpenX as recommended Web3 Salon grant stack is worth a 20-min AWAJ team discussion"

**Bad ASKs**:
- "Let me know your thoughts" ❌ (too vague; no action)
- "Would love to hop on a call sometime" ❌ (no time-box)
- "Please share with your network if useful" ❌ (no reciprocal value)

## Step 6 — FOLLOW-UP: cadence

**Follow-up ladder** (encoded per DM):
- **Day 3**: soft nudge if no response — reference one *new* piece of info that surfaced (e.g., "Wed Jul 8 XRPL v3.2.0 crossed 55% validator adoption — related to the Substack pillar 4 I mentioned")
- **Day 7**: alternate-path offer if still no response — try different medium (email if X DM failed; LinkedIn if email failed) OR pivot the ask (from "call" to "async written proposal")
- **Day 14**: warm-drop — no more follow-up until 30-day mark; log as "cold — retry Q4 with new deliverable" in `_brain/sales/lighthouse-pipeline.md`

**Never chase past Day 14 without a genuinely new reason**. Chasing degrades brand.

## Core-vision path mapped to each DM

Every DM's value stack must include **the 3-step Core-vision path** in some form:

**Simplified path** (2-sentence version for DMs):
> "Japanese XRPL builders LEARN via HyperMove (iOS-layer, 3 lines of HTML makes any dApp agent-callable) → BUILD via OpenX Studio (30-second concierge onboarding to marketplace listing) → EARN via OpenX marketplace (per-task USDC same-block, 70/25/5 split)."

**Full path** (deeper version for follow-up conversations):
- LEARN: [Tutorial 1](https://open.substack.com/pub/phamnim/p/paid-http-for-agents-shipping-an) — Paid HTTP for Agents (XRPL x402 + RLUSD + T54 facilitator; 30-line merchant + 5-line buyer)
- BUILD: [Tutorial 2](https://open.substack.com/pub/phamnim/p/openx-ships-one-prompt-agent-onboarding) — OpenX ships one-prompt agent onboarding (PRD-G-FAST 30-second concierge onboard)
- EARN: [Tutorial 3](https://open.substack.com/pub/phamnim/p/from-publish-an-agent-to-train-an) — From publish an agent to train an agent team (7-kit curriculum + Auto-Dream + sub-agent orchestration)

**This 3-step path is the DM's underlying architecture**. Not every DM leads with it (Tequ hears technical framing first; AWAJ hears grant-alignment framing first), but every DM's value stack traces back to it.

## Deal-flow tier structure

Not every DM aims for the same conversion depth. Match the ask to the tier:

| Tier | Conversion goal | Time-to-value | Follow-up cadence |
|---|---|---|---|
| **T1 Institutional apex** | Warm intro to their team → pilot in 60 days | 60-90 days | Day 3 nudge, Day 7 async proposal, Day 14 warm-drop, 30-day retry |
| **T1 Institutional entry** | 30-min BD call → recommended-stack inclusion or pilot | 30-45 days | Day 3 nudge, Day 7 pivot to email, Day 14 warm-drop |
| **T2 Technical credibility** | Quote-tweet / blurb / feedback → credentialing move | 7-14 days | Day 3 nudge, Day 7 alt-DM (LinkedIn), Day 14 drop |
| **T2 Bridge** | Professional intro to Ripple Japan / XRPL Japan Assoc | 14-30 days | Day 3 nudge, Day 7 email path, Day 14 drop |
| **T2 Community volume** | Speaker slot / demo agenda inclusion at community event | 30-90 days | Day 3 nudge, Day 7 alt-channel, Day 14 drop |
| **T3 Grant-path** | Recommended-stack inclusion within grant program docs | 60-90 days | Day 3 nudge, Day 7 written proposal, Day 14 drop |

## Cultural nuances for Japanese-market DMs

**Language**:
- Tequ, AWAJ, XRPL Japan Association: **Japanese is preferable but English is acceptable** (Tequ posts in Japanese but reads English fluently; AWAJ is bilingual)
- Yoshitaka Kitao: **English is acceptable** (international role) but Japanese is more respectful
- Joel Mun: **English** (Korea-based, English-fluent)
- Web3 Salon: **English + Japanese cover letter** if formal grant path

**Timing**:
- Best send-time for Japanese contacts: **Tue-Thu 9am-11am JST** (Pham VN time = 7am-9am)
- Avoid: Mon morning (post-weekend inbox flood), Fri evening (weekend flight)

**Salutation and formality**:
- Japanese business norm: **formal** on first outreach ("Dear Mr./Ms. ___" or "___様" in Japanese)
- Signature: full name + product name + URL + Calendly (Pham has hypermove.xyz linked to Calendly already)
- Never open with just "Hi ___" for T1 institutional contacts

**Deliverable specificity**:
- Japanese business culture rewards **concrete, tangible deliverables** more than Western startup "let's brainstorm" energy
- Every DM must have a **specific numeric ask** (30 minutes, 3 tutorials, $200K grant program, 27 chains, etc.)

## Pre-mortem — DM failure modes

**Failure Mode 1**: DM feels like blast outreach (Tequ won't reply to generic "love your work")
- Mitigation: reference a **specific recent tweet or tequ.dev page** (his pinned XRPL resource thread, or a specific tequ.dev utility)

**Failure Mode 2**: DM ask is too big (asking Hinza Asif for pilot in first message)
- Mitigation: ladder — first DM asks for **30-min call**, not pilot; pilot ask comes in DM #3-4 after warmth

**Failure Mode 3**: DM leads with tokenomics/crypto jargon (Kitao already knows crypto; junior Japanese builders may not)
- Mitigation: match technical density to recipient tier — Kitao gets institutional framing, junior builders get tutorial framing

**Failure Mode 4**: DM sends English to a Japanese-preferring contact (Tequ writes 40+ Japanese posts)
- Mitigation: bilingual approach — lead English with a 1-line Japanese greeting `お世話になります` and offer Japanese-language followup if useful

**Failure Mode 5**: DM references dead events (Jun 21 XRPL Japan Community Day was 2025 not 2026)
- Mitigation: reference **Jul 7 SBI Ripple Asia licensing news** (verified live) + **Jul 8 SBI VC Trade 2M accounts** (verified live) — both freshly verified

## Approval checklist before send

Before pressing send on any DM in `03-dm-templates.md`:

- [ ] Recipient handle verified (X handle exists; LinkedIn profile exists; email address current)
- [ ] Hook references a **specific recent event** to that recipient (not generic)
- [ ] Value stack has **3 concrete points**, not 5
- [ ] Offer is a **specific deliverable**, not "let's chat"
- [ ] Proof is **1-2 credentials**, not overwhelming
- [ ] Ask has a **specific time-box or medium**
- [ ] Cultural formality matches recipient tier
- [ ] Language matches recipient preference
- [ ] DM ≤ 7 sentences (or ≤ 300 chars for LinkedIn connection request)
- [ ] Follow-up cadence documented (Day 3 nudge, Day 7 alt-path, Day 14 warm-drop)
- [ ] User has typed `approved` in the terminal (per `.claude/rules/communications.md`)

Once approved, audit line goes into this session's Comms audit section:
```
[bd-team via Pham · approved YYYY-MM-DD HH:MM]: DM sent to <handle> on <platform>; recipient: <name>; tier: <T1/T2/T3>; ask: <one-liner>; follow-up cadence: <Day 3 + Day 7 + Day 14>; response tracking: pending
```
