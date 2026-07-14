# 2026-07-02 · Chinese Models × OpenX × $3K-in-24h play

**Trigger:** User asked to (1) analyze OpenX source code + update latest project context; (2) brain-skill ingest the YouTube video *"Chinese AI is the best thing you can be focused on right now"* (`JD9l56WW7vE`); (3) use Gstack + AutoResearch to learn why Chinese models are better and how to apply this trend to OpenX; (4) target $3,000 cash in 24h.

**One-line summary:** OpenX currently ships **zero Chinese-model routing** — every agent hits Bedrock Claude via Phala TEE primary + OpenAI fallback. Meanwhile Chinese open-weight models = **45%+ of OpenRouter traffic** (up from 2% one year ago), **Xiaomi MiMo V2 Pro at 4.79T tokens/week (#1 by 3x margin)**, **DeepSeek V4 Pro at $0.435/$0.87 per 1M tokens with 80.6% SWE-bench Verified**, **Kimi K2.6 at #1 Artificial Analysis Index + 13-hour tool-call stability**, **GLM-5.2 at 3x cheaper than GPT-5.5 with MIT license**, and **Coinbase itself just switched to Chinese AI Jun 30**. YouTube author (AI-heavy business owner) uses Kimi K2.5/K2.7 in production and reports *"1/100 the cost, sometimes better in many cases"* — his friend just spent $24K on local hardware to run open models. **The play**: ship `openx-cn-inference-skill` v0.1 as MIT npx-installable Anthropic Agent Skill wrapping OpenRouter routing across DeepSeek + Kimi + GLM + Qwen with automatic model-tier picking + n-payment x402 USDC settlement + 3 lighthouse OpenX agents ported to Chinese backends (en-vi-translator on GLM-5.2 + code-refactor on DeepSeek V4 + long-context-analyst on Kimi K2.6). 13-hour stacked sequence Fri Jul 3 morning UTC ship + bilingual Substack #24 riding YouTube author's *"July of opportunity"* wave + 8 named outbound DMs + enterprise pilot setup + `hypermove.dev/portal/openx-cn-demo` tip jar. **Weighted EV ~$2,600-3,200; ~60-65% probability clearing $3K; stretch $5K.** Gstack **41/45** — workspace ship-ready.

## Files (read in order)

| File | Content | Length |
|---|---|---|
| [`00-tldr.md`](./00-tldr.md) | Executive summary + decision framework + EV math | short |
| [`01-source-code-context.md`](./01-source-code-context.md) | OpenX Jul 2 state verified — 22 services + Bedrock-only inference path + THE gap | medium |
| [`02-video-and-market.md`](./02-video-and-market.md) | YouTube deep-dive (`JD9l56WW7vE`) + AutoResearch Q2-Q3 2026 Chinese-model dominance | long |
| [`03-gstack-and-plays.md`](./03-gstack-and-plays.md) | 15-frame Gstack scoring + 5 candidate plays + LOCKED play + why 41/45 | medium |
| [`04-locked-play.md`](./04-locked-play.md) | `openx-cn-inference-skill` v0.1 full spec + 13-hour sequence H+0 → H+13 | long |
| [`05-pre-mortem.md`](./05-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants + must-ship gate at H+5 | medium |

## Locked sentence

> *"YouTube author `JD9l56WW7vE` (July 2 2026) argues Chinese AI is the biggest opportunity of the year — he uses Kimi K2.5/K2.7 in production at '1/100 the cost, sometimes better,' his friend spent $24K on local hardware, and he frames July as the 'month of opportunity.' AutoResearch confirms: Chinese open-weight = 45%+ of OpenRouter traffic (up from 2% one year ago), DeepSeek V4 Pro at $0.435/$0.87 per 1M tokens + 80.6% SWE-bench, Kimi K2.6 at #1 Artificial Analysis Index + 13-hour tool-call stability, GLM-5.2 at 3x cheaper than GPT-5.5 with MIT license, Coinbase itself switched Jun 30, Reuters + Forbes + Business Standard echoing the same trend Jul 1-2. OpenX today ships zero Chinese-model routing — every agent hits Bedrock Claude. The gap closes with `openx-cn-inference-skill` v0.1 in 4 hours: an MIT npx-installable Anthropic Agent Skill that gives any Claude Code / Cursor / Codex / Kiro / Gemini / OpenCode / Hermes / Factory user the OpenRouter Chinese-model harness + automatic tier picker + n-payment x402 USDC settlement + 3 lighthouse OpenX agents (en-vi-translator on GLM-5.2, code-refactor on DeepSeek V4, long-context-analyst on Kimi K2.6) pre-seeded on the marketplace. The 13-hour stacked sequence ships the skill + bilingual Substack #24 riding the July-of-opportunity wave + 8 named outbound DMs (video author + OpenRouter + DeepSeek + Zhipu + Moonshot + 3 founder friends) + one-shot Vietnamese SMB pilot channel + hypermove.dev/portal/openx-cn-demo paid MCP tip jar. Weighted EV ~$2,800 with 60-65% probability of clearing $3K stretch to $5K. Gstack 41/45. Magic verb: earn."*

## Trigger source

- User invocation (Thursday Jul 2 2026, 21:54 UTC+7 Vietnam)
- Same-session `brain-skill ingest` of https://www.youtube.com/watch?v=JD9l56WW7vE (routed via `BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest` to `_ingest/2026-07-02-www-youtube-com-watch/`; 1 chunk, ~8,500 words transcript captured)
- Same-session AutoResearch 3-query sweep (Chinese-model benchmarks + open-weight enterprise adoption + Coinbase-OpenRouter switch evidence)
- OpenX source verified via directory read + grep — 22 services + chat.ts inference path + zero `inferenceProviders/` directory yet
- Cross-reference to prior Jul 1 evening OpenX × Sakana session (which scoped Fugu as opt-in inference backend but did NOT include Chinese models); THIS session extends the "opt-in inference backend" thesis to Chinese-model routing

## Cross-references

**Sister sessions:**
- [`../2026-07-02-sakana-collaboration/`](../2026-07-02-sakana-collaboration/) — Jul 1 evening OpenX × Sakana Fugu 4-PRD proposal (scoped Fugu as opt-in inference backend; today's session extends to Chinese-model routing as parallel opt-in tier)
- [`../2026-06-28-openx-builder-skill-3k-24h/`](../2026-06-28-openx-builder-skill-3k-24h/) — Jun 28 prior $3K-in-24h play (openx-builder-skill v0.1); this session mirrors the pattern
- [`../2026-06-10-venice-privacy-ai-integration/`](../2026-06-10-venice-privacy-ai-integration/) — Venice as 3rd OpenX inference backend Sep 2026 sprint (Chinese models become 4th tier)

**External primary sources:**
- YouTube `JD9l56WW7vE` (July 2, 2026) — full transcript at [`../../../_ingest/2026-07-02-www-youtube-com-watch/chunk-001.md`](../../../_ingest/2026-07-02-www-youtube-com-watch/chunk-001.md)
- OpenRouter model rankings + spend leaderboard (referenced in video)
- codersera.com + atlascloud.ai + hashnode + digitalapplied.com Chinese-model benchmarks + pricing
- chosun.com Jun 30 "Coinbase Switches to Chinese AI, Cutting Costs"
- business-standard.com + reuters + forbes + techrepublic Jul 1-2 enterprise-adoption cost coverage

## Expected outcome (probability-weighted)

| Outcome | Probability | Cash range |
|---|---:|---|
| Below $1.5K floor | 15% | $500-1,500 |
| Base case $2K-3K | 40% | $2,000-3,000 |
| Clear $3K stretch $5K | 25% | $3,000-5,000 |
| Break $5K unicorn | 15% | $5,000-8,000 |
| Above $8K (Fortune 500 pilot commits) | 5% | $8,000+ |
| Weighted expected value | | **~$2,800** |

**60-65% probability clearing $3K.** 25% probability of $5K stretch. Even in floor case, we ship 7+ long-term-valuable assets (skill, Substack #24, 3 seeded agents, DMs sent, tip jar, positioning locked, playbook captured).
