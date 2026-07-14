# 05 · Pre-mortem — 5 Tigers + 5 Paper Tigers + 5 Elephants

## 5 Tigers (real risks with probability × impact weighting)

### T1 — OpenRouter API rate-limits or breaks under load

- **Probability**: 25%
- **Impact**: MED — skill degrades to Bedrock fallback + Substack #24 has to explain the degradation
- **Weighted risk**: 25% × 2 = 0.50 (out of 3 max)
- **Mitigation**:
  1. Include Bedrock Claude + OpenAI GPT-5.5 as automatic fallback in `src/fallback.ts` (~50 LOC)
  2. Add per-provider direct-API fallback if OpenRouter degrades (Direct DeepSeek + Direct Moonshot + Direct Zhipu + Direct Alibaba clients in `src/providers/*.ts`)
  3. Rate-limit test in `tests/test-router.test.ts` with mocked 429 response paths
  4. If OpenRouter is degraded during ship window (H+3:30 test), skill still ships with direct-provider primary + OpenRouter as secondary
- **Fallback plan**: if all Chinese providers fail concurrently (< 5% probability), skill routes to Bedrock Claude with `fell_back_to: 'bedrock'` flag surfaced to the caller — buyer knows what happened, seller retains margin

### T2 — Chinese-model quality regression on OpenX-specific agent tasks

- **Probability**: 30%
- **Impact**: MED — 1 of 3 lighthouse agents may return lower-quality outputs vs Bedrock Claude baseline, hurting Substack #24 credibility if we get called out
- **Weighted risk**: 30% × 2 = 0.60
- **Mitigation**:
  1. Pre-ship manual eval on 5 test cases per lighthouse agent (~30 min) — reject the model choice if quality drops below 80% of Bedrock Claude subjective assessment
  2. If eval fails for a specific agent, swap to backup model (e.g., if GLM-5.2 EN→VN quality is weak, fall back to Qwen 3.6-Plus)
  3. Substack #24 explicitly acknowledges the "80% output at 1/17 cost" trade-off per the YouTube author's own framing — sets honest expectations
  4. If mid-launch someone shows a quality regression, respond publicly with "here's the eval methodology + here's when to still pick Bedrock" — turns negative into positioning clarity

### T3 — YouTube author (`JD9l56WW7vE` channel) ignores DM/tag

- **Probability**: 75%
- **Impact**: LOW — DM is bonus, not load-bearing; skill ships regardless
- **Weighted risk**: 75% × 1 = 0.75
- **Mitigation**:
  1. Frame DM as ADDITIVE zero-ask ("here's a shipped tool that operationalizes your July-of-opportunity thesis; feel free to use if useful")
  2. Twitter tag persists as evidence of the intellectual credit even if he doesn't reply
  3. Even 0 reply, the video ingest becomes canonical source for follow-up content
- **Fallback plan**: Downstream tail expectation is that if he DOES respond even 3-6 months later, that's Q3-Q4 pipeline. Not a 24h dependency.

### T4 — Pham calendar overflow (Sakana + Stellar + GOAT + XRPL dailies + video + this session)

- **Probability**: 45%
- **Impact**: MED — H+0 → H+13 sequence collapses if Pham has family/personal commitments Fri Jul 3
- **Weighted risk**: 45% × 2 = 0.90 (highest single-tiger risk)
- **Mitigation**:
  1. **ABORT gate at H+0:30** — if Pham hasn't started `git init` by H+0:30 or clearly can't dedicate 13h Fri, defer to Sat Jul 4 with same 13h budget
  2. Time-box every phase (30 min · 60 min · 90 min blocks) — don't let one phase eat into next
  3. Skip enterprise pilot (H+10:00) if Pham is at H+9:30 by H+10:00 = defer to Sat Jul 4 morning
  4. Skip Vietnamese Substack translation if EN version isn't done by H+7:00 = defer Vietnamese to Sat Jul 4 morning
  5. Absolute must-ship priorities (in decreasing order): (1) Repo + skill + 3 lighthouse agents live; (2) Substack #24 EN publish; (3) Twitter thread; (4) 3 friend DMs; then everything else is nice-to-have

### T5 — VN sponsored Substack rejected by Bigcoin/Coin68/OverGuild

- **Probability**: 40%
- **Impact**: LOW — VN reach shrinks but Substack still publishes organic
- **Weighted risk**: 40% × 1 = 0.40
- **Mitigation**:
  1. Direct sponsorship budget assumption is $500-1000/pitch — 3 VN channels pitched simultaneously (Bigcoin + Coin68 + OverGuild-mediated)
  2. If all 3 reject, fallback to unpaid Vietnamese post on phamnim.substack.com/vn + Zalo OA broadcast to sqrDAO + Superteam VN + APAC DAO channels
  3. Vietnamese-DevRel-first is a Q3 pipeline asset regardless of Day-1 revenue

