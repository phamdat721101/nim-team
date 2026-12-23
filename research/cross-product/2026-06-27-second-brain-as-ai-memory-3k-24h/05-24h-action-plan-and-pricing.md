# 05 — 24-Hour Action Plan + Hour-by-Hour Calendar

**Target:** $3,000 cash by **2026-06-28 11:24 ICT (H+24)**.
**Constraint:** open-source agentic — every artifact ships MIT.
**Stack:** brain-skill + sui-memory + n-payment + new `openx-memory-skill` v0.1.

## The 13-hour stacked sequence

(Pham's typical productive day is ~13 hours; remaining ~11 hours are sleep / family / buffer / DM-reply latency window.)

### H+0 → H+4 · Ship `openx-memory-skill` v0.1 to GitHub (the artifact)

| Hour | Task | Deliverable |
|---|---|---|
| H+0:00 | `mkdir openx-memory-skill && cp -r ../brain-skill/* .` + git init + rename references | repo skeleton |
| H+0:30 | Rewrite `bin/openx-memory-skill` + `setup` for 8 hosts with new SKILL.md path | install pathway |
| H+1:00 | Write `templates/SKILL.md` per the spec in `04-locked-play-openx-memory-skill.md` | canonical skill manifest |
| H+1:30 | Implement `packages/core/src/ingest.ts` wrapping brain-skill `createBrainSkill()` API | ingest works end-to-end on Pham's own Obsidian sample |
| H+2:00 | Implement 7 MCP tool wrappers in `packages/core/src/{publish,query,remember,recall,analyze,restore}.ts` — each a 20-line fetch wrapper against `api.openx.so/mcp` | tools callable from CLI |
| H+3:00 | Implement `synthesize.ts` — call Bedrock Claude to extract `wiki/concepts/`, `wiki/entities/`, `wiki/comparisons/` from `./knowledge/INDEX.md` | wiki layer generates from real ingest |
| H+3:30 | Add `examples/obsidian-vault/` with 5 sample notes for the demo | demo input data |
| H+3:45 | Write `README.md` (hero + install + 3-step quickstart + demo gif placeholder) | repo public face |
| H+4:00 | Push to `github.com/phamdat721701/openx-memory-skill` MIT, mark Public, add topics: `mcp`, `anthropic-skills`, `obsidian`, `second-brain`, `walrus`, `sui`, `agent-memory` | LIVE ARTIFACT |

**End-of-segment checkpoint:** `npx github:phamdat721701/openx-memory-skill setup` works end-to-end on Pham's own laptop. If smoke fails → debug + skip synthesize.ts to v0.2; defer 30 min later.

### H+4 → H+8 · Bilingual Substack #15 + Twitter thread (the wave-rider)

| Hour | Task | Deliverable |
|---|---|---|
| H+4:00 | Watch Decoding AI YouTube again at 2x; outline the EN post: hero → "Paul Yushin just shipped the AI Research OS" → "Here's the on-chain version" → 5-step demo → call-to-action | EN outline |
| H+4:30 | Draft EN Substack #15 — *"Today Decoding AI open-sourced AI Research OS. Here's how to put it on-chain + earn USDC per agent query in 5 minutes."* ~1500 words | EN draft |
| H+5:30 | Vietnamese translation pass + sqrDAO/Coin68/Bigcoin-friendly framing — *"Hôm nay Decoding AI mở mã nguồn AI Research OS. Đây là cách đưa nó on-chain + kiếm USDC theo từng truy vấn agent trong 5 phút."* | VN draft |
| H+6:30 | Twitter / X thread draft (8 tweets) tagging @iusztinpaul + @Bouchardio + @walrus_xyz + @SuiNetwork + @MystenLabs + @anthropicai + @cursor + @claudeai | thread draft |
| H+7:00 | Final edits + paste demo gif from H+0-4 ship + cross-link `openx-memory-skill` repo | both posts ready |
| H+7:30 | Publish EN Substack on `phamnim.substack.com` | EN LIVE |
| H+7:45 | Publish Twitter thread, also pin to LinkedIn | social LIVE |
| H+8:00 | Send VN draft to 3 sponsored-variant targets (see DM block H+9-10) | VN pitched |

**End-of-segment checkpoint:** EN Substack visible at phamnim.substack.com; Twitter thread has at least 5 retweets or 100 impressions; VN draft sent to 3 Vietnamese publication contacts.

### H+8 → H+10 · 8 named outbound DMs (the high-EV channel)

| Hour | Target | Channel | Pitch summary |
|---|---|---|---|
| H+8:00 | **Paul Yushin** (Decoding AI / iusztinpaul) | X reply to his pinned tweet about workshop + GitHub Issue on `iusztinpaul/ai-research-os-workshop` titled "openx-memory-skill: optional on-chain MemWalBrain publish + per-query USDC monetization layer for the wiki output" | Offer to co-author follow-up post + partnership conversation. Link to MIT repo. |
| H+8:15 | **Louis-François Bouchard** (Towards AI / @Bouchardio) | X reply + LinkedIn DM | Same partnership pitch + reference his "Building AI Systems for Production" book; offer reciprocal mention in our Substack. |
| H+8:30 | **Friend Founder #1** (highest conviction — name placeholder; user fills) | Telegram/Signal DM | *"1-day pilot to set up your team's AI Research OS using my new openx-memory-skill — your Notion/Obsidian becomes a paid MemWalBrain that earns USDC per query from your own + external agents. $1,500. Delivers in 24-48h."* |
| H+8:45 | Friend Founder #2 | DM | same pitch, customized |
| H+9:00 | Friend Founder #3 | DM | same |
| H+9:15 | Friend Founder #4 | DM | same |
| H+9:30 | Friend Founder #5 | DM | same |
| H+9:45 | Friend Founder #6 | DM | same |

**End-of-segment checkpoint:** 8 DMs sent; 0-3 immediate replies; 0-1 fast close already secured. Replies-in-flight will trickle through H+10 - H+24.

### H+10 → H+11 · 3 Vietnamese sponsored-variant pitches (the low-effort cash)

| Hour | Target | Channel | Pitch |
|---|---|---|---|
| H+10:00 | **Coin68 / Bigcoin** editorial | Email + Twitter DM | *"Sponsored Vietnamese variant of my new Substack post on AI Research OS × on-chain memory marketplace — $1,000-$1,500 for cross-post + 1-week feature. Audience: ~50K-100K VN web3 readers."* |
| H+10:20 | **sqrDAO [contact removed]** | Telegram DM | *"Want to fund the Vietnamese variant for sqrDAO blog + 30-day sqrBUIDL feature? $500-$1,000. Targets sqrDAO 100+ member builder audience."* |
| H+10:40 | **OverGuild HCMC** | Telegram DM | *"Vietnamese tutorial sponsored slot — 'how to build a paid AI research memory on Sui in 1 day' — $500. Targets HCMC AI dev community + Cardano Vietnam Builder Series alumni."* |

**End-of-segment checkpoint:** 3 pitches out; 0-1 fast confirm; targets respond H+12-24.

### H+11 → H+12 · hypermove.dev/memory-demo lighthouse paid MCP (the passive cash)

| Hour | Task | Deliverable |
|---|---|---|
| H+11:00 | Create `hypermove.dev/memory-demo` page (static next.js section already live; this is a routes addition) — hero animation showing an agent calling `memwal_marketplace_query` via x402 USDC and getting an answer | live page |
| H+11:30 | Publish 1 lighthouse MemWalBrain on `api.openx.so/v3/memory/marketplace` from Pham's own bd-team workspace research session corpus, priced $0.05/call | brain LIVE |
| H+12:00 | Add Twitter share button + 1 dummy MCP curl example for visitors | demo complete |

**End-of-segment checkpoint:** Visitors with Claude Desktop / Cursor / Kiro who follow the install can pay $0.05 USDC to query the bd-team lighthouse brain.

### H+12 → H+13 · Cross-post + buffer (the distribution multiplier)

| Hour | Surface | Action |
|---|---|---|
| H+12:00 | Hacker News | Submit Substack post: *"Show HN: openx-memory-skill — turn any Obsidian vault into a paid-per-query MemWalBrain on Sui in 5 minutes (MIT)"* |
| H+12:10 | Reddit r/ClaudeAI + r/cursor + r/PromptEngineering | Cross-post with quickstart |
| H+12:20 | LinkedIn long-form repost of EN Substack | post |
| H+12:30 | sqrDAO Discord #builds | share repo + Substack |
| H+12:40 | XRPL SEA + APAC DAO Telegram | share repo (note: brain payment rail uses USDC on Sui, not XRPL, but the openx-memory-skill is multi-chain via n-payment v0.27 roadmap) |
| H+12:55 | Buffer + reply-window | reply to any inbound DMs from H+8-10 |
| H+13:00 | END OF ACTIVE PHASE | Sleep / family / DM-reply latency window |

**End-of-segment checkpoint:** H+13 distribution closes 6 surfaces; reply-window H+13-24 lets founder DMs convert + sponsored variants confirm + Paul/Louis-François possibly reply.

## H+13 → H+24 · The latency window (passive)

| Window | Expected activity |
|---|---|
| H+13 - H+16 | Friend Founder DM replies + Vietnamese variant confirms; expect 1-2 closes |
| H+16 - H+20 | Reddit / HN organic traffic peak; Twitter thread saturates EN agentic-engineering audience |
| H+20 - H+24 | Paul Yushin / Louis-François possible reply window; second-wave friend DM replies |

## Cash arrival channels — expected timing + amounts

| Channel | Probable arrival | Cash | EV |
|---|---|---|---|
| **A2 EN Substack** organic | H+8 - H+24 | $0 direct (lead-magnet) | $200 indirect EV (1 enterprise inbound) |
| **A2 VN sponsored** | H+12 - H+24 | $500 - $1,500 @ ~30% prob | $400 EV |
| **A3 friend DM close #1** | H+12 - H+18 | $1,000 - $1,500 @ ~50% prob | $600 EV |
| **A3 friend DM close #2** | H+14 - H+22 | $1,000 - $1,500 @ ~35% prob | $440 EV |
| **A3 friend DM close #3** | H+18 - H+24 | $1,000 - $1,500 @ ~20% prob | $250 EV |
| **A4 1-day pilot setup close** | H+18 - H+24 | $1,500 - $3,000 @ ~30% prob | $700 EV |
| **A5 hypermove.dev tip jar** | H+12 - H+24 passive | $50 - $300 @ ~40% prob | $80 EV |
| **A3 Paul Yushin partnership** | H+24+ (deferred) | $5K - $25K Q3 consulting | $0 in 24h math; $2-5K Q3 pipeline EV |
| **Total weighted EV in 24h window** | | | **~$2,670** |

**Probability distribution:**
- ≥$3,000 cash by H+24: **~62%** (mode + stretch arms)
- ≥$2,000 cash by H+24: **~85%** (mode arm alone)
- $0 cash by H+24: **~7%** (all DMs miss + no sponsored variant + tip jar silent)
- ≥$5,000 cash by H+24: **~15%** (stretch arm — 3 friend closes + 1 pilot)

## 5 anti-procrastination rules for the 13h sprint

1. **No new features after H+4.** v0.1 ships at H+4 even if synthesize.ts is a stub.
2. **DM templates are written once.** Don't customize beyond 1-2 sentences per recipient.
3. **Substack publish at H+7:30 sharp.** No edit-paralysis after H+7.
4. **Twitter thread publishes at H+7:45 sharp.** Tagged accounts notified within minutes; max wave-rider effect.
5. **Hacker News submit at H+12:00 sharp** — afternoon US time = max engagement; not Sat night.

## Day-2 morning (H+24 → H+30) — close + ship-or-defer pilots

- **Inbox triage 30 min** — sort friend DM replies + sponsored variant replies + Paul/Louis-François replies into Close / Defer / Decline.
- **Close 1-3 deals** — schedule 1-day pilot delivery for Mon/Tue (Day 3-4); send invoices via Bank wire or USDC.
- **Day-7 retro** — write 1-pager retro: *Did the 24h ship clear $3K? Why/why not?* This becomes Substack #16 if the play worked.
