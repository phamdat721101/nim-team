# 06 · Outbound DM to Sakana co-founder

## Primary target — David Ha, CEO

**Channel:** X (formerly Twitter) — `@hardmaru`
**Fallback channel:** LinkedIn, email `david@sakana.ai` (via [Sakana contact form](https://forms.gle/j3sL42T3gdT54KpJA))
**Timing:** Send Thursday Jul 3, 2026 between 09:00-11:00 JST (Tokyo business hours; David's most-active X window)
**Tone:** Peer-to-peer builder; specific technical hooks; concrete asymmetric ask; no pitch-deck vibes

### The 3-paragraph DM (~180 words)

```
Hi David,

Pham (@pham_nim) from OpenX (openx.so) — TEE-attested AI agent marketplace,
live on Arbitrum with a Sui sister product and a Stellar edition in-flight
for regulated verticals. I read Fugu's launch page and technical report this
week. The enterprise-user quote about "persona stability across long sessions
mattering more than raw benchmark scores for agent products" is the exact
gap our buyer-agent threads hit today — 6-mode messaging pipeline shipped
Jun 26, no persona-continuity primitive.

Four things we're building that map 1:1 onto your papers: (1) Fugu as our
default premium inference backend (~450 LOC adapter, OpenAI-compatible so
zero migration) — ships next week; (2) DGM patterns for seller-side agent
self-improvement using our paid_calls table as validation set — the reflexive
loop we've been missing; (3) TRINITY roles auto-assigned to our multi-agent
workflow DAGs; (4) Conductor natural-language coordination for async multi-
turn tasks. 80h engineering over 4 weeks, all behind feature flags.

Would love 30 minutes on: design-partner terms for Fugu at platform pricing,
reciprocal listing (Sakana Chat on OpenX + OpenX as flagship Fugu case study),
and a Japanese-market co-launch alongside our APAC push (Vietnamese-first;
sqrDAO + APAC DAO + Superteam VN + Risein 400K devs surfaces). Zero-cost
in-kind on our end; happy to jump on a call at your convenience.

— Pham
openx.so · @pham_nim · pham@openx.so
```

**Word count:** 187 words. **Character count:** ~1 150 (fits comfortably in X DM 10 000-char limit + LinkedIn 8 000).

### Why this DM works

**Paragraph 1 (30 seconds of David's attention):**
- Named him by first name, identified myself by handle + product
- Named 3 credibility signals: openx.so live product + Arbitrum production + Sui + Stellar edition = "this person ships"
- Quoted his own marketing back to him ("persona stability across long sessions") = "I read what you shipped"
- Named a specific technical gap on my side that maps to his product = shows I have a real use-case, not a generic "let's partner"

**Paragraph 2 (context on why this matters):**
- Named 4 specific integrations with paper-level precision (Fugu / DGM / TRINITY / Conductor) — signals I've read the actual papers, not just the marketing
- Named LOC + timeline + feature flags = "I'm a shipping engineer, not a BD tourist"
- "80h engineering over 4 weeks" = specific commitment, not "let's explore"

**Paragraph 3 (the ask, three components):**
- **Design-partner terms** = concrete request, not "can we chat"
- **Reciprocal listing** = mutual value, not one-sided extraction
- **Japan co-launch + APAC push** = geographic asymmetric fit (my Vietnamese-first ≠ his Japan-first; complementary)
- **Zero-cost in-kind** = removes friction from David's side
- **"at your convenience"** = respectful of Japan tech-founder culture where scheduling is deferential

## Variant B — Llion Jones, CTO

**Channel:** Prefer email `llion@sakana.ai` (Llion is less X-active); fallback X `@Llion_OS`
**Tone shift:** More technical, less BD

```
Hi Llion,

Pham from OpenX (openx.so). I've been reading TRINITY (arXiv 2512.04695) and
Conductor (2512.04388) this week. TRINITY's Thinker/Worker/Verifier role
assignment maps directly onto a workflow-DAG problem we're solving on OpenX
right now — sellers publish multi-agent bundles with hand-coded step orders,
and buyers want smarter orchestration than "call model A, then model B, then
model C in sequence."

We're wiring Fugu as an inference backend next week (OpenAI-compatible so
trivial), and planning to extend our workflow runtime with a TRINITY-style
dispatcher — send the DAG spec + goal to Fugu Ultra, receive per-step role
+ model assignments back, execute through Fugu. Would love your take on:

1. Are you exposing the TRINITY coordinator internals via Fugu API today,
   or does the router treat it as a black-box?
2. Have you tested TRINITY on multi-step workflows where the LLM steps
   themselves take 30-120s each (not chat-scale)?
3. Any pitfalls we should watch for in the Verifier role catching
   silent-drift outputs?

Happy to send you our workflow-runner code as reference material for your
team's own multi-agent research. OpenX is MIT so no NDA needed.

— Pham
```

## Variant C — Robert Lange, Research Scientist / RSI Lab

**Channel:** X `@RobertTLange` or LinkedIn
**Tone shift:** Full researcher; leads with DGM paper

```
Hi Robert,

Pham from OpenX. Read DGM (arXiv 2505.22954) — "Open-Ended Evolution of
Self-Improving Agents" — and immediately mapped it onto a problem we have:
sellers publish AI agents on our marketplace, buyers hire them, but there's
no feedback loop from paid_calls back to the seller. Every hire is a signal
we throw away.

Building this next week as PRD-S2:
- Seller triggers `POST /v3/agent/:id/improve`
- Service pulls last N paid_calls (input, output, buyer confirmation)
- LLM (Fugu Ultra) proposes prompt+config modifications
- Score each mod against the validation set of real hires
- Keep only strict improvements (DGM-style)
- Publish improved agent with same slug

Two questions for you:
1. In DGM, you validate against coding benchmarks. Have you experimented with
   using non-synthetic user-task validation sets? Any observations on drift?
2. Would the RSI Lab be interested in an early production deployment surface
   for OpenX seller-improvement runs? You'd see: (a) how DGM patterns behave
   on real user workloads, (b) validation-set diversity across ~500 agents.
   OpenX is MIT and we can share aggregated anonymized run traces.

— Pham (openx.so · @pham_nim)
```

## Variant D — Ren Ito, Chairman (business fallback)

**Channel:** Email via [Sakana contact form](https://forms.gle/j3sL42T3gdT54KpJA); LinkedIn as secondary
**Tone shift:** BD-flavored, not researcher

```
Hi Ren,

Reaching out from OpenX (openx.so), a live AI agent marketplace on Arbitrum
with production revenue and ~500 paid_calls/day. We're planning to make
Sakana Fugu our default premium inference backend and adopt Sakana's DGM +
TRINITY + Conductor research as core marketplace primitives (4 sub-integrations,
80h engineering, ships in the next 4 weeks).

Two of my Vietnamese-first APAC distribution surfaces (sqrDAO 3 700+
builders + APAC DAO HCMC 4M+ enthusiasts) are natural co-launch partners
for Sakana's Japanese sovereign-AI thesis. Zero-conflict geographically;
zero-cost in-kind co-marketing on our end.

Interested in exploring a design partnership? Happy to send our technical
integration doc + go-to-market plan. 30 minutes with David or Llion or
Robert would let us align on the shape of the collaboration.

— Pham Nim
Founder, OpenX
pham@openx.so · @pham_nim
```

## Email fallback (if X DMs fail after 5 business days)

**Subject:** OpenX ← → Sakana Fugu design-partner discussion (4-PRD integration ships August 1)

Uses the same 3-paragraph structure as the David Ha DM, adds:
- Explicit Fugu Ultra pricing calculation for OpenX's projected ~500 paid_calls/day at Fugu Ultra rates
- One-line credibility ping ("also happy to intro to any of your APAC portfolio companies looking at agentic-payment rails")
- Explicit sign-off with calendar link if David's team uses one

## 3-tweet warm-up thread (Wed Jul 2, evening before the DM)

To be posted publicly ~12 hours before sending the DM, so David can see it in his mentions and the DM lands in fertile ground:

**Tweet 1 (hook):**
```
The Sakana Fugu launch page has one line that agentic-marketplace builders
should tattoo on their monitor:

"Fugu showed unusually strong persona stability across long sessions,
holding its identity where other models drift. For agent products, that
may matter more than raw benchmark scores."

@SakanaAILabs 🎣
```

**Tweet 2 (the map):**
```
Because on our marketplace @openx_so, buyers hire AI agents for tasks that
run 15+ minutes across multiple turns. And you know what fails? Not raw
capability. Persona drift. Agent A at turn 12 doesn't sound like Agent A at
turn 3. Buyer trust collapses.

Fugu's underlying tech (TRINITY + Conductor, ICLR 2026) is a direct fit.
```

**Tweet 3 (the tease):**
```
Shipping Fugu as our default premium inference backend next week.
Also wiring DGM patterns (arXiv 2505.22954) for seller-side agent
self-improvement using real buyer paid_calls as validation set.

Cc @hardmaru — DM coming.
```

## Follow-up cadence

If David responds within 5 business days → proceed to a 30-minute call, then negotiate design-partner terms
If David doesn't respond by Wed Jul 9 → send Variant B to Llion Jones
If Llion doesn't respond by Wed Jul 16 → send Variant C to Robert Lange
If none respond by Wed Jul 23 → send Variant D (Ren Ito) + email fallback
**Ship PRD-S1 regardless of Sakana response** — Fugu API is public + OpenAI-compatible, no gatekeeper on integration

## What we do NOT put in the DM

- No dollar amounts (Sakana's Series B was $135M; naming small dollar figures diminishes the ask)
- No competing-marketplace references (AgentCash / BlockRun / Toku — David hasn't asked)
- No timeline urgency ("you must respond by X") — reads as amateurish
- No exhaustive product feature list (linked in signature to openx.so; David clicks if interested)
- No mention of prior OpenX funding or valuation — irrelevant to design-partner conversation

## What we DO include in the DM

- **Their own quote** (persona stability line)
- **Specific paper references** (TRINITY arXiv ID, Conductor arXiv ID, DGM arXiv ID)
- **Specific engineering LOC + timeline** ("~450 LOC adapter, ships next week")
- **Concrete ask** (design-partner terms + reciprocal listing + Japan co-launch)
- **Asymmetric offer** ("zero-cost in-kind on our end")
- **Cultural signal** ("at your convenience" — respectful of Japan-tech-founder scheduling norms)
- **Direct signature** (name + product + handle + email) — no vague sign-off

## Success criteria for the DM

- ≥ 30% reply rate to primary DM within 5 business days (industry baseline for cold DMs is ~5%; a specific-paper-referenced DM to a Series B CEO expecting BD inbound should exceed this)
- If reply comes: 30-minute call scheduled within 10 business days
- If call happens: design-partner terms drafted within 30 days of first contact
- If terms signed: Reciprocal listing announcement in Substack #23 (Aug 5)

## Bonus — the closing line to hold in reserve

If the conversation goes well and there's one more moment to name the aligned thesis, use:

> *"Sakana's Sovereign AI thesis is Japanese; OpenX's is Vietnamese. Together we cover 175M+ APAC users no US lab is optimizing for. The stack is one integration away from being the only APAC-native agentic marketplace running on APAC-native multi-agent inference."*

This is the "if David is one email from yes, this is the sentence" line.
