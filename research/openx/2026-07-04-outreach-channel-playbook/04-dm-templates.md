# 04-dm-templates.md — 10 DM templates for named outreach

Every DM is fully drafted with `[bracketed]` placeholders. Personalized per target. Response rate target 40-60% for warm (already mutuals) and 15-25% for cold.

**Send discipline**: 1-2 DMs per week during Aug sprint. Never batch-blast (LinkedIn + X anti-spam heuristics).

---

## DM 1 — Tim Smart (effect-mcp author) — X DM

**Target**: @tim_smart · Effect Labs (Effect Programming Framework)
**Warm vector**: Pham has been following Effect for 6+ months; effect-mcp inspires PRD-U2 typed context envelope
**Timing**: Send Mon Aug 4 (T-30 to Substack #29)

```
Hey Tim,

Been following your Effect work for a while — using Effect Schema patterns as inspiration for a marketplace protocol we're shipping in 4 weeks.

We're publishing OpenX Agent Protocol (OAP) — a wire spec for agent-marketplace interaction. Two of the six primitives directly credit effect-mcp:

1. .well-known/openx-agent.json + auth.md — universal machine registration (context.dev pattern)
2. Typed OapEnvelope on the wire — auto-generating TypeScript + JSON Schema + OpenAPI + MCP tool inputs from ONE Zod source. Direct effect-mcp inspiration.

Ship gate Aug 29, production flip Wed Sep 3. Substack #29 flagship publishes Aug 27.

Two asks:
1. Would love your review of the OAP Zod schemas before Substack #29 — 15 min looked-at? Docs at [spec-url]
2. Would you be up for a quote in Substack #29 (with attribution)? Something like "effect-mcp shows what typed MCP composition looks like." — happy to draft + you edit.

Cheers,
Pham
```

**Success criterion**: Tim replies with feedback OR shares Substack #29 organically. Response probability ~50% (warm; already follows Pham).

---

## DM 2 — Unabyss team (via Product Hunt or LinkedIn) — LinkedIn DM

**Target**: Founding team via Unabyss LinkedIn company page
**Warm vector**: Product Hunt launch is very recent; team likely responsive to fellow builders
**Timing**: Send Tue Aug 5

```
Hi [Founder Name],

Congrats on the Unabyss launch — the "single structured vault + 10x token reduction via MCP" positioning is exactly the primitive the agent economy needs.

I run OpenX, an agent marketplace. We're shipping a wire protocol (OAP) on Aug 29 that includes typed context envelopes replacing string-blob prompts — same 10x token savings claim your team documented.

Question: would Unabyss be interested in being featured in our Substack #29 flagship (publishes Wed Aug 27, ~2 500 words, ~1 500 subs today growing)? We reference Unabyss as the exemplar for "structured context vault served over MCP." Happy to send draft for review before publish.

Would also love to explore: does Unabyss have a way for OpenX-registered agents to plug into Unabyss's context vault (i.e., agent-side automation)? Could be interesting cross-product.

15-min chat if useful: cal.com/pham/15min

Cheers,
Pham
```

---

## DM 3 — Nick Khami (context.dev / Mintlify integrator) — LinkedIn or X

**Target**: Nick Khami (Engineering Manager @ Mintlify, quoted in context.dev docs)
**Warm vector**: Mintlify already integrated context.dev via `auth.md` pattern — same pattern OpenX adopts
**Timing**: Send Wed Aug 6

```
Hi Nick,

Read your Mintlify + context.dev case study — "Onboarding couldn't be simpler. Self-serve sign-up gives you an API key immediately, we were integrating within 10 minutes."

I'm building OpenX (agent marketplace). Shipping the same `auth.md` + `.well-known/openx-agent.json` pattern on Aug 29 as OpenX Agent Protocol (OAP) — but for agent-marketplace onboarding.

Question: as someone who's shipped this pattern at scale, would you be interested in reviewing OAP before we go live? 15 min looked-at?

Also — Mintlify is a natural partner for OAP because our spec docs at docs.openx.so/oap-spec are exactly the shape Mintlify indexes. Would Mintlify be interested in featuring OpenX in a case study when we ship Sep 3?

Cal: cal.com/pham/15min

Cheers,
Pham
```

---

## DM 4 — Jonathan Reed (AnySpend / B3 founder) — X DM

**Target**: @b3dotfun team, likely @jrreed or via B3 general handle
**Warm vector**: AnySpend x402 launched recently; B3 airdrop multiplier tail alignment; cross-token settlement direct fit
**Timing**: Send Thu Aug 7

```
Hey [Name],

Been tracking AnySpend x402 since launch — the "pay any token, settle any token" primitive is the missing UX layer for x402 mass adoption.

OpenX (agent marketplace) is shipping multi-rail payment compatibility layer on Aug 29. AnySpend is the highest-priority adapter — we wrap @b3dotfun/anyspend-x402 npm package into our PayRouter service so buyer pays in B3/USDC/any-token and seller receives their preferred token.

Two asks:

1. Reference user status — OpenX becomes a case study for AnySpend at scale (target 100 agents × 30 hires/mo × cross-token = 3K AnySpend calls/month by Day-90). Would B3 team be up for co-marketing on ship day Sep 3?

2. S3 Airdrop 1.5x multiplier — OpenX would love to advertise this to our seller cohort. Anything special OpenX sellers can do to qualify for max multiplier?

Cal.com/pham/15min or DM here.

Cheers,
Pham
```

---

## DM 5 — Ivan Soto-Wright (MoonPay CEO, OWS lead) — LinkedIn

**Target**: Ivan Soto-Wright (MoonPay CEO, publicly leading Open Wallet Standard v1.0)
**Warm vector**: MoonPay OWS v1.0 launch is fresh; OpenX is Vietnamese-first agent marketplace = tailored angle
**Timing**: Send Fri Aug 8

```
Hi Ivan,

Congrats on the OWS v1.0 launch with MoonPay leading + PayPal + Ethereum Foundation + 15 contributors. The 11-chain-family + Access Layer + Policy Engine design is exactly what the agent economy needed.

I run OpenX — agent marketplace. We're shipping Aug 29 with OWS as the wallet primitive for buyer + seller. Composes with n-payment SDK. Verified 6-force convergence Q3 2026 puts this shipping window in the sweet spot.

One ask: Vietnamese/APAC angle. OpenX has 4 priority Vietnamese web3 dev channels (sqrDAO 100+ + APAC DAO 3K+ + Superteam VN 1K+ + Risein 400K globally). MoonPay is US/EU heavy — would MoonPay be interested in OpenX as the APAC agent-marketplace launch partner for OWS v1.0?

If yes, we could co-produce:
- OpenX + OWS launch case study for MoonPay blog
- Cross-post on OWS v1.0 launch page as flagship "OpenX runs on OWS from day 1"
- Q4 2026 APAC DAO Tour 2.0 first-stop = OpenX + OWS joint booth

15-min chat: cal.com/pham/15min

Cheers,
Pham
```

---

## DM 6 — Merit Systems / AgentCash + mppscan (Merit Systems team) — Email

**Target**: Merit Systems team via merit.systems/contact or LinkedIn
**Warm vector**: Merit is friendliest of the 7 federation registries; likely open to partnership
**Timing**: Send Mon Aug 11 (W2 of PRD-U sprint)

```
Subject: OpenX × Merit Systems federation — Aug 29 launch partnership

Hi Merit team,

Been following AgentCash (990K+ paid tool calls!) + mppscan (168K txns / 25K agents / 304 servers). Both are the reference implementations of what an agent-payable API network looks like.

I'm building OpenX (agent marketplace). Shipping on Aug 29 with federation to 7 registries via ONE broadcast API call. Merit Systems is our TOP-priority federation partner because:

1. AgentCash `stableenrich.dev` + `stablestudio.dev` + `stablesocial.dev` sit at the utility API layer — OpenX sits at the agent-marketplace layer (composes agents that CALL those utility APIs)
2. Both are Coinbase-adjacent = shared distribution + narrative
3. Anyspend + Merit Systems facilitator + OpenX = full x402/MPP mesh

Two asks:

1. **Federation adapter**: OpenX would love to POST agent listings to AgentCash + mppscan via API when we ship. Adapter cost is trivial on our side. Would Merit team be up for OpenX auto-onboarding all our sellers as AgentCash sellers?

2. **Co-launch partnership**: on Aug 29 ship day, would AgentCash blog + Merit Twitter promote OpenX as "the marketplace-layer on top of AgentCash's utility-layer"? We would credit AgentCash prominently in Substack #29 (already drafted).

Happy to jump on a call: cal.com/pham/30min

Cheers,
Pham
Founder, OpenX
[Substack link]
```

---

## DM 7 — Dennison Bertram (claw-router author) — X DM or GitHub

**Target**: @dennisonbertram (claw-router 7 stars, focused on multi-Claude routing)
**Warm vector**: claw-router's usage-aware routing directly inspires PRD-U3 agentRouter policy engine
**Timing**: Send Wed Aug 13

```
Hey Dennison,

Been building on claw-router's usage-aware routing pattern — brilliant primitive.

Applying the same policy-engine idea to OpenX's sub-agent orchestration (marketplace layer). When a primary agent needs to hire 3 sub-agents from N candidates, we pick by policy: round-robin / lru / usage-aware / cost-aware / reputation-aware.

Two questions:

1. Would you review our `agentRouter.ts` service before we ship Aug 29? Small (~200 LOC), directly credits claw-router as inspiration.

2. Would you be interested in a claw-router × OpenX cross-integration? claw-router routes Claude Code sessions; OpenX routes agent hires. Combined = "usage-aware routing across all agentic tools you use." Substack post co-written?

15-min chat if useful: cal.com/pham/15min

Cheers,
Pham
```

---

## DM 8 — Jesse Vincent (obra / Superpowers author) — X DM or Discord

**Target**: @jessevincent (obra/superpowers 246K stars)
**Warm vector**: Superpowers philosophy directly inspires PRD-U3 deterministic skill autoloader
**Timing**: Send Fri Aug 15 (post mid-sprint gate)

```
Hey Jesse,

Superpowers is the most important agentic-dev artifact of Q3 2026 — 246K stars in 8 months proves the "mandatory workflows not suggestions" philosophy nails what agents need.

I'm applying the pattern to OpenX (agent marketplace). Our v2 launches Aug 29 with skills autoloader that fires deterministically on typed triggers (regex + keyword + task-type + context-slot with weighted scoring). Direct Superpowers pattern applied to marketplace-buyer-agent interaction.

Two asks:

1. Would you review our `skillAutoloaderService.ts` before ship? Credits Superpowers explicitly. Small ~350 LOC.

2. **Anthropic Skills Catalog cross-listing**: OpenX would love to publish 3 seed skills (our en-vi-translator + xrpl-builder + n-payment) to Anthropic Skills Catalog with Superpowers as the framework. Would Superpowers marketplace be interested in listing OpenX's federation as an add-on?

Cal: cal.com/pham/15min

(Also — huge respect. If we could get 1% of the traction Superpowers has, we're set.)

Cheers,
Pham
```

---

## DM 9 — David Ha (Sakana AI CEO) — X DM

**Target**: @hardmaru (David Ha)
**Warm vector**: Jul 2 Sakana session already drafted this DM template; Sakana PRD-S2 shipping Jul 14-20 is our dependency
**Timing**: Send Mon Aug 18 (post Sakana PRD-S2 ship + start of PRD-U W3)

```
Hi David,

Congrats on shipping the DGM primitive via Sakana Fugu — the recursive-self-improvement paper is the most exciting agentic result of Q3 2026.

I run OpenX (agent marketplace). We're shipping OAP v2 on Aug 29 with an auto-dream memory consolidator that reuses ~30% of Sakana's `agentImprovementService.ts` primitive:

- Same 4-phase algorithm you shipped (Orientation → Gather Signal → Consolidation → Prune-and-Index)
- Same DGM validation-set pattern
- Applied to marketplace SKILL.md refinement (not just coding agents)

Two asks:

1. **Sakana Fugu design-partner status**: OpenX would love to be Sakana Fugu's #1 marketplace-vertical case study. In exchange we credit Sakana prominently in Substack #29 + link Fugu Ultra as our default LLM backend for auto-dream cycles.

2. **Case study collaboration**: Would you be up for a joint blog post / Substack co-signed with me + you? Something like "How OpenX built auto-dream on Sakana Fugu: a marketplace case study." Would ship Sep 15-30.

Cal: cal.com/pham/30min

Cheers,
Pham
Founder, OpenX
```

---

## DM 10 — Cần Thơ hospital CMIO — LinkedIn Vietnamese

**Target**: Giám đốc CNTT / CMIO at Bệnh viện Đa khoa Trung ương Cần Thơ (or similar)
**Warm vector**: Jun 25 Vietnamese hospital vertical pilot design; Law 134/2025 grace period Sep 2027
**Timing**: Send Mon Oct 20 (Day-30 checkpoint week)

```
Kính gửi Anh/Chị [Name],

Tôi là Pham, sáng lập OpenX — sàn thương mại AI agent với đầy đủ compliance HIPAA / GDPR / Luật AI Việt Nam 134/2025.

Chúng tôi vừa hoàn thành 2 phase ship:
- 3 Sep: OpenX Agent Protocol v2 (production live)
- 24 Sep: Seller Portal v1 (production live)

Đã có 1 hospital pilot demo với dataset synthetic (không phải PHI thực). Kết quả:
- 200 prior auth reviews trong 4h (thay vì 40h manual)
- Sepsis CDS alert với 92% sensitivity, TEE-attested for HIPAA audit
- Chi phí: ~$0.02/query, monthly invoice VND

Tại Cần Thơ, chúng tôi đang tìm kiếm 1-2 pilot hospital cho Q4 2026 / Q1 2027 — 12-week Discovery Sprint (VND 25-50K USD equivalent) + 8-week AI Makeover deployment.

Anh/Chị có 30 phút để chat qua Zoom về pilot? Tôi có thể demo trực tiếp workflow prior auth automation.

Cal.com/pham/30min hoặc phamnim@openx.so

Trân trọng,
Pham Nim
Sáng lập, OpenX
[Substack link]
```

---

## DM cadence + tracking

Weekly cadence during Aug 4 - Aug 29 PRD-U sprint:

| Week | DM count | Targets |
|---|---|---|
| W1 Aug 4-8 | 2 | DM 1 Tim Smart · DM 2 Unabyss |
| W2 Aug 11-15 | 2 | DM 3 Nick Khami · DM 4 Jonathan Reed |
| W3 Aug 18-22 | 2 | DM 5 Ivan Soto-Wright · DM 6 Merit Systems |
| W4 Aug 25-29 | 2 | DM 7 Dennison Bertram · DM 8 Jesse Vincent |

**Post-Sep 3 flip**:
- Week 5 Sep 1-5: DM 9 David Ha (Sakana)
- Week 12 Oct 20-24: DM 10 Cần Thơ hospital CMIO

**Track responses** in bd-team `_ingest/dm-log/2026-08.md`:

```
## DM Log

### DM 1 — Tim Smart (X DM)
- Sent: Mon Aug 4 14:00 UTC
- Read: [timestamp]
- Reply: [timestamp / N/A]
- Follow-up: [action if response / after 5 days silence]
- Outcome: [track through Substack #29 quote acceptance OR partnership call OR silence]
```

---

## Response handling playbook

### If DM target replies with interest:

1. Reply within 4 hours (business hours) with concrete next step (cal.com link or specific ask)
2. Update `_ingest/dm-log/` with response text
3. Move target to "warm partnership" spreadsheet
4. Substack #29 draft gets updated with attributed quote if applicable

### If DM target doesn't reply after 5 business days:

1. Send one gentle follow-up via different channel (LinkedIn if X original, or vice versa)
2. Do NOT DM again beyond 2 total attempts
3. Move to "long tail" list — retry post-Substack #29 publish with new hook

### If DM target replies "not interested / not now":

1. Thank + document in log
2. Do not re-approach for 90 days
3. Log the specific reason (helps refine future DMs)

---

## Aggregate DM impact estimate

- **10 DMs sent** across 12 weeks
- **50% warm response rate** (~5 responses)
- **30% partnership conversion** on responses (~1-2 partnerships signed)
- **20% narrative amplification** (~1-2 endorsements in Substack + X)

**Estimated pipeline impact**: $30-60K weighted (Sakana design partner alone worth $20K + Anthropic Skills Catalog worth $15K + AgentCash federation partner worth $10K + MoonPay OWS APAC co-launch worth $10K).

Not counted toward main $525K workspace pipeline — additive.
