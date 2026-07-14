# 01 — Source summary: Dan Martell on AI-as-employee

> Distillation of the YouTube transcript at `_ingest/2026-06-07-www-youtube-com-watch/chunk-001.md` (16,368 chars). Speaker: Dan Martell, founder of Martell Ventures, "Buy Back Your Time" framework. The video is a how-to for putting AI to **real business work**, not tech-task work.

---

## The thesis (verbatim)

> *"Stop using AI like a toy. I get it. AI is fun. We sit there and we're like, 'Look, a new website. Boom, a new app. Boom, built a new dashboard.' That's not work. That's just using it like a toy. **Rich people put AI to real work, real tasks, real outputs, real problems, big stuff.** AI is selling. It's delivering. It's running their business 24/7. It's not just making them feel good about using AI because it's outputting things that are just neat to show their friends. It's actually doing work."*

The whole video is a structured response to one question: **how do real businesses (not tech demos) extract dollars-per-hour from AI?**

---

## The five-stage business chain (the canonical operating model)

Every business runs on this chain:

```
ATTENTION ──→ LEADS ──→ SALES ──→ DELIVERY ──→ RETENTION
   (1)         (2)       (3)        (4)           (5)
```

| Stage | Definition | Diagnostic question |
|---|---|---|
| 1 — Attention | Do people know you exist? | "If we 10× our reach next month, would revenue follow — or would it die in the next stage?" |
| 2 — Leads | They like what you've got and give you contact info | "Do we have a system that converts attention into reachable people?" |
| 3 — Sales | Conversation to purchase | "Can we close the leads we already have?" |
| 4 — Delivery | They bought; now deliver value | "Are we drowning in delivery and missing renewal?" |
| 5 — Retention | Do they stick? upsell? | "Are we getting 7× from existing customers?" |

The diagnostic walk-through (verbatim):
> *"First, look at each stage of the flow. Second, ask at every stage: if I 10× this tomorrow, would my revenue actually go up — or would I create another bottleneck? In theory, you have a perfect business — leads go in, happy customers come out. But at some point, something stops the flow. **For most businesses, they don't have enough attention or they don't have enough leads. Just start there. That's your bottleneck.**"*

---

## How to deploy AI per stage (the full playbook)

### Stage 1–2: Attention + Leads

> *"Get AI to generate revenue for you. Starting with leads and sales. That's where the money enters every business."*

The five sales sub-stages, each with a tool category:

