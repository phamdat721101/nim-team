# 01 — Source of the AI-Native Thesis (Theo Taba's framework, distilled)

> **Source-of-truth for everything else in this session.** Every other file references back to one of the primitives, capabilities, or workflows defined here. Do not riff on AI-native vocabulary that isn't in this file — Theo's framework is locked, simple, and complete. Anything fancier is dilution.

**Source:** [Greg Eisenberg × Theo Taba — *How to become AI native*](https://www.youtube.com/watch?v=LztPaNmcWGU) (≤60-min episode)
**Ingest:** [`_ingest/2026-06-09-www-youtube-com-watch/chunk-001.md`](../../../_ingest/2026-06-09-www-youtube-com-watch/chunk-001.md) — 1 chunk, 56 260 chars, full transcript
**Speakers:** Theo Taba (co-founder, LCA — Late Checkout Agency, advises Fortune-2000 on going AI-native) + Greg Eisenberg (Startup Ideas podcast, LCA co-founder).

## The 3-layer stack (the entire thesis on one diagram)

```
                                          People                                          ← strategy · taste · judgment · trust
                                   (everyone is a manager)                                      ↑↓
                                            │
                                       sets goals,
                                       reviews work,
                                       writes evals
                                            │
                                            ▼
                                          Agents                                           ← models using tools in a loop
                          (autonomous when given goal + skills + tools + context)               ↑↓
                                            │
                                       reads from + writes to
                                            │
                                            ▼
                                  Context (the Brain)                                      ← shared, agent-readable substrate
                       folder tree + readmes + markdown files                                   ↑↓
                                            │
                                            ▼
            ┌───────────── Customers experience the output ─────────────┐                  ← the loop closes here
            │                                                            │                       ↑
            └─────────────── signal flows back into context ─────────────┘                  Speed × Signal = moat
```

Theo: *"An AI-native org is one where (a) people manage agents, (b) agents can read and write to the company, and (c) the company gets smarter over time."*

## The 5 capabilities (every AI-native org has these — ours don't yet)

### 1. Skills library — one markdown file per skill

> *"A skills library — like LCA's. Each skill is a markdown file. SOPs, capabilities, what good looks like."*

Each `SKILL.md` describes:
- **Trigger phrases** the skill activates on
- **Inputs** it takes
- **Steps** it runs
- **Tools** it calls (other skills / MCP tools / shell commands)
- **Outputs** it produces
- **What good looks like** (eval criteria)
- **What bad looks like** (failure modes)

Theo's reference: Neo uploading kung fu in *The Matrix*. Each skill teaches the agent something new instantly. **No agent training, no fine-tuning** — just a markdown file the agent reads at runtime.

### 2. Skill chains — sequential firing

> *"A skill chain is essentially a macro-skill with skills inside it. Skill 1 fires, calls skill 2; skill 2 fires, calls skill 3."*

Three demo skill chains Theo showed:

**A. Proposal-from-prospect (3 skills, ~4 minutes):**
```
new prospect message detected
    ↓
trigger: skill chain "send-proposal"
    ↓
skill 1: build_proposal_microsite (uses brand kit + meeting notes)
    ↓
skill 2: copy_skill (rewrites to match my voice + last conversations)
    ↓
skill 3: qa_skill (no overpromises, no hallucinations, all stats sourced)
    ↓
output: deployed micro-site URL + Slack ping
```

**B. Prototype + usability test (5 skills, ~10 minutes):**
```
feature hypothesis
    ↓
skill 1: build_hypothesis (turn idea into testable hypothesis)
    ↓
skill 2: build_prototype (Claude code → working clickable prototype)
    ↓
skill 3: usability_test (deploy + collect 5-50 user reactions)
    ↓
skill 4: feedback_synthesis (turn raw answers into 4-5 actionable lessons)
    ↓
skill 5: v2_plan (next iteration spec)
    ↓
output: working V2 prototype, same session
```

**C. Capture / curate / brain (continuously, hourly):**
```
[Slack · email · meetings · Linear · GitHub] ─┐
                                               ▼
                                        capture cron (hourly)
                                               │
                                               ▼
                                       inbox/ folder (raw)
                                               │
                                               ▼
                                       curate cron (librarian agent)
                                               │
                            ┌──────────────────┼──────────────────┐
                            ▼                  ▼                  ▼
                       file → brain      ignore             trigger action
                       (curated md)     (delete)         (e.g. proposal skill chain)
                                               │
                                               ▼
                                          brain/ folder (canonical)
```

### 3. Brain — agent-readable folder tree of markdown

> *"The brain is just a series of folders with a bunch of different files in those folders, organized in a way that agents can search and retrieve and write back to and improve over time."*

Concrete shape (from Theo's demo of LCA's GitHub-hosted brain):

```
brain/
├── README.md                                  (top-level map)
├── customers/
│   ├── README.md                              (customer index)
│   └── spotify/
│       ├── README.md                          (account overview)
│       ├── correspondence/
│       │   ├── 2024-09-01-intro-to-maya.md
│       │   └── 2025-01-12-discovery-call.md
│       ├── meetings/
│       │   └── 2025-01-15-product-walkthrough.md
│       └── proposals/
│           └── 2025-01-20-discovery-sprint.md
├── skills/                                    (reusable skill library)
│   ├── proposal-microsite/SKILL.md
│   ├── copy-pham-voice/SKILL.md
│   └── qa-no-overpromise/SKILL.md
├── skill-chains/
│   └── send-proposal/CHAIN.md
├── inbox/                                     (raw capture, librarian-managed)
│   └── 2026-06-09-T15-04-slack-message.md
├── decisions/                                 (decision log w/ rationale + traces)
│   └── 2026-06-08-amm-v2-vs-iusd.md
├── operators/                                 (people)
│   └── pham/
│       ├── voice-and-style.md
│       └── current-priorities.md
├── tools/                                     (which MCPs/skills are wired)
│   └── REGISTRY.md
└── traces/                                    (cutting-room-floor, valuable for retrospection)
    └── 2026-06-08-discarded-amm-v3-curve.md
```

Theo: *"There are decisions made along the way which is tough in big orgs to keep track of. There's a lot of work that happens, lots of documents, explorations — that's the cutting-room floor. Those are the traces. That's the exhaust. That's really important to come back to."*

**Translation for our workspace:** `bd-team/research/<topic>/<date>-<slug>/` is *already* this folder shape. We just have not labelled `inbox/`, `skills/`, or `traces/` directories. Adding them is a one-day move.

### 4. Capture cron — hourly ingest

> *"I have a routine that runs to collect this and bring it into almost like an inbox for my brain. Every hour or every two it brings all this stuff in. You can give rules — where it pulls from and what folders to look at."*

Theo's tools list (verbatim):
- Slack messages
- Meeting recordings
- Emails
- Boards in Linear
- Linear tickets / GitHub PRs
- (implicit) any HTTPS API the agent can hit

For Pham's stack the equivalent capture surface is:
- GitHub commits + PRs (n-payment, signal, fhe-ai-context, bd-team, xrpl-builder, xrpl-cli-ng, payment-skill)
- Substack drafts + published posts
- Notion (the N-Payment Solution + bd-team mirror)
- Gmail (BD threads, hackathon submissions, grant correspondence)
- Discord/Telegram (deferred — too noisy)
- iOS Notes / voice memos (deferred)

**Implementation:** Vercel Cron hits 4 capture endpoints every hour, dumps raw markdown into `bd-team/_inbox/<source>/<timestamp>-<slug>.md`.

### 5. Curate cron — librarian agent

> *"You have like a curator, almost like a librarian. What actually needs to be in here? It reads it, cleans it up, files it, decides what to ignore — and some of those things might be triggers, like the proposal flow I showed."*

The librarian's three actions per inbox item:
1. **File** — move to the appropriate brain subfolder, possibly enriched with cross-references
2. **Ignore** — soft-delete (move to `_inbox/.archive/`); never edit human-authored files
3. **Trigger** — fire a skill chain (e.g. inbox item is *"please send a proposal for X"* → fire `send-proposal` chain)

The librarian itself is a single skill (`librarian/SKILL.md`) that runs against every inbox file produced in the last hour.

### Bonus: Evals — the visibility / quality bar

> *"An eval is your visibility into the output of an agent. What did the agent do, can you see how it got there, what was produced. The evaluation in terms of is it 8/10, 9/10, 10/10, comparing to a desired output."*

Every skill ships with an `EVAL.md` next to its `SKILL.md`:
- Input shape (JSON or markdown spec)
- Expected output shape (JSON or markdown spec)
- Pass/fail rubric (5 yes/no questions)
- Auto-grader prompt (Claude Opus 4.8 grades; pass = ≥4/5; flag for human review when < 4/5)
- Example pass + example fail + example partial

## The autonomy ladder (4 levels)

> *"Right now there's probably three levels. You're just chatting with ChatGPT. Or you've got some agents running and you're sitting there clicking *approve, approve, approve*. Or maybe you have auto-edits on. The next state is agent autonomy. Agents come to you with stuff and they're running for days without your oversight, maybe weeks."*

| Level | Description | n-payment | Kinetic | OpenX | bd-team |
|---|---|---|---|---|---|
| **1. Just chatting** | Pham types into Cursor / Claude / GPT. Output is text. | ✅ | ✅ | ✅ | ✅ |
| **2. Approve-approve-approve** | Agent runs but waits for permission per step. | ✅ (`fetchWithPayment` + permission gate) | ✅ (Tinder swipe = manual approve per card) | ✅ (paywall → buyer signs each query) | ✅ (Pham approves every research session) |
| **3. Auto-edits on** | Agent runs longer chunks unattended; human reviews afterwards. | Partial — `treasury.scheduleSweep()` is autonomous | Partial — `agent_runner.py` runs every 10 min per user | ✅ (`workflowRunner.ts` runs 7-step DAGs autonomously) | None |
| **4. Full autonomy** | Agent works for days/weeks, returns finished work. | None — the v0.24 self-funding-CL-LP loop is the design but not deployed | None | None — workflow runs once then stops; no re-trigger loop | None |

**The 30-day upgrade in this plan is to push every product from level 2-3 to level 4.**

The 4 inputs an agent needs for level-4 autonomy (Theo, verbatim):
1. **Clear goal** — defined in the skill / skill chain
2. **Skills** — the library of named, agent-readable .md files
3. **Tools** — the MCP servers + shell commands the agent can invoke
4. **Context** — the brain folder tree it can walk

> *"Imagine your first day on the job. The goal is somewhat fuzzy. You don't have the skills. You don't even know where to start because you don't have the tools. You don't have the context. You will fail at that job."*

That's why every product needs **all four** before going to autonomy level 4.

## Anti-pattern (what AI-native is NOT)

> *"Just because you use ChatGPT does not make you an AI-native company. It's like if you had a website and called yourself a tech company."*

Heuristic for whether a product is AI-native:
- **No** — it has a Claude/Cursor/GPT integration but no skills library, no skill chains, no brain folder.
- **Almost** — it has a workflow engine but no published skills (workflows live in code, not in markdown).
- **Yes** — it has all 5 capabilities listed above.

By this heuristic: **OpenX is "almost"; n-payment + Kinetic are "no" today.** OpenX has `workflowRunner.ts` + `cognitiveMemoryService.ts` + the v3-marketplace workflow listings. The missing piece is the human-readable skill markdown.

## The "speed × signal" moat

> Demis Hassabis at Google IO 2026 (paraphrased by Theo): *"Running 100 miles an hour in the wrong direction is worse than standing still."*

Theo's expansion: *"Speed alone is not the moat. Signal alone is not the moat. The moat is — you ship a thing, customers experience it, signal flows back into the brain, the brain decides the V2, you ship V2 the same session, customers experience V2 — and now you're learning faster than your competitor."*

The reflexive loop:
```
brain → agents → execution → customer experience → signal → brain (richer)
   ↑                                                                │
   └────────────────────── compounds ────────────────────────────────┘
```

This is the *exact* loop Garry Tan's 2026-06-03 Capital Flows × PURR session locked as "Frame 6: Reflexive loop." See [`../2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../2026-06-03-capitalflows-purr-gstack-universal-playbook/).

## The startup-idea framework (Theo's outro — relevant for our BD playbook)

> *"This AI-native system unlocks the hottest, fastest-growing market in our lifetime: services that turn other companies AI-native. 3-day or AI-acceleration team services. Niche down on three axes: industry × function × company size. Niche × high-frequency = killer cell."*

The 2x2 grid:

```
                       low frequency       high frequency
                  ┌─────────────────────┬───────────────────────┐
        niche     │   nice ROI          │   ★ KILLER CELL ★     │
                  ├─────────────────────┼───────────────────────┤
        general   │   not great         │   commodity           │
                  └─────────────────────┴───────────────────────┘
```

Niching axes per Theo:
- **Industry** — restaurants, dentistry, real estate, financial services, fintech, web3, climate, healthcare
- **Function** — sales, marketing, product, engineering, HR, customer support, ops
- **Company size** — solo / SMB (1-50) / mid-market (50-500) / enterprise (500+)

Killer-cell example for us: **Web3 BD ops × solo founders** (the niche bd-team itself lives in). Detail in [`08-cross-product-and-bd-team-meta.md`](./08-cross-product-and-bd-team-meta.md).

## Three bullet summary if you only remember 3 things

1. **People manage Agents that read+write Context.** Three primitives: skills (1 md per skill), skill chains (sequential), brain (folder tree). Two cron jobs: capture (hourly inbox) + curate (librarian agent).
2. **Autonomy ladder is 4 rungs.** Most teams stop at rung 2 (approve-approve-approve). Rung 4 — agent runs for days unattended — requires all 4 inputs (goal + skills + tools + context). Skip any input → rung 4 fails.
3. **Speed × Signal is the moat.** Ship → customer → signal → brain → V2 → ship. The loop compounds. Standing still loses; running fast in the wrong direction also loses; only the reflexive loop wins.

Everything else in this session is *applying* these three things to n-payment, Kinetic, OpenX, and bd-team.
