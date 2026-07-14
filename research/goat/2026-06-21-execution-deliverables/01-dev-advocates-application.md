# 01 · GOAT Network Developer Advocates Program — Application

> **Status:** Ready to submit · **Window:** TODAY (Sun Jun 21) — T+1 from program launch Jun 19/20 · **Estimated review:** Mon Jun 22 reviewer pickup
> **Submission target:** goat.network/news/goat-network-developer-advocate-program (application form linked) OR `info@goat.network` if no form
> **Format:** ready-to-paste markdown; review/customize personal details before submitting

---

## Application

**Name:** Pham Nim
**X / Twitter:** [@phamnim](https://x.com/phamnim)
**Substack:** [phamnim.substack.com](https://phamnim.substack.com)
**npm:** [n-payment](https://www.npmjs.com/package/n-payment)
**GitHub:** [github.com/phamdat721701](https://github.com/phamdat721701)
**Region:** Vietnam (Ho Chi Minh City)
**Languages:** Vietnamese (native), English (professional)

---

### Why I'm applying

The Developer Advocates Program is the canonical pathway for the role I've already been operating informally since June 2026: **Vietnamese-language ambassador for agentic payments on GOAT Network**.

I fit all three audiences your June 19/20 announcement names — developer, community leader, technical operator — plus I have an active warm-relationship credit through the GOAT AI Builder Grants Program (HyperMove, second funded project, June 16, 2026, named Pham Nim and the n-payment SDK by reference).

---

### Audience 1 — Developer

I author and maintain **n-payment** — the only third-party agentic-payment SDK with production GOAT Network support today.

Concrete artifacts:

- **npm package**: `n-payment` (v0.28.0 published June 18, 2026; ~765 weekly downloads)
- **Source surface**: `payment/n-payment/src/goat/` — 7 files, 1,528 LOC including `bridge.ts` (BTC↔GOAT), `lending.ts` (BTC-as-collateral), `claw-connect.ts` (multi-agent delegation), `agent-visa.ts` (ERC-8004 cross-ecosystem identity), `wallet.ts` (Open Wallet Standard adapter), `x402.ts` (HTTP 402 paid-tool envelope), `index.ts`
- **Composability**: x402 + ERC-8004 + BTC lending + Open Wallet Standard + Claw Connect — all four primitives the HyperMove article cited as the unified value proposition
- **Documented**: [`agent-payment` skill at ~/.kiro/skills/agent-payment/SKILL.md](https://github.com/phamdat721701/agent-payment) — npx-installable Claude/Cursor/Kiro skill ("payment-skill") explicitly cited by `@bxHyperMove` in the June 18 tutorial post *"🐐 One Prompt, Real BTC → Stablecoin"*

Verifiable signal: the HyperMove Builder Grants article (goat.network/news/meet-hypermove-bitcoin-backed-payments-for-ai-agents) names me by reference; the @bxHyperMove tutorial demonstrates real BTC-to-stablecoin flow via my SDK.

---

### Audience 2 — Community leader

I run a **12-post Vietnamese-language BTCFi tutorial pipeline** on phamnim.substack.com targeting the empty Vietnamese DevRel slot in the broader BTCFi/agentic ecosystem.

Concrete reach:

- **OverGuild HCMC**: hosted Vietnamese-language agentic-payment workshops for ~150 builders since Q1 2026 (ai.overguild.com endpoint)
- **Cardano Vietnam Builder Series**: contributing speaker for #1-#8 (current cohort ~80 weekly attendees)
- **Vietnamese ecosystem warm relationships** (relevant to GOAT): ETH Vietnam, Kyros Ventures, HoldStation — same KOLs your team met at the *GOAT Exclusive Connect Night* in Ho Chi Minh City, September 12, 2025
- **Active Vietnamese-language tutorials shipping cadence**: 1 post/week, paired with English Substack
- **Tutorials already drafted/published in pipeline**: x402 on GOAT, BTC-collateralized agent payments, ERC-8004 agent identity, Claw Connect delegation, multi-agent treasuries, x402 paid-MCP setup, ClawUp integration, Bitcoin-as-gas mental model, Reese mainnet upgrade explainer, BitVM2 V3 testnet onboarding, Builder Grants application walkthrough, Vietnamese-language XRPL/Solana-comparison framing

Vietnamese-language content surface in BTCFi today: empty. ETH Vietnam covers Ethereum. HoldStation covers DeFi. Kyros Ventures covers VC commentary. **Nobody covers BTCFi in Vietnamese.** The Dev Advocates Program is the canonical pathway to staff that surface as ambassador.

---

### Audience 3 — Technical operator

I ship code, not just content. The technical-operator angle:

- **Lighthouse customer of payment-skill**: @bxHyperMove's June 18 tutorial uses my published skill as the working demo; the skill is the npm package + npx-installable Claude/Kiro skill that any AI agent host loads with one command
- **arb-mem translator port**: in flight as Q3 2026 deliverable; will be the second n-payment-derived primitive on BitVM2 V3 (after the SDK itself)
- **Cross-product composability**: n-payment's GOAT files compose with my OpenLoop + arb-loop + OpenX agentic marketplace stack — meaning Dev Advocates Program ambassador work directly cross-promotes 4 additional agent-native products into the GOAT ecosystem
- **Production reliability**: n-payment passes 56-test smoke gate; v0.28 ships behind master flag for byte-identical rollback; I run the same operational discipline GOAT's own engineering team applies (verifiable in [PRODUCT.md](https://github.com/phamdat721701/n-payment/blob/main/PRODUCT.md))

---

### What I propose to deliver in the first 90 days as Dev Advocate

**Days 1-30 (Jun 22 – Jul 22):**
- 4 Vietnamese-language tutorials publish on phamnim.substack.com (1/week) covering: BTC-collateralized agent payments · ERC-8004 agent identity on GOAT · Claw Connect multi-agent delegation · x402 paid-tool envelope on GOAT
- 4 English-paired versions for international reach
- 1 OverGuild HCMC live workshop (~150 builders) — "Build your first BTC-backed AI agent on GOAT in 60 minutes"
- Onboard 5+ new Vietnamese builders to GOAT testnet via direct mentorship

**Days 31-60 (Jul 23 – Aug 22):**
- 4 more Vietnamese tutorials covering: Reese mainnet practical guide · BitVM2 V3 onboarding · Goatswap AMM integration · Artemis liquid staking composability
- AgentKit deep-dive series (3 posts) — direct response to the program's stated focus on AgentKit adoption
- 1 Cardano Vietnam Builder Series guest talk on "Agentic payments on Bitcoin L2 vs Cardano" (~80 attendees)
- Open-source: ship `payment-skill-vi` — Vietnamese-language documentation overlay for the npm package + skill (zero new repo; PR to existing skill repo)

**Days 61-90 (Aug 23 – Sep 22):**
- 4 advanced tutorials covering: institutional BTCFi via Canton Network bridge · GOAT-as-Solana-rail-via-bridge · Builder Grants application strategy guide · Bootcamp graduation showcase
- 1 GOAT × Vietnam joint event in HCMC (target: 50+ live attendees, partnership with ETH Vietnam + HoldStation co-host) — modeled after September 12 2025 Connect Night, with broader builder audience
- Onboard 15+ Vietnamese builders to GOAT (cumulative; target: 1 Vietnamese-built agentic dApp in the GOAT ecosystem catalog by Day-90)

**Day-90 KPI:**
- 12 Vietnamese tutorials published (already drafted; just executing the cadence)
- 15+ Vietnamese builders onboarded (verifiable via referral codes / wallet provisioning)
- 1+ Vietnamese-built agentic dApp launched on GOAT
- 1 in-person event hosted (HCMC)
- AgentKit adoption: ≥5 Vietnamese projects integrated

---

### Why now

Three signals make this the right moment:

1. **HyperMove × n-payment Builder Grant** (Jun 16, 2026) — already published; warm relationship floor exists
2. **Bootcamp deadline T-3 days** (Jun 24) — natural intake window for the parallel program
3. **3rd Builder Grants project still open** (T+6 from HyperMove) — narrative continuity for "n-payment-driven agentic ecosystem on GOAT" has Vietnamese-region momentum

The Dev Advocates Program is the structural complement: rather than 1 more funded project, it's the **distribution layer** that compounds every funded project into Vietnamese-region adoption.

---

### What I'll bring on Day-1

- 2 ready-to-publish Vietnamese tutorial drafts (final polish only)
- Published English Substack post coordinating with the program announcement (publishing Mon Jun 22)
- @bxHyperMove handle-clarification DM thread already open (started Jun 21)
- 5 named Vietnamese builders ready for testnet onboarding (warm leads from OverGuild HCMC + Cardano Vietnam audience)
- Existing relationship with the Vietnamese KOLs your team met September 12, 2025

---

### Contact + portfolio

- **Substack**: phamnim.substack.com (3 prior BTCFi posts already cite GOAT)
- **Twitter**: @phamnim
- **GitHub**: phamdat721701
- **npm**: [n-payment v0.28.0](https://www.npmjs.com/package/n-payment) (published Jun 18, 2026)
- **Skill catalog**: `npx agent-payment install` (the published Claude/Kiro/Cursor skill)
- **Production deployment of mine using GOAT primitives**: [Kinetic at signal.overguild.com](https://signal.overguild.com) (cited in @GOATNetwork repost Jun 17)

---

### Closing

I've been operating as the Vietnamese-region GOAT ambassador informally since the HyperMove Builder Grant announcement on June 16, 2026 — shipping production code (n-payment v0.28), running Vietnamese-language tutorial pipeline, and getting cited by ecosystem partners (HyperMove, Kinetic). The Developer Advocates Program announcement on June 19/20 is the formal pathway. This application converts the role from informal-and-self-funded to formal-and-program-supported.

Looking forward to the conversation.

—
Pham Nim
phamnim@phamnim.dev (replace with actual contact email before submitting)
+84-XXX-XXX-XXX (replace before submitting if phone field on form)

---

## Pre-submit checklist

Before sending, verify:

- [ ] Contact email replaced (`phamnim@phamnim.dev` placeholder swapped for actual)
- [ ] Phone number filled if form requires
- [ ] Linked GitHub/npm/Substack URLs all resolve (verify in browser)
- [ ] All cited articles reachable: HyperMove article + Dev Advocates announcement + ETH Vietnam Connect Night Luma archive
- [ ] @bxHyperMove DM sent earlier today (carryover from Jun 19) — referenced in application body
- [ ] Mon Jun 22 Substack post draft is in the queue (referenced as "publishing Mon Jun 22")
- [ ] Application body fits the form's character/word limit if there is one (drop the 90-day section first, then audience #3 details if needed)

## Post-submit follow-up plan

| Day | Action |
|---|---|
| Day-0 (Sun Jun 21) | Submit application; X post tagging @GOATNetwork: *"Just applied to the Dev Advocates Program — building the Vietnamese ambassador track for agentic payments on GOAT. payment-skill in the wild via @bxHyperMove's tutorial Jun 18; 12-post Vietnamese tutorial pipeline already shipping. 🇻🇳"* |
| Day-1 (Mon Jun 22) | Substack post publishes (file 03); cite Dev Advocates Program in opening |
| Day-3 (Wed Jun 24) | If no acknowledgment by EOD, send polite follow-up to `info@goat.network` referencing application + Substack post |
| Day-7 (Sun Jun 28) | Review status; if still no acknowledgment, escalate to @0x1164 / @kevinliu via X DM |
| Day-14 (Sun Jul 5) | If accepted: kick off Day-1 deliverables. If rejected: pivot to Bootcamp + Builder Grants expansion only |

## Backup positioning lines (if asked to refine)

If the form has a 500-char "Why you?" field, use:

> *"Author of n-payment — the only 3rd-party agentic-payment SDK with prod GOAT support, named in the HyperMove Builder Grants article (Jun 16). Vietnamese-language ambassador with 12-post BTCFi tutorial pipeline + OverGuild HCMC + Cardano Vietnam relationships. Building the empty Vietnamese DevRel surface for BTCFi the same way Tequ built it for XRPL in Japanese."*

If asked for a 1-line elevator pitch:

> *"I'm the Vietnamese-language ambassador for agentic payments on GOAT — payment-skill in the wild via HyperMove (Jun 18), 12 tutorials in flight, ready to compound the program's funded projects into Vietnamese-region adoption."*