| Sub-stage | What AI does | Tool examples (Dan's Martell Ventures stack) |
|---|---|---|
| **A. Prospecting** | AI builds a lead list. Scrapes socials, finds new people every week based on criteria | **Manus**, **Claude Code**, **Apex** |
| **B. Qualifying** | AI filters tire-kickers using 3 must-have signals; data enrichment on existing lead lists | **Your Atlas** (call qualifying), **Get Revieo** (DM qualifying) |
| **C. Pitching** | AI writes hyper-personal messages — looks at past messages, current situation, social posts, buying-stage | Manus / Claude Code with custom prompt library |
| **D. Follow-up** | AI runs the entire sequence; if no response, message → email-trigger automatically; hyper-personalized | AI automation tooling |
| **E. Upsells** | AI analyzes customer base; flags users at usage caps, due for renewal, hot in last 30 days | **Latch** (built by Martell Ventures) |

Critical insight (verbatim):
> *"AI doesn't feel rejection. AI doesn't worry about emailing somebody and the person doesn't reply. Humans get burnt out on sales because they feel the rejection. AI doesn't care. **The same effort from you, built on the system, AI executes 10× the output.**"*

### Stage 4: Delivery

> *"Most businesses can deliver sales — can do really well — but then drown in delivery. Humans hit capacity. The cool part is AI doesn't have a capacity problem. It literally can keep doing it. It doesn't sleep, it doesn't get upset, doesn't talk back, it's happy all the time. **AI can already do at least 80% of your work.**"*

The handover principle: AI handles 80% of execution; the human handles ideation (10%) + integration (10%).

### Stage 5: Retention

Implicit in the upsell sub-stage above + the "7× rule":
> *"It is seven times easier to get a current customer to buy more from you than get a person that doesn't know you to buy the first time."*

---

## The 10/80/10 rule (the execution model)

> *"You don't have to be expert at any stage; you just need to be first."*

Three slices of any output:

| Slice | Who | What | Time |
|---|---|---|---|
| **First 10% — Ideation** | Human | Define "what does done look like." Open a chat, debate ideas/options, give domain expertise, set acceptance criteria | Real time |
| **Middle 80% — Execution** | AI | Execute the plan; AI checks its own work; ask AI to verify alignment with the first-10% criteria | Async / overnight |
| **Final 10% — Integration** | Human | Review, add personal touch, strategic adjustments, final ship | Real time |

Pro move (verbatim):
> *"Asking the AI to check in on itself to make sure it's moving towards the right direction based on the first 10%."*

---

## The Camcorder method (the handover process)

How to transfer a workflow from human to AI:

1. **Record yourself doing the task.** Get on a Zoom session by yourself, share screen, record. AI takes snapshots + transcript.
2. **Make sure transcription is on.** Most tools do this; if not, the AI itself can transcribe afterward.
3. **Feed the recording into the AI.** Now AI has full context (visual + verbal) to repeat the task.
4. **Iterate and refine until AI does 80%.** Run it 3+ meaningful times to give AI a chance to learn the pattern. Eventually AI finds patterns and teaches the human a better way.

Quote: *"Do this with every task until everything is replaced. I'm talking finance, follow-up, hiring, all the business stuff."*

---

## "Replace yourself before AI does"

The strongest position in the video:
> *"You want to replace yourself before AI does. Either you end up working and creating with AI, or you're going to wake up one day and you're going to be working for it."*

Dan's company example: 2-day company-wide hackathon to build tools that replace the team's own work. Outcome: everyone returned 10× more productive. Now Claude Code CLI is mandatory for every Martell Ventures employee.

> *"Scaling your business is making yourself less necessary every quarter. You'll feel guilty at first; lean into it. Allow yourself to breathe for once."*

---

## The 18-month window

> *"The window is open, but it's going to shut down. In 18 months, it won't be there. So the people who move first won't compete with the rest, they'll literally lap them."*

In Pham's calendar (June 2026 → December 2027):
- v0.23 ships Jun 22 (iUSD/Initia)
- Workspace has shipped 11 chains + 5 stables in 5 weeks
- v0.30 is plausibly ready ~February 2027
- The "lap competition" window per Dan = until ~December 2027

**Move the BD operation to AI in the next 30 days, run it on AI for 12 months, lap competitors during 2027.**

---

## Tool inventory (named in the video)

| Tool | Function | Vendor | Pham's use case |
|---|---|---|---|
| **Manus** | AI agent platform — multi-step orchestration | manus.im | Build the bd-team's prospecting + outreach agents |
| **Claude Code** (CLI) | Code-aware agent runtime; subagent management | Anthropic | Already in use for n-payment dev; extend for BD docs |
| **Get Revieo** | DM lead scoring + reply-handling on socials | revieo.com | Replace Pham's manual Discord/X DM responses |
| **Your Atlas** | Call qualifying — AI calls + qualifies prospects | youratlas.ai | Run grant-screening calls before Pham touches them |
| **Apex** | Lead scraping; new-people-per-week pipelines | apex.so | Refresh prospect lists weekly across XRPL/Stellar/Initia ecosystems |
| **Latch** | Upsell automation; renewal flagging | Latch (Martell Ventures internal — likely productized) | Track lighthouse customers at 14/30/60/90-day boundaries |

---

## Direct quotes worth memorizing

1. *"Rich people put AI to real work."*
2. *"The problem to solve is figuring out what the problem to solve is."* (i.e., find the bottleneck before buying tools)
3. *"AI doesn't feel rejection."*
4. *"AI doesn't have a capacity problem."*
5. *"Replace yourself before AI does."*
6. *"Scaling your business is making yourself less necessary every quarter."*
7. *"The same effort from you, built on the system, AI executes 10× the output."*
8. *"Don't do anything without first consulting AI."* (the always-AI-first default)
9. *"In 18 months, the window won't be there."*
10. *"Do you want to be working with AI, or working for it?"*

---

## Cross-references

- Raw ingest: [`../../../_ingest/2026-06-07-www-youtube-com-watch/chunk-001.md`](../../../_ingest/2026-06-07-www-youtube-com-watch/chunk-001.md)
- Source URL: <https://www.youtube.com/watch?v=b3yuAekDS4U>
- Speaker: Dan Martell, founder Martell Ventures
- Companion mention: he runs an "AI Company OS" playbook — DM "YouTube OS" on Instagram (per video CTA)
- Application: [`02-market-intel-ai-as-employee.md`](./02-market-intel-ai-as-employee.md), [`03-bd-team-application-matrix.md`](./03-bd-team-application-matrix.md)
