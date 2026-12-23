# 06 — Pre-Mortem · 5 Tigers + 5 Paper Tigers + 5 Elephants

(Standard workspace pre-mortem methodology. **Tigers** = real risks with mitigations. **Paper Tigers** = inflated concerns dismissed with reasoning. **Elephants** = unspoken structural worries flagged for explicit investigation.)

## 🐅 5 Tigers (real risks; each with mitigation)

### T1 — `openx-memory-skill` v0.1 ship slips past H+4 (probability ~30%)

**Failure mode:** `synthesize.ts` (Bedrock Claude wiki extraction) takes longer than 60 min because the prompt engineering for concept/entity/comparison extraction needs iteration.

**Impact:** Substack post at H+7:30 has weaker demo; Twitter thread launches without working install link; founder DMs reference unfinished repo.

**Mitigation:**
- **At H+3:00 checkpoint:** if synthesize.ts still doesn't produce coherent output, ship v0.1 with `synthesize.ts` as a stub that copies `./knowledge/INDEX.md` verbatim into `wiki/sources/INDEX.md`. Defer LLM concept extraction to v0.2 (Day-7).
- The other 6 MCP tool wrappers (publish/query/remember/recall/analyze/restore) are 20-line fetch wrappers — these are zero-risk.
- The Substack hero animation can show the stub flow + a "v0.2 coming this week" badge on the synthesize feature.

**Residual risk after mitigation:** ~10%.

### T2 — Friend founder DMs convert 0-1 closes (probability ~30%)

**Failure mode:** All 6 founders are busy on a Saturday; weekend DMs sit unread until Monday; 0 closes by H+24.

**Impact:** A3 channel contributes $0 to the EV; only A2 VN sponsored variant + A5 tip jar carry the math. Floor case ~$1,000.

**Mitigation:**
- **Pre-warm with a Saturday morning ping** at H+0: short message *"shipping something cool today, will DM you details around lunchtime ICT"* — primes them to expect the H+9 DM.
- **The pilot is delivery-deferrable**: H+24 close can deliver Mon-Tue (Day 3-4). Friends don't need to *act* in 24h, only *commit* in 24h.
- **A3 has 6 names** — the 50% / 35% / 20% probability cascade means EV cushions for ~1.05 expected closes.

**Residual risk after mitigation:** ~15% (probability of 0 closes drops).

### T3 — Paul Yushin doesn't reply within 24h (probability ~75%)

**Failure mode:** Cold X reply + GitHub Issue gets lost in his Saturday-of-workshop-launch inbox.

**Impact:** $0 cash; **but**: the artifact (GitHub Issue + Substack post tagging him) stays public regardless and seeds a 2-4 week partnership conversation that may yield $5K-$25K Q3 pipeline.

**Mitigation:**
- **Frame the DM as additive, not asking** — *"shipped openx-memory-skill as the on-chain memory backend for your AI Research OS. MIT, all yours to point users at if helpful."* Zero ask = higher reply rate.
- **GitHub Issue persists** — Paul Yushin will see it eventually (his repo is his publication channel; he reads every Issue post-launch).
- **Tail value still positive** — even 0% reply rate H+0 - H+24 yields ~$2K Q3 EV from the artifact.

**Residual risk after mitigation:** ~75% probability of no reply in 24h **but ~25% probability of $2K-$5K Q3 partnership pipeline regardless** = positive expected value.

### T4 — Vietnamese sponsored variant target rejects $500-$1.5K (probability ~70%)

**Failure mode:** Coin68 / Bigcoin / sqrDAO [contact removed] all decline or quote outside budget.

**Impact:** A2 sponsored channel contributes $0. Substack #15 lives as a free post only.

**Mitigation:**
- **3 named targets** — only 1 needs to confirm; per the Jun 24 Stabled Up plan baseline, sqrDAO + Coin68 + Bigcoin historically have ~30% close rate on Vietnamese sponsored variants in this price range.
- **Fallback to OverGuild HCMC** at $500 mini-tier — lower-budget anchor that has higher close rate.
- **VN draft can publish for free** if all 3 sponsors decline; still drives Vietnamese audience to the openx-memory-skill repo for tail Q3 EV.

