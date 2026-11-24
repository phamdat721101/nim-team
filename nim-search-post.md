# 🔍 Your agent has 40 tools installed. It only needs 3 right now.

**How `nim-skill`'s new `nim-search` primitive closes the "knowledge gap" without a vector database.**

---

## 🧩 The problem, in one sentence

Every tool/skill description an agent host loads costs tokens **every single turn** — whether the task needs it or not. Dump 40 tool definitions into context and:

- 🎯 Selection accuracy **collapses past ~10-25 disclosed tools**
- 🌀 Near-duplicate tools with overlapping vocabulary confuse the model ("semantic collisions")
- 💸 GitHub Copilot recovered **2-5pp on SWE-bench-Verified** just by trimming its MCP surface from 40 tools → 13
- 📉 One measured workflow: raw tool dump = 15,417 input tokens avg → filtered = 3,310 tokens (**-78.5%**, same success rate)

`nim-skill` already ships `nim-index` — a primitive that **measures** this "disclosure tax" and can bake a static, hand-curated subset into a file.

What it *can't* do: answer, live, mid-task — **"of my 40 installed tools, which 3 actually match what I'm doing right now?"**

That gap is `nim-search`.

---

## ⚙️ What `nim-search` actually does

> `nim-search(query, manifest, opts)` → a ranked, size-capped subset of your tools, at the detail level you ask for.

- 📇 **Input**: any free-text query + your existing tool manifest (MCP config or `skills/` tree — reused, not re-parsed)
- 🏆 **Ranking**: BM25-style lexical scoring (term-frequency × inverse-document-frequency × length-normalization) — the same algorithm family search engines used *decades before* vector embeddings existed
- 📊 **3 detail levels**, matching Anthropic's own recommended scheme:
  - `name` — cheapest, just the tool name
  - `name+description` — default
  - `full` — name + description + full input schema (only pay this cost for your actual top candidate)
- 🧯 **Safety floor**: a `minScore` threshold means a low-confidence query returns *nothing*, not a wrong guess
- 🎛️ **Size cap**: `topK` limits how many results ever come back — no accidental re-dump of the whole manifest

```bash
nim-skill search "verify output schema" --detail name+description --top-k 3
```

That's the whole interface. One query in, a short organized list out.

---

## 🚫 Why NOT semantic / embedding search

This is the honest, deliberate part — worth calling out explicitly because it's the opposite of what most tool-search write-ups default to:

- 🔌 **Zero network, zero vector DB, zero embedding API call** — same hard invariant every other `nim-skill` primitive holds
- 📚 **arXiv 2605.15184** ("Is Grep All You Need?") found lexical/grep search **outperforming vector retrieval** in agentic-search comparisons
- 📏 At tool-catalog scale (dozens of short strings, not a million-document corpus), embeddings' real advantage — paraphrase matching — barely shows up; BM25's real weakness barely bites
- 🧱 A future semantic mode is **named, not built** — kept as an explicit v0.8+ candidate rather than shipped speculatively before real usage data says it's needed

**The bet:** deterministic, explainable, offline-first lexical filtering beats a heavier dependency you didn't need yet.

---

## 🔄 How it feeds the LLM in organized structure

This is the "return organized structure" half of the ask — the pipeline end to end:

1. 📥 Agent (or a `ctx.search` call inside the harness) asks a query
2. 🧮 BM25 scores every tool's `{name, description}` tokens against the query
3. ✂️ Result is capped at `topK`, floored at `minScore`, shaped at the requested `detail` level
4. 📤 Output is a **small, ranked, typed array** — `{ name, description?, inputSchema?, score }[]` — not a prose dump
5. 🧠 That array is what actually enters the LLM's context — not the other 37 tools it didn't need

Composable with two primitives already shipped:

- 🧾 **`nim-context`** — the search call's own tokens count against the same per-run budget
- 💾 **`nim-cache`** — a search result can become part of a cache-assembled prompt's static prefix

One measurement, one live filter, one context budget — all talking to each other.

---

## 📈 Where this sits in the Gstack (Garry Tan) frame review

Scored fresh against `nim-skill`'s existing 15-frame rubric — honestly, not inflated:

- ✅ **Convergence (3/3)** — 5 independent dated 2026 sources (Anthropic, an independent replication, arXiv, stackone.com, MDPI) converge on the *same* fix pattern in one research pass — the highest evidence density any single primitive here has cited
- ✅ **Asymmetric "only X" (3/3)** — a local-first, zero-network, zero-vector-DB tool search that composes with an *already-measured* disclosure-tax manifest is a genuinely narrow niche; Anthropic's own reference implementation assumes a code sandbox, this needs neither
- ✅ **Convenience moat (3/3)** — reuses existing adapters/types verbatim; near-zero new surface area to ship
- ✅ **Composability (3/3)** — plugs into `nim-index`, `nim-context`, and `nim-cache` with zero new coupling
- ⚠️ **Cash flow / leader-in-space / structural forcing (2/3 each)** — honestly scored at pre-adoption floor; no external adoption evidence exists yet, same discipline applied to every prior primitive at ship time

**Aggregate: 38/42** on 14 relevant frames — pre-mortem weighted **~3.5/15**, well under the 6/15 ship-it bar.

---

## 🚧 Status check (the honest part)

- 📝 This is a **PRD, not shipped runtime code** — docs-only, awaiting approval, same gate every prior `nim-skill` primitive went through
- 🧪 **Day-30 KPI once shipped**: run `nim-skill search "verify output"` against `nim-skill`'s own 12-tool `skills/` tree — expect `nim-enforcer` to land at/near rank 1
- 🔗 `nim-index measure` tells you the tax exists. `nim-search` is the tool that pays only the slice of it your current task actually needs.

---

**The pattern in one line:** *measure the disclosure tax, then filter live — deterministically, offline, and only as deep as the task requires.*
