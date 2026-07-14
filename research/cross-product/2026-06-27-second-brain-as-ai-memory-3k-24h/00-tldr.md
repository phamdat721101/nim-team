# 00 — TL;DR

## The thesis in 5 sentences

1. **Today (Jun 27 2026)** Paul Yushin (Decoding AI) + Louis-François Bouchard (Towards AI) published the open-source **AI Research OS workshop** at [`github.com/iusztinpaul/ai-research-os-workshop`](https://github.com/iusztinpaul/ai-research-os-workshop) — the *"second brain as living research memory"* thesis goes mainstream with code.
2. **Pham already ships 2 of their 3 layers in production**: [`brain-skill`](https://github.com/phamdat721701/brain-skill) (MIT, ingest layer, 8 agent hosts) + [`sui-memory`](https://github.com/phamdat721701/sui-memory) (live on-chain marketplace at `api.openx.so/v3/memory/marketplace` + MCP gateway at `api.openx.so/mcp` + 7 paid tools + USDC settlement + 43/43 Move tests passing).
3. **Market is hot**: Obsidian 1.5M MAU (+22% YoY); Mem0 $249/mo Pro; Zep $25/10K credits / $3,750/yr; MemPalace 36K GitHub stars in 5 days of launch; Anthropic Agent Skills shipped 345+ packages across 13 tools (Claude Code + Cursor + Codex + Gemini + Kiro + OpenCode + Hermes + Factory + GitHub Copilot + Goose + Roo Code + Amp + Mistral Vibe).
4. **Locked play**: ship `openx-memory-skill` v0.1 in **4 hours** — a single MIT, npx-installable Anthropic Agent Skill that wires brain-skill ingest + the 7 sui-memory MCP tools into a Claude Code / Cursor / Codex / Kiro / Gemini / OpenCode / Hermes / Factory drop-in, PARA-method compatible, **per-query USDC settlement at 100× lower cost than Mem0/Zep**.
5. **24-hour cash plan**: 5 stacked sub-plays — (A1) ship the skill + GitHub repo + Substack post + Twitter thread riding Paul Yushin's launch wave; (A2) bilingual Substack #15 with Vietnamese sponsored variant; (A3) 8 named outbound DMs (Paul + Louis-François + 6 founder friends); (A4) one-shot pilot setup at $1K-$3K per close; (A5) paid MCP tip jar on hypermove.dev/memory-demo. Weighted EV ~$2,800; ~70% probability of clearing $3,000 stretch up to $5,000.

## The single picture

```
       Decoding AI / iusztinpaul / ai-research-os-workshop   ← published TODAY
                 (V1 ingest + V2 deep research + V3 wiki)
                                ⇣
   ┌──── Pham already ships ────┴────── Pham still missing ──────┐
   │                                                              │
   ▼                                                              ▼
brain-skill                                              wiki synthesis layer
(MIT, ingest, 8 hosts,                                   (V3 = raw + index.yaml
~/.brain-skill/bin/...)                                   + concepts/entities/
                                                          comparisons/notes)
   │
   ▼
sui-memory                                               openx-memory-skill v0.1
(live on-chain marketplace                               4-hour build:
 + MCP gateway + 7 paid tools                            • fork brain-skill repo
 + USDC settlement + 43/43 Move)                         • add 7 sui-memory MCP
                                                            tool wiring
                                                         • PARA-method SKILL.md
                                                         • 8-host install scripts
                                                         • lighthouse README +
                                                            Substack + demo gif
```

## Why $3K-in-24h is achievable

| Constraint | This stack's advantage |
|---|---|
| Need cash by H+24 | ~70% of cash-arrival channels are *replies-to-already-warm-people* (Paul/Louis + 6 friend founders). |
| Open-source only | brain-skill + sui-memory + n-payment are all MIT shipped. Marginal new code today is ~600 LOC ship + ~300 LOC repo glue. |
| Distinct from competitors | Mem0/Zep/MemPalace ship SaaS only. Pham ships **MIT + on-chain settlement + per-query USDC** — different category entirely. No price comparison needed; structurally cheaper at scale + structurally trustless. |
| Paul Yushin's wave is real | His prior workshop has Deep Research + Writing Workflow as MCP servers — Pham's stack ships 7 sui-memory MCP tools live. Composition is *natural*, not contrived. |

## Top 3 risks (full pre-mortem in `06-`)

1. **Paul Yushin doesn't reply within 24h** (~75% probability) → still worth the DM; GitHub Issue ships as the artifact regardless.
2. **Founder DMs convert <2 closes** (~30%) → A1 Substack + A5 tip jar are the tail; A4 pilot setup is the single highest-EV channel.
3. **`openx-memory-skill` ship slips beyond H+4** (~25%) → the 7 sui-memory MCP tools are already running on `api.openx.so/mcp`; the skill is glue code. If H+4 misses, ship at H+6 and compress downstream by 2h.

## What walks away even if $3K misses

Regardless of cash close, the session ships **6 long-term-valuable artifacts**:

1. `openx-memory-skill` MIT repo on GitHub (becomes Q3 distribution channel).
2. Substack #15 (EN + VN) entering the second-brain × on-chain-memory conversation.
3. Twitter thread tagging @iusztinpaul + @Bouchardio + @walrus_xyz + @SuiNetwork + @MystenLabs.
4. Paul Yushin / Louis-François Bouchard partnership outreach record.
5. hypermove.dev/memory-demo lighthouse paid MCP page.
6. bd-team workspace research session (this folder) as the playbook for next-time.