**Residual risk after mitigation:** ~70% probability of $0 sponsored cash but ~30% prob × $750 expected = $225 EV is locked.

### T5 — Pham calendar overflow (probability ~40%)

**Failure mode:** Daily Flare research + Saturday family obligations + Mon Jun 29 v3.3 first-in-cadence run blocks the 13-hour stacked sequence.

**Impact:** A1 ships at H+8 instead of H+4; Substack publishes Mon instead of Sun; founder DMs miss the wave-rider window.

**Mitigation:**
- **Today (Sat Jun 27) is OFF-cadence per v3.2 Rule #4** — Flare daily research already shipped this morning H-0:00. Saturday morning Flare briefing window already closed.
- **Family obligations scheduled at H+13 → H+24** — the 13h sprint runs H+0 → H+13 within Pham's normal Saturday productive window.
- **Mon Jun 29 v3.3 first-in-cadence run** is a 90-min task; planned as Mon morning, not Sat evening.
- **OS-level kill switch**: if Pham hits H+6 with <40% of A1 complete, ABORT the synthesize.ts feature + ship stub-only v0.1 + skip H+11-12 (tip jar) — preserves the Substack publish window at H+7:30.

**Residual risk after mitigation:** ~20% probability of slipping Substack to Sun morning (acceptable — wave-rider window still open).

## 🐯 5 Paper Tigers (dismissed)

### PT1 — *"Decoding AI will fork sui-memory's MCP and absorb the on-chain layer themselves before openx-memory-skill ships"*

**Dismissed because:** Their workshop is published 24-48h ago. They have a 60-hour course to sell + multiple other projects. Sui Move + Walrus + Seal + Phala + MemWal composition takes 3-6 months of full-time engineering. Paul Yushin's prior workshop (`designing-real-world-ai-agents-workshop`) is a Deep Research Agent + Writing Workflow on MCP — not blockchain. They are a content + course business, not a chain infrastructure business.

### PT2 — *"$3K in 24h is unrealistic — most B2B sales cycles are weeks"*

