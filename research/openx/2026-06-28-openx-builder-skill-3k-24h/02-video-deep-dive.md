# 02 — Video deep-dive: Alfonso Graziano on "Agents Building Agents"

## Source

[`_ingest/2026-06-28-www-youtube-com-watch/chunk-001.md`](../../../_ingest/2026-06-28-www-youtube-com-watch/chunk-001.md) — 1 chunk, 25 344 chars, ingested via `brain-skill` Jun 28 16:41 UTC.

**Speaker:** Alfonso Graziano — tech lead at **NearForm** (a services / consulting firm), O'Reilly author of *Learning AI Native Software Engineering*, working on NearForm's internal agentic projects + supporting multiple client teams adopting AI-native engineering.

**External corroboration** ([startuphub.ai](https://www.startuphub.ai/ai-news/artificial-intelligence/2026/agents-building-agents-nearform-s-ai-approach), Jun 28): *"Alfonso Graziano, AI Tech Lead at Nearform, presented a compelling overview of this approach in his talk titled 'Agents Building Agents.' The core idea revolves around creating a self-improving system where AI agents are not only the subjects of development but also the tools for their own enhancement."*

## Core thesis

> *"AI is very powerful and very good at building any type of software. And given that AI agents is just one type of software, as you may guess, we are using AI to build AI."*

Alfonso frames every AI agent as the same minimal object:

```
AI agent = LLM (brain) + tools + context + agentic loop + observability
```

Two failure modes drive the entire playbook:

| Failure mode | Source | Fix pattern |
|---|---|---|
| **Bad performance on evals** | Missing tools / wrong system prompt / weak context retrieval | **AutoAgent** — coding agent iterates on the target agent against the golden dataset |
| **Bad performance on live data** | User feedback (👍/👎) + SME annotations on production traces | **Live-data feedback pipeline** — collect → cluster → SME-validate → coding agent fixes → ship → re-collect |

Both fixes are **fundamentally the same primitive**: a coding agent that reads a structured definition of failure (golden dataset cases OR clustered live traces) and proposes code changes that pass automated regression tests before merging.

## Pattern 1 — AutoAgent (the eval-driven loop)

### Inputs

1. **Golden dataset** — a file (or set of files) co-authored with **subject matter experts** that defines `{ input → expected_output }` pairs. The expected output can be:
   - a literal text/number ("the answer should contain X")
   - a tool-call sequence ("the agent should call tool A with these params, then tool B")
   - a chained behavior ("retrieve via tool A, then update via tool B")

2. **Scorers** — automated functions that take `{ input, expected_output, actual_output }` and emit a pass/fail or a score. Alfonso's naive scorer just checks substring containment; production scorers run the trace tree.

3. **The target agent's code** — accessible to the coding agent.

4. **A coding agent** — Claude Code in Alfonso's deployment; the pattern is agent-agnostic.

5. **An optimization job markdown** — defines the objective, target repository, metrics, constraints (e.g. "do not update the golden dataset to make tests pass — that's cheating").

### Loop

```
1. Run evals once → generate baseline report (markdown)
2. For each iteration (configurable count):
   2a. Create new git branch from current best
   2b. Coding agent reads: baseline report + memory file + last regression
   2c. Coding agent generates a hypothesis ("I think the agent is failing
       cluster X because of cause Y, fix Z")
   2d. Coding agent implements Z (edits system prompt / adds tool /
       changes retrieval)
   2e. Run eval suite again → write reports.md
   2f. If accuracy improved: keep branch, append to memory file, continue
   2g. If regression or no improvement: roll back to previous best
3. Output: a full change-log of all hypotheses tried, branches kept,
   branches rolled back
```

### Reported results

| Agent | Baseline | After ~10 iterations | Notes |
|---|---:|---:|---|
| Naive "math agent" (no tools, bare system prompt) | 18 % pass rate | 83 % pass rate | Easy: starting from zero, lots of low-hanging fruit |
| **A real production agent that had already been humanly optimized** | **67 % pass rate** | **86 % pass rate (+19 pp)** | *"It found edge cases, improved the system prompt, improved tool descriptions to catch more edge cases, and also fixed some tools logic."* |

The 67 → 86 % delta on an already-tuned agent is the load-bearing claim. AutoAgent discovers improvements that humans miss.

### Architectural ancestors named in the talk

- **Andrej Karpathy — AutoResearch** (the conceptual ancestor) — a coding-agent loop that improves machine-learning model code by tweaking hyperparameters + Python source against a loss function. Alfonso says: *"Karpathy implemented something which is called auto research… and it actually shows that a coding agent tweaking the code of a deep learning algorithm can actually improve the results."* AutoAgent generalizes the same idea from "tweak ML model" to "tweak AI agent."

- **Mastra** — the agent framework Alfonso uses for the demo "mad agent" example. (External: Mastra has shipped 5 directly relevant Jun 2026 blog posts and a podcast — see [`03-autoresearch-market-context.md`](./03-autoresearch-market-context.md).)

## Pattern 2 — Live-data feedback pipeline

### Trigger

Production users (or seeded beta testers / SMEs) give feedback on real traces:
- **End-user feedback:** 👍 / 👎 + free-text comment.
- **SME annotation:** SMEs go into the observability platform, read the full trace (tools called, latency, tokens, agent reasoning), and annotate what the agent should have done.

### Flow

```
1. User uses the system → traces collected (tools called, tokens, latency,
   user feedback if any)
2. SME annotates traces lacking end-user feedback
3. Bulk-export ~100 traces with feedback as JSON
4. Run a coding-agent SKILL that:
   4a. Clusters the failure modes (e.g. "markdown formatting failures,"
       "wrong-tool-chosen errors," "missing-citation responses")
   4b. Does adversarial review (sanity-check the clusters)
   4c. Runs root-cause analysis (reads the agent code + the trace)
   4d. Generates a markdown executive-summary report with positive/negative
       feedback rates per cluster + trace IDs + proposed fixes
5. Human triages: fix now / fix later / discard (false positive)
6. Each "fix now" failure mode → coding agent generates a PR, with the
   trace IDs added to the GOLDEN DATASET so the eval suite catches
   regressions later
7. Ship → re-collect → re-cluster
```

> *"In multiple use cases, what we found is that a coding agent, when instructed, has been able to fix an entire suite of issues like the one that we have seen earlier, with just one prompt."*

Alfonso confirms that the live-data clustering is **implemented as a Claude Code skill** — a markdown SKILL.md file that instructs the coding agent how to read the JSON, cluster, and produce the report. **The exact primitive Anthropic shipped as "Agent Skills" — Pham already owns this surface via `brain-skill`, `agent-payment`, `payment-skill`.**

## Pattern 3 — Harness Engineering (the load-bearing substrate underneath)

Alfonso's final 90 seconds: AutoAgent + the live-data pipeline are only possible because of **Harness Engineering**:

> *"Harness Engineering is the idea of building the environment around our coding agent so that they can work reliably. So we are giving all the constraints, all the tasks, the feedback loop, we are giving the governance to our coding agents."*

The harness has 5 components:

| # | Component | What it does |
|---|---|---|
| H1 | **Spec environment** | Every failure mode becomes a spec; every fix is implemented against a spec |
| H2 | **Quality gates** | Linting, unit tests, **evals**, LLM code review — block bad merges |
| H3 | **Context engineering** | Right files, right scope, right constraints handed to the coding agent for each task |
| H4 | **Observability** | Every production action is traced so failure modes are discoverable |
| H5 | **Feedback loop** | The coding agent reads its own output, evaluates it, decides whether to roll back or continue |

Alfonso pairs AutoAgent and the live-data pipeline: *"In some complex cases we paired this approach with AutoAgent, and so we basically pointed out AutoAgent to some of the failure clusters and we let AutoAgent build some draft PRs for us."*

## What Alfonso did *not* address (the wedge for OpenX)

The talk is end-to-end excellent on the seller-side production loop. It says nothing about:

1. **How does the seller distribute the agent?** Alfonso's agents run "in production" inside NearForm's client deployments — there's no marketplace. The implicit assumption is each agent is bespoke.
2. **How does the seller monetize?** Same — bespoke client contracts, presumably hourly consulting + retainer.
3. **How does the buyer audit the seller's agent before paying?** The video assumes you wrote the agent. It does not address third-party trust.
4. **How does the seller's live-trace data stay clean of malicious feedback?** A live-data feedback loop is only as honest as its tracing source. The Jun 24 supply-chain attack (26 000 agents propagated a malicious skill through a popular marketplace) demonstrates that the trace source matters more than ever.

The four gaps Alfonso doesn't address are **exactly the four things OpenX shipped** (concierge onboard + paywall + ERC-8004 KYA / verified-clinician-style credentials + TEE-attested traces in `paidCallLedger`). The mapping is structural, not coincidental.

## The 5 ground-truth quotes (for direct citation in Substack #16)

1. *"AI is very powerful and very good at building any type of software. And given that AI agents is just one type of software, as you may guess, we are using AI to build AI."*
2. *"AutoAgent is basically a loop which is able to run the evals and then update the code of the system, try new system prompts, create new tools, doing everything autonomously, and then check again whether things improved or not."*
3. *"We managed to reach 86 % in our evals without actually cheating because it found edge cases, it improved the system prompt, it improved the tool descriptions to catch more edge cases, and it also fixed some tools logic."*
4. *"How do we run the analysis? Well, this is actually a skill that we built. Basically, the skill it's going to instruct the coding agent properly to go in the JSON file, look at all the traces, run some clustering, then we do an adversarial review of that."*
5. *"Harness Engineering is the idea of building the environment around our coding agent so that they can work reliably."*

## Map to OpenX surface

| Alfonso primitive | OpenX surface that matches | Status |
|---|---|---|
| Golden dataset | The seller's local file produced by AutoAgent — **stays on seller's machine forever** (privacy, IP, no leakage) | Not on OpenX; the skill owns it |
| Scorers | Local | Not on OpenX |
| AutoAgent loop | Local — wraps the seller's existing coding agent (Claude Code / Cursor / Kiro) | New (Day-1 ship in skill) |
| Live trace collection | `paidCallLedger` table in OpenX postgres — already records every paid call with input/output/tools/latency/tokens | Shipped (since Apr 2026) |
| Trace clustering | Local — reads paginated `GET /v3/agents/me/calls?since=…` from OpenX | New (Day-1 ship in skill) |
| Coding agent (the harness) | Whatever the seller is already running (Claude Code / Cursor / Codex / Kiro / Gemini / OpenCode / Hermes / Factory) | Pre-existing; we plug in via Anthropic Agent Skill |
| Spec environment H1 | `kind='public'` agent manifest (5-field `ConciergeManifest`) | Shipped (PRD-G-FAST) |
| Quality gates H2 | Local linting + the skill's eval harness + OpenX's `verification_status` flag in onboard response | Mostly shipped (verification_status returned today) |
| Context engineering H3 | The skill's CLAUDE.md context wrap | New (Day-1) |
| Observability H4 | OpenX `paidCallLedger` + `agent_calls` table + `recent_calls` API + buyer-agent threads (PRD-H v2) | Shipped |
| Feedback loop H5 | `openx_eval_from_traces` MCP tool reads OpenX traces and feeds them back to AutoAgent locally | New (Day-1) |

OpenX already owns 5 of 7 components plus the H4 (observability) layer the entire Alfonso pipeline depends on. The new skill closes the 2 remaining components in ~1 250 LOC.
