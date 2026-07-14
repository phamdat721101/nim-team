# 02 — Decoding AI Video Deep-Dive + AI Memory Market State Jun 2026

## Part A — Decoding AI workshop teardown

**Source:** [`_ingest/2026-06-27-www-youtube-com-watch/`](../../../_ingest/2026-06-27-www-youtube-com-watch/) (brain-skill ingest of YouTube `ZRM_TfEZcIo`, 1 chunk, ~13.5K chars).

### Hosts

- **Paul Yushin** ([@iusztinpaul](https://github.com/iusztinpaul)) — Founder + CEO of [Decoding AI](https://decodingai.io), bestselling co-author of *The LLM Engineer's Handbook*. **Today shipped:** [`github.com/iusztinpaul/ai-research-os-workshop`](https://github.com/iusztinpaul/ai-research-os-workshop) → *"How to turn your Second Brain into a living research memory that your agents maintain. Workshop with slides, video and code."*
- **Louis-François Bouchard** ([@Bouchardio](https://x.com/Bouchardio)) — Co-founder + CTO of [Towards AI](https://towardsai.net), creator of *What's AI* YouTube channel, author of *Building AI Systems for Production*.

### The locked thesis (their words, verbatim)

> *"I spent 18 months turning my second brain into my living research memory. Let me explain. So, within my second brain, I currently have over 5,000 notes in Obsidian and another 5,000 notes in Readwise and some scattered in Notion and Google Drive. And all of this is growing on every week 250 files per month. And this is what I want."*

> *"I want the system to actually be anchored into my personal notes, into my personal values, into my personal faith. I want the system to be personal to reflect my own thoughts."*

> *"With an agent, the context window becomes everything, the database, the file system, the memory, the reasoning space. It has to do it all, and when you stop the conversation, it loses everything. And the thing is that we don't need necessarily to provide more and more and more context for a better research. **You need a proper memory and context management, and ideally some personality with it**."*

### The 3-version evolution (their architecture)

**V1 — Static research.md** (initial scope: build 35 lessons for their AI Engineering course)
- Input: `topic` + golden links (manually handpicked).
- Algorithm: scrape golden links → seed deep-research orchestrator → main agent + N parallel question agents → Gemini-grounded Google query rounds → executive summaries → rank by signal × topic relevance → fully scrape top-K → compile to single flat `research.md`.
- Output: 1 static markdown file per lesson.
- **Limit:** flat, static, expensive to regenerate.

**V2 — Second brain + public web deep research**
- Same loop, but queries target the user's Obsidian / Readwise / Notebook LM / GitHub vault FIRST + public web SECOND.
- Input collapsed to just `topic` (no golden links needed — second brain IS the golden links).
- Output: still `research.md` but with second-brain provenance.
- **Limit:** still static; cannot evolve from follow-up questions.

**V3 — Living wiki ("the AI Research OS")**
- Input: `sources` (Obsidian + NotebookLM + Google Drive + YouTube + Notion + custom URLs via Bright Data).
- Algorithm: same deep research → **store each source's raw chunk INDIVIDUALLY** + create `index.yaml` catalog + generate `wiki/` derivatives (concepts/entities/comparisons/notes).
- Output: a queryable, alive wiki where **every question leaves a trace** (LLM creates new concept/note/comparison files in the wiki, tracks each question in a log).
- **Critical structure** (verbatim):
  ```
  wiki/
  ├── raw/                    # immutable raw data — LLM never touches
  ├── index.yaml              # catalog with summaries + metadata per source
  └── wiki/
      ├── sources/            # executive summaries per raw source
      ├── concepts/           # extracted concepts (e.g. "tool registry", "sandboxing")
      ├── entities/           # named entities (e.g. "OpenCode", "MCP")
      ├── comparisons/        # auto-generated comparisons between concepts
      └── notes/              # answers to user questions, with traces
  ```
- Lookup hierarchy: agent reads `index.yaml` summary → if needed reads source-summary in `wiki/sources/` → if needed reads `wiki/{concepts,entities,comparisons,notes}` → only if STILL needed reads `raw/`. **Token-efficient by design.**

### Their stated weaknesses (the gap Pham closes)

> *"It's still rough at some points... it needs more connectors... Google Drive, Notion, Slack, and tons of other connectors that could be useful to you. But to be honest, it's not really useful to me and my current workflow."*

> *"It's still obviously a builder workflow. You use it through Cloud Code and Codex... not a final polished product with a nice UI, nice UX."*

> *"It's hard to know which sources are outdated or weak or strong compared to some other system that we built."*

### Their stated business model (the gap Pham fills)

> *"We actually build all of that into another product that you can even build yourself. Because we created a course called **Agent Engineering** where we build a similar deep research system... A very in-depth course where I assume it takes around 60 hours to complete with a final project being the multi-agent system I just described."*

**They sell a 60-hour course (Towards AI Academy) that builds a similar system from scratch.** Their open-source workshop is the lead-magnet.

### Their PARA method (Tiago Forte)

> *"In my particular use case, I use the PARA method coined by Tiago Forte where all my data is structured between project, areas, resources, and archive."*

**This is exactly the L4 namespace structure sui-memory ships in production** (`cog-l4-{agent}` for general PARA brain + `cog-l4-{agent}-{buyer}` for per-buyer slot).

### Pham's 4-bullet response

1. **Layer 1 (V1 ingest) — already shipped, MIT** as `brain-skill` with 8 agent hosts vs Decoding AI's Claude-Code-only plugin.
2. **Layer 2 (V2 second brain query) — partially shipped**: brain-skill ingests Obsidian/YouTube/PDFs but no deep-research orchestrator yet. **Pham doesn't need to build the orchestrator — Decoding AI just open-sourced it.** Pham wraps theirs.
3. **Layer 3 (V3 living wiki) — the gap**: ship `openx-memory-skill` v0.1 as a thin Anthropic Agent Skill that consumes brain-skill `./knowledge/` output + invokes the 7 sui-memory MCP tools + generates the wiki derivatives. **Crucially: each wiki entry is also publishable as a paid-per-query MemWalBrain on sui-memory's on-chain marketplace.**
4. **Composition** (their stack ⊕ Pham's stack): user runs Decoding AI's `agentic-research-OS` plugin → it generates the wiki → user runs `openx-memory-skill publish-wiki ./my-wiki` → wiki is now a paid MemWalBrain on `api.openx.so/v3/memory/marketplace` earning USDC per agent query.

## Part B — AI Memory market state, Jun 2026

### The four named competitors

| Vendor | Pricing | Architecture | Distribution |
|---|---|---|---|
| **Mem0** | $249/mo Pro; graph features Pro-gated | Retrieval-based memory architecture; "166 tokens / 72% savings"; 1,764 tokens per conversation; "the token-efficient memory algorithm" | Hosted SaaS + open-source library |
| **Zep** | $25 / 10K credits; $312-$3,750/yr Flex+ | Graph-centric knowledge, temporal relations | Hosted SaaS |
| **Letta** | Closed SaaS pricing | Memory blocks + autonomous editing | Hosted SaaS |
| **MemPalace** | Open-source, MIT | Local-first; **36,000 GitHub stars in 5 days post Apr 5 launch** | Local-first developer tool |
| **Manus** | Closed SaaS | Full agent loop; memory included | Hosted SaaS |
| **Hindsight** ([Vectorize.io](https://vectorize.io/articles/hindsight-second-brain-backend)) | Hosted SaaS | "Memory backend that does what your vault can't" — capture observations + auto-consolidate + reconcile contradictions | Hosted SaaS backend |

### Anthropic Agent Skills — the dominant primitive

- Anthropic launched [Agent Skills](https://claude.com/blog/skills) in October 2025, GA across Claude Code + Claude API.
- [`claude-skills`](https://github.com/anthropics/skills) library: **345+ production-ready packages** across **13 tools** (Claude Code + Codex CLI + Codex App + Factory Droid + Gemini CLI + OpenCode + Cursor + GitHub Copilot CLI + Goose + Roo Code + Amp + Mistral Vibe + Spring AI + Databricks Genie Code + Snowflake Cortex Code).
- [skillsmp.com](https://skillsmp.com/) ships an "Agent Skills Marketplace" with create/edit/optimize/run-evals/benchmark tooling.
- **Anthropic blog quote (Oct 2025)**: *"As these agents become more powerful, we need more composable, scalable, and portable ways to equip them with domain-specific expertise."*

### Obsidian × MCP × Second Brain × Jun 2026 — the dominant pattern

| Surface | Source | Date | Snippet |
|---|---|---|---|
| Obsidian 1.5M MAU +22% YoY | codewithseb.com | Mar 2026 | *"Obsidian crossed 1.5M monthly users with 22% YoY growth. Smart Connections, Copilot, Khoj AI, and now Claude Code MCP — the developer PKM stack is finally mature."* |
| Build an AI Second Brain on Mac in 2026 | shadow.do | Jun 7 2026 | *"An AI second brain is a personal knowledge system that captures what you say, see, and read, stores it in a format your tools can index, and lets an AI retrieve it on demand."* |
| Obsidian + 13 Kimi Agents | youmind.com | Jun 10 2026 | *"Familiar"* — local-first AI knowledge system with scheduled workflows + MCP integration |
| Obsidian AI Second Brain Complete Guide | nxcode.io | Feb 2026 | *"Claude Code + MCP is the power combo: connecting Claude Code to your Obsidian vault via MCP lets an AI agent read, search, create, and modify notes directly from the command line."* |
| CF-Second-Brain on GitHub | creativefabrica/CF-Second-Brain | Mar 2026 | *"MCP server that gives your AI coding assistant persistent memory through an Obsidian vault."* |
| Autonomous Second Brain × Claude Code | youmind.com | Jun 18 2026 | *"By using Claude Code as a 'night shift' agent and Obsidian as the interface, you can transform raw notes into a structured, linked second brain automatically."* |

### PARA method × AI agent native

- Tiago Forte's PARA (Projects / Areas / Resources / Archives) is the canonical PKM structure (book published 2022).
- Taskade, Skywork AI, Get Alfred, Fabric.so, Web Highlights all ship PARA + AI agent integrations as standard product.
- **sui-memory's L4 namespace (`cog-l4-{agent}-{buyer}`) is literally PARA-compatible by construction** — the per-buyer L4 slot maps to per-Project namespace, the global L4 maps to per-Area/Resource namespace.

### The market gap

| Existing offering | What's missing |
|---|---|
| Obsidian + MCP guides (codewithseb, nxcode, youmind) | Always **personal-only**; no marketplace; no paid query; no per-query monetization |
| Mem0 / Zep / Letta / Manus | Hosted SaaS only; vendor-locked; no portable memory across vendors; **no per-query economics** |
| MemPalace (36K stars Apr 5 launch) | Local-first MIT but **no monetization channel** — devs build memory but cannot earn from it |
| Decoding AI workshop (today, Jun 27 2026) | Workshop + course; no marketplace; no per-query monetization; runs in Claude Code only |
| sui-memory (Pham) | **Live on-chain marketplace + paid MCP + USDC** but no Obsidian/PARA-friendly publish flow |

### Pham's empty quadrant

| | Local-only | Marketplace |
|---|---|---|
| **No paid query** | MemPalace, Obsidian+MCP guides | (n/a) |
| **Per-query paid** | Mem0/Zep/Letta SaaS | **← sui-memory + openx-memory-skill (only Pham occupies this)** |

**The single empty quadrant in Jun 2026 is "per-query paid on-chain marketplace for second-brain wikis."** That's what `openx-memory-skill` v0.1 ships in 4 hours — riding Paul Yushin's wave.

## Part C — The 24h opportunity

### Why "today" is the window

1. **Paul Yushin shipped today** — his repo gets max attention in 24-48 hours. Pham's "I plugged the AI Research OS into an on-chain memory marketplace" Substack/Twitter timing matches his exact wave crest.
2. **Anthropic Agent Skills are mainstream** — 345+ packages across 13 tools. brain-skill already follows the Anthropic SKILL.md format. Adding 7 sui-memory MCP tool wiring = trivial Skill upgrade.
3. **The 8-host install pattern is proven** — brain-skill already drops `SKILL.md` into 8 agent dirs. Fork the setup script + rename to `openx-memory-skill` + update SKILL.md content = 1 hour of work.
4. **Mem0 / Zep / MemPalace are the comparison set** — Pham's "100x cheaper per query + verifiable on-chain receipts + MIT" positioning is structurally defensible.
5. **24h cash channels are warm** — Paul/Louis-François are addressable (X reply + GitHub Issue); 6 founder friends from prior $1K-in-24h plan (Jun 24) are pre-warmed.

### Why $3K is the right target

- Mem0 lowest paid tier is hundreds of dollars/month — selling "1-day pilot to set up your team's on-chain memory marketplace" at $1K-$3K is 1-3 friend closes.
- Vietnamese sponsored Substack variant clears $500-$1.5K at 30-40% close rate.
- Single high-conviction enterprise tip at $1-3K via Paul Yushin partnership (long shot, but lottery-ticket EV).
- **Stretch upside**: if Paul Yushin replies favorably + retweets + lighthouse partnership emerges = $5K-$25K Q3 consulting pipeline opens (not counted in 24h cash math, but cited as the "what walks away" bonus).