**Dismissed because:** $3K = 1-3 friend founder closes at $1K-$1.5K each. These are **already-warm relationships** (Stabled Up #38 plan from Jun 24 has the same 5 friend names with 50% close rate baseline). The deliverable (1-day pilot setup) is sufficiently scoped to commit-in-24h-deliver-in-Day-2-3. Sales cycles aren't weeks when the deliverable is a 1-day pilot priced like a freelance gig.

### PT3 — *"No one will install openx-memory-skill in 24h; the install count will be 0 by Day-1"*

**Dismissed because:** Install count is **not the 24h target**. Install count is the **Day-7 / Day-30 tail metric**. The 24h target is **cash from already-warm channels**. Install count compounds over the Q3 pipeline (Substack #15 → Anthropic Skills Catalog → Paul Yushin partnership → Day-30 ~50 installs target).

### PT4 — *"Anthropic Skills are too new — agent hosts won't load openx-memory-skill correctly"*

**Dismissed because:** brain-skill already ships across 8 agent hosts via the same SKILL.md convention. The format is stable since Oct 2025. 345+ packages in `claude-skills` library validate the convention. openx-memory-skill copies brain-skill's setup script almost verbatim — same install paths, same SKILL.md format. Zero new ground.

### PT5 — *"sui-memory marketplace is testnet only — buyers won't pay real USDC on testnet"*

**Dismissed because:** Testnet USDC settlement is sufficient for **today's $3K target** because the cash channels are (a) friend pilots paid in fiat/USDC mainnet to Pham's wallet directly + (b) Vietnamese sponsored variant paid via Bank wire / Bigcoin pay / sqrDAO bounty channels + (c) hypermove.dev tip jar small change. The on-chain marketplace's testnet status doesn't block any of these.

## 🐘 5 Elephants (flagged for explicit investigation)

### E1 — Pham single-point-of-failure for everything

The 13h sprint runs entirely through Pham's hands. If Pham is unavailable for 4 hours (family emergency, internet down, etc.), the wave-rider window closes. **Investigation:** can openx-memory-skill ship be parallelized via an LLM agent (Cursor/Codex) writing the repo while Pham drafts Substack? Note as Day-7 retro item — for next $3K-in-24h play, plan for agent-assist parallelism.

### E2 — Vietnamese audience may not value "on-chain agent memory" yet

VN web3 audience is heavily speculative-trading + DePIN + GameFi oriented. AI-agent-engineering content has unproven traction in VN market. **Investigation:** check sqrDAO Telegram + Coin68 traffic data for prior AI-agent-related posts before committing the VN sponsored variant. If <500 reads on prior AI agent post → defer VN to Day-7 and double-down on EN distribution.

### E3 — Mem0 / Zep may launch their own on-chain monetization variant in Q3

Both have $X+ in funding and could announce a "Mem0 Web3" or "Zep tokens" angle if they read the wave. **Investigation:** track Mem0 + Zep social channels weekly. If either announces on-chain monetization Q3 2026, defensive move: ship openx-memory-skill v0.2 with hard-to-replicate moats (Phala TEE attestation + Seal IBE + Sui-only Move modules).

### E4 — The deliverable for A4 (one-day pilot setup) is undefined

Selling "1-day pilot setup for $1.5K" is vague. **What exactly is delivered?** Investigation needed pre-DM: write a 1-paragraph deliverable spec — *"At end of pilot: client has openx-memory-skill installed on 1 host (Claude Code), 1 Obsidian vault ingested (~500 notes minimum), 1 wiki synthesized + reviewed by client, 1 MemWalBrain published on testnet marketplace, 1 demo of agent query happening live with x402 USDC. 4-hour Zoom + 6-hour async work."* Without this, A4 closes risk scope creep.

### E5 — Recurring revenue from openx-memory-skill is unclear

Today's $3K is a one-shot. The Q3 sustainability of the product depends on whether sui-memory marketplace generates $X recurring fee revenue from per-query USDC. **Investigation:** what's the unit economics of a $0.05 query × 95% seller / 5% platform split? At 1,000 queries/day across the marketplace, platform earns $2.50/day. At 10,000 queries/day, $25/day. Need 10K-100K queries/day to make this a real business. Q3 plan must include a clear path to query volume (e.g. Anthropic Skills Catalog featured listing + Paul Yushin partnership + 50 published brains).

## Decision rule (the ship-it gate)

**Ship the 13h sprint if:**
- A1 v0.1 can demonstrably ship by H+4 with at least the 7 MCP tool wrappers + install script (synthesize.ts may slip)
- A2 EN Substack draft can hit H+7:30 publish (target ~1,500 words; not perfect)
- ≥6 friend founder names + contact info already in Pham's address book (Stabled Up Jun 24 list reusable)
- ≥3 Vietnamese sponsored variant targets identified

**ABORT the 13h sprint and pivot to a Day-2 retry if:**
- ANY of the 4 above conditions are false at H+0:30 checkpoint
- Pham's calendar shows >2 hours of unmovable obligations within H+0 - H+13

**If ABORT:** reschedule to Mon Jun 29 evening (after Flare v3.3 first-in-cadence run completes) — wave-rider window still partially open 48h post Paul Yushin launch.

## What walks away regardless of $3K outcome

Per `00-tldr.md`, 6 long-term-valuable artifacts ship:

1. `openx-memory-skill` MIT GitHub repo
2. Bilingual Substack #15
3. Twitter thread + LinkedIn post + HN submission
4. Paul Yushin / Louis-François Bouchard partnership outreach record
5. hypermove.dev/memory-demo lighthouse paid MCP page
6. This bd-team research session as the playbook for future $3K-in-24h plays

Even floor-case ($0 cash), the Q3 EV from artifacts alone is ~$5K-$15K pipeline (Anthropic Skills feature + Sui Foundation grant ~$20K @ 35% = ~$7K EV).