**Total weighted Tiger risk score: 0.50 + 0.60 + 0.75 + 0.90 + 0.40 = 3.15 / 15**

**Well below 6/15 ship-it threshold. Tigers are manageable.**

## 5 Paper Tigers (concerns that look scary but aren't real)

### PT1 — "Chinese models will get banned tomorrow by US government"

**Why it looks scary**: YouTube author himself flags this concern explicitly. Anthropic Fable 5 was banned Jun 12 → Jun 30. It could happen again.

**Why it's a paper tiger**: 
- Ban lifted Jun 30 = trend is not sustained restriction, it's political theater with reversal
- Even if new ban Fri Jul 3, OpenRouter is not US-jurisdiction (registered elsewhere) — routing continues via non-US endpoints
- If truly banned, video author's own $24K hardware anecdote validates the alternative path; skill supports self-hosted model providers as configurable endpoint
- Chinese models are OPEN WEIGHT — they can be self-hosted on private hardware. No US export order can control what a Chinese company's open-weight model does on Vietnamese/APAC compute.
- Substack #24 acknowledges the ban risk explicitly in the *"why now"* section — turns risk into positioning

### PT2 — "Bedrock Claude is more trustworthy for enterprise; Chinese models won't get procurement approval"

**Why it looks scary**: Enterprise procurement is famously conservative; corporate legal teams veto novel providers.

**Why it's a paper tiger**:
- **Coinbase just switched Jun 30**. Any procurement team asking "have any Fortune 500 done this?" now has an answer. This is the exact "burden-of-proof inversion" F7 Gstack point.
- **GLM-5.2 is MIT license** — legally cleanest option for enterprise. Corporate legal loves MIT.
- The play doesn't force Chinese-only — it's OPT-IN per agent + falls back to Bedrock. Conservative enterprises route only high-volume mundane tasks to Chinese; keep Bedrock for edge-cases.
- The task-tiering pattern is now the DEFAULT enterprise posture per chosun.com Jun 30 + Reuters Jul 1-2

### PT3 — "OpenX marketplace is too small — 3 lighthouse agents don't generate real buyer demand"

**Why it looks scary**: OpenX first-100-buyers plan (Jun 22 session) is still in flight; buyer demand is a known bottleneck.

**Why it's a paper tiger**:
- 3 lighthouse agents on OpenX marketplace IS supply-seed for the first-100-buyers plan
- The skill's real distribution channel is the 8-host installer (Claude Code + Cursor + Codex + Kiro + Gemini + OpenCode + Hermes + Factory) — these have 100K+ combined active developers
- Each install that seeds their own agent via `openx_cn_publish_agent()` generates new OpenX marketplace listings — compounds supply-side density
- Twitter + Substack + DMs reach the AI-heavy business operator cohort YouTube author speaks to = qualified buyer pipeline directly

### PT4 — "Sakana Fugu is the only 'sovereign non-US AI' story we should push; Chinese models cannibalize the narrative"

**Why it looks scary**: Yesterday's Sakana PRD locked S1-S4; splitting focus with Chinese-model story could dilute the Sakana pitch to David Ha.

**Why it's a paper tiger**:
- The two stories are PARALLEL, not competing. Sakana Fugu = premium multi-agent orchestration (top-tier). Chinese models = budget high-volume tier. They occupy different price points.
- The 4-tier structural moat is STRONGER than the 1-tier Sakana-only story: US-frontier (Bedrock) + Japan-sovereign (Sakana) + Chinese-budget + edge-hardware = 4-tier vs Toku/AgentCash/BlockRun's 1-tier
- Substack #24 explicitly cross-references Sakana: *"OpenX × Sakana ships premium tier via Fugu PRDs S1-S4 Jul 7-Aug 1; today's skill ships budget tier — both compose in the same `services/loop/inferenceProviders/` directory."*
- David Ha's DM (queued for Mon Jul 6 morning UTC after Anthropic-ban-lift news cycle) can now reference "OpenX shipping 3-tier structural moat Sakana Fugu + Chinese models + Bedrock" as validation that we're serious about multi-provider optionality

### PT5 — "Someone else will ship this same skill within 7 days and fork our positioning"

**Why it looks scary**: MIT license means everything is forkable. Someone with more Twitter reach could compete.

**Why it's a paper tiger**:
- **First-mover positioning IS the moat.** The Substack #24 English + Vietnamese + Twitter thread + 3 seeded lighthouse agents on OpenX + 8 DMs to model providers = 14-day search-engine and social-proof lock-in
- Second-mover skills would need to differentiate — most likely on price ($0/free) or feature (better tier logic), neither of which changes the underlying trend Substack #24 owns
- OpenX marketplace integration (`POST /v3/concierge/onboard`) is Pham-controlled — second-mover skills can't seed lighthouse agents as easily
- The workspace playbook (this session) becomes template for future skills — cumulative positioning compounds

