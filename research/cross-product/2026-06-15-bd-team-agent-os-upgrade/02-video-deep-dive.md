# 02 — Video Deep-Dive: Garrett (WorkOS) on Studio

> **Source:** [`_ingest/2026-06-15-www-youtube-com-watch/chunk-001.md`](../../../_ingest/2026-06-15-www-youtube-com-watch/chunk-001.md) · YouTube `iUWwcG-C8OU` · Speaker: Garrett, runs product at WorkOS · Length: ~10-min talk
>
> **Locked frame:** WorkOS built **Studio** — an internal LangGraph + Claude Opus agent that lets anyone in the company ask business questions and get back **reusable declarative widgets** instead of one-off SQL queries. Same pattern bd-team needs.

---

## Why Garrett built Studio (the problem)

Recurring company workflow before Studio:

```
Someone has a business question
  → They aren't technical enough to query the data
  → They explain the question + context to an engineer
  → Wait for engineer to write SQL
  → Engineer returns answer
  → "Actually, can you go one layer deeper?"
  → Iterate. Slack thread. Doesn't scale.
```

Existing tooling (Retool dashboards) was rigid — built for one specific question, breaks when someone needs adjacent data.

## What Studio is

**An internal workspace + Slack bot** where anyone in the company asks questions in natural language and Studio:
1. Identifies which tools have the data (Snowflake / Linear / Notion via integration proxy)
2. Runs queries against those tools
3. Returns the answer
4. **If the user wants a reusable view, Studio builds a "widget"** — declarative JavaScript code that renders the UI + makes the underlying API calls

Critical: once a widget is built, **the LLM is no longer in the loop**. Refresh = re-run the API calls; no LLM cost, no LLM unreliability.

## The architecture

```
[ Slack bot OR web dashboard ]
            ↓
       [ Studio API ]  (parses question, kicks off LangGraph)
            ↓
       [ LangGraph orchestrator ]
            ↓
   [ Claude Opus ]  ←  [ Tools + Guidance Layer ]
            ↓
   [ Integration Proxy ]
            ↓
  Snowflake | Linear | Notion | …
            ↓
       [ Convex (state store) ]
            ↓
       [ Widget output ]  (declarative JS code)
```

## The 3 architectural principles (the meat of the talk)

### 1. SEQUENCING

When Studio gets a new question:

1. **Pre-flight checks** — are all the tools connected correctly?
2. **Context check** — does the agent have enough context to answer? If not, **ask clarifying questions**
3. **Determine which tools to call** — go through a checklist
4. **Inject context AT TOOL-INVOCATION TIME** — don't preload all of it

Garrett's exact words: *"You don't want to preload all that context of all your tools cuz it blows out your context window. We inject context around how to use the tool only at the time it decides to invoke a tool."*

Example: Snowflake context is *fairly long* — has database schema, table joins, customer-entity mapping. Only loaded when Snowflake is being called.

### 2. LAYERING

Layered prompts, in order of specificity:
1. **Base prompt** — Studio's defaults (how to behave generally)
2. **Org rules** — company-specific defaults
3. **Per-tool context** — schema + how-to-use, injected at tool-call time
4. **DISTRUST OUTDATED KNOWLEDGE** — explicitly tell the LLM *"go to primary sources, don't rely on what the model remembers about WorkOS"* because product moves faster than training data

The "distrust" rule is critical. The LLM has training-data knowledge of how WorkOS worked at training time, but the product has changed since. Force the agent to check current docs.

### 3. VALIDATION

If the agent is going to write a SQL query → it ALWAYS:
1. Runs the query
2. Validates that data comes back (zero-result queries are common bugs)
3. Only THEN hardcodes it into a widget

This is "pre-validation before deploy". A widget that ships into a dashboard must have been verified to actually return data.

## Other notable patterns

### Widgets are declarative code

> "The widgets are actually code. So it's writing JavaScript that is making the underlying API calls to that service through the tools. So once the widget is created, it is reliable. It is not the LLM running the tool every [time]."

Translation: the agent writes code, not a stateful workflow. The code runs deterministically forever.

### Mix-and-match tools in one widget

A widget can pull from Snowflake AND Linear AND Notion in the same view. The agent figures out the joins; the widget hardcodes the integration calls.

### User access control (today: per-user. Soon: org-level)

Today: each Studio user connects their own Snowflake, Linear, Notion — annoying.
Soon: WorkOS Pipes (their own product) provides org-level integrations with role-based default access. *"By default in Linear you get read-only. Admin role gets edit."*

### No RAG database

> "There's no RAG database for us in all of this. We're just invoking tools directly with just context on top."

Translation: the value isn't a vector store of historical answers — it's smart context-injection at tool-call time.

### Evals in staging + production

Same evals run in both environments. *"That way we get the same experience when we're developing Studio versus when our teammates are using it."*

### Cost tradeoff: they pay for Opus

> "Opus outperforms better than other models so much that... trading the cost off would trade off quality in a way that we wouldn't deem acceptable."

Translation: do not skimp on the planning model. Quality of the orchestration model dominates total cost-of-ownership.

## What this means for bd-team

Five direct mappings:

| WorkOS Studio | bd-team analogue |
|---|---|
| Slack bot front-end | Telegram bot for Pham (already on Telegram all day) |
| Snowflake + Linear + Notion proxies | `_brain/` + `research/` + `_ingest/` + GitHub repos + Substack analytics |
| LangGraph + Claude Opus | LangGraph + Claude Opus (for plan) + Claude Sonnet (for execution) |
| Reusable widgets | Reusable workspace dashboards (lighthouse-pipeline.html / cash-arrival.html / weekly-retro.html) |
| Sequencing + Layering + Validation | The 3 missing layers in our current `_brain/` |

## The 1 quote to keep

> *"You don't want to preload all that context of all your tools cuz it blows out your context window. We inject context around how to use the tool only at the time it decides to invoke a tool."*

This is the single most important architectural principle for a 1-person operator like Pham who has ~1M LOC of code + ~800K of markdown across 4 monorepos. We cannot preload everything; we must inject contextually.