## 5 Elephants (unspoken concerns that need naming)

### E1 — Pham is single-point-of-failure again

**Named**: Every $3K-in-24h play in workspace history (Jun 27 + Jun 28 + Jun 14 + Jun 24) has been Pham-only. If Pham gets sick, delayed, or overwhelmed, the whole play collapses.

**Mitigation**: Documented playbook in this 6-file session becomes template. Post-Q3, hire 1 part-time engineer (funded from cumulative Q3 revenue) to run future $3K-in-24h plays with Pham as supervisor.

### E2 — "Making $3K in 24h" as a business metric optimizes for wrong thing

**Named**: 24h cash targets skew toward tactical wins vs strategic asset-building. Chinese-model skill is a Q3-Q4 strategic play with 24h cash side-effect. Framing it as "$3K in 24h" undersells the option value.

**Mitigation**: TL;DR + this pre-mortem both acknowledge the 7-durable-asset outcome regardless of $3K target. The play is really "ship the skill, EV comes as tail; the 24h target is the forcing function to ship fast rather than defer 4-week PRD."

### E3 — Chinese-model quality vs Bedrock Claude gap is real for high-stakes reasoning

**Named**: 80% quality at 1/100 cost IS the video author's framing. For 20% of tasks (high-stakes reasoning, edge cases, ambiguous instructions), Bedrock Claude still wins. Not addressing this transparently risks Substack #24 credibility.

**Mitigation**: Substack #24 explicit "when NOT to use Chinese models" section. Skill's `openx_cn_route()` accepts a `fallback: 'bedrock'` parameter and defaults to Bedrock when task_type doesn't match auto-tier options. Task-tiering pattern from chosun.com is exactly this — 80% Chinese, 20% US-frontier.

### E4 — Vietnamese-DevRel-first positioning has never actually generated cash

**Named**: Every prior Vietnamese-focused push (12-week tutorial pipeline Jun 11 XRPL session + sqrDAO membership Jun 13 APAC session + Risein partner course Jun 13 APAC session) has locked long-term relationship seeds but zero direct cash. Betting 40% of Substack #24 effort on Vietnamese translation is a strategic gamble.

**Mitigation**: EN version publishes REGARDLESS Fri Jul 3. Vietnamese translation is time-boxed 90 min at H+5:30-H+7:00 — if EN slippage means we're at H+7:00 by H+6:00, VN defers to Sat Jul 4 morning. Vietnamese is Q3 pipeline not Day-1 cash.

### E5 — OpenX marketplace + n-payment SDK dependency chain is 3 layers deep

**Named**: `openx-cn-inference-skill` calls OpenX API which calls n-payment SDK which calls OpenRouter which calls provider APIs. Any layer break = full stop.

**Mitigation**: 
- Cache last-known-good OpenX API response for 60 sec (avoid hitting API during Substack #24 spike)
- Direct-provider fallbacks bypass OpenRouter
- Skill can operate in "test mode" without OpenX API (just returns cost estimate + response, doesn't publish agent) — degraded but functional
- n-payment SDK is well-tested Q3 baseline (v0.29.1 shipped Jun 21; 672/674 tests passing)

## §5 Must-ship gate summary

**5-of-5 criteria at H+4:00 fire:**

1. Repo public at github.com/phamdat721701/openx-cn-inference-skill
2. `npx github:phamdat721701/openx-cn-inference-skill setup` installer works end-to-end on macOS
3. Skill validates against 3 test cases (1 per lighthouse agent)
4. At least 1 successful OpenRouter API call to GLM-5.2 or DeepSeek V4 with observable cost logged
5. At least 1 Chinese-model lighthouse agent live at openx.so/agent/<slug> with public 200-OK curl example

**Decision rule:**
- 5/5 → proceed distribution phase (H+4 to H+13)
- 4/5 → publish Substack with WIP pin, defer 1 lighthouse
- 3/5 → alpha-release, skip Substack, reschedule Sat Jul 4
- ≤2/5 → freeze, retro, redirect to Sakana + Stellar + GOAT dailies + Sunday Substack #17

## §6 The single-line ship decision

**Ship it.** Tigers weighted 3.15/15 (well below 6/15 ship-it threshold). All 5 Paper Tigers dismantled. All 5 Elephants named + mitigated. 7 durable assets ship regardless of $3K outcome. Weighted EV $2,800 with 60-65% probability of clearing target. Empty-quadrant window 2-4 weeks. Ship Fri Jul 3 05:00 UTC.
