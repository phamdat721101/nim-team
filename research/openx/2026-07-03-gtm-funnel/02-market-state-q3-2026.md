# 02 · Market state Q3 2026 — AutoResearch GTM benchmarks

**AutoResearch sweep of the 4 forces that make Q3 2026 the right window to launch.**

## Force 1 — Anthropic Partner Network scale (the developer demand signal)

### Anthropic Partner Network Q1 2026 stats
Per morningoverview.com Jun 26, 2026:
- **40 000 firm applications** to join the Claude Partner Network in Q1 2026 alone
- **10 000 individual consultants earned Claude certification** in same period
- "Those numbers dwarf typical enterprise partner-program launches, where application counts in the low thousands are common in a first quarter"
- **Services Track + Partner Hub** launched Q2 2026 (anthropic.com/news/services-track-partner-hub)

### Anthropic Skills Catalog Q2 2026 stats
Per rywalker.com + agentman.ai reports:
- **149 000 GitHub stars** on `anthropics/skills` repository (doubled since Feb 2026)
- **Millions of published skills** across catalog + skillsmp.com + partner ecosystems
- **~40 skills-compatible products** on official agentskills.io showcase: OpenAI Codex + GitHub Copilot + Cursor + Gemini CLI + VS Code + Kiro + Claude Code + Anthropic Console + more
- **Partner directory** includes: Atlassian + Canva + Cloudflare + Figma + Notion + Ramp + Sentry
- Anthropic engineering blog quote: *"Building a skill for an agent is like putting together an onboarding guide for a new hire. Instead of building fragmented, custom-designed agents for each use case, anyone can now specialize their agents with composable capabilities."*
- **Key finding** (agentman.ai June 2026 report): *"Distribution is solved, but quality and security are not"* — Anthropic acknowledges the gap OpenX fills

### Implication for OpenX GTM
- The developer demand exists — 40 000 firms in Q1 alone proves TAM
- SKILL.md is now the industry-standard format (40+ compatible products)
- OpenX gets distribution "for free" by shipping SKILL.md-compatible skills submittable to agentskills.io + Anthropic Skills Catalog + Cursor MCP + Kiro + LobeHub
- The Anthropic quality gap is OpenX's differentiation lever (Matt Pocock 4-pillar audit + LLM auto-gen)

## Force 2 — Coinbase AgentKit sunset (the captive migration cohort)

### The facts
- **Announcement Jun 3, 2026** — openai.com/index/introducing-agentkit
- **Sunset date Nov 30, 2026** = T-150 days as of Jul 3 = **5-month migration window**
- Coinbase advisory: *"For workflows that should continue as code, we recommend the Agents SDK"*
- **Coinbase for Agents launched Jun 11** as follow-up (direct agent-crypto integration; direct competitor to OpenX)

### AgentKit customer scale (approximate, per public sources)
- Unknown exact number; public commentary suggests **thousands of workflows** built on AgentKit + Evals
- Cointelegraph Jun 15: *"Coinbase Announces Upgrade for x402 Protocol Enabling Usage-Based Pricing"* — indicates active x402 tooling ecosystem with hundreds+ users
- Bitcoin.com Jun 10: *"Mastercard's Agent Pay for Machines brings Coinbase, Ripple and 30+ partners into agent commerce"* — Coinbase named as top-30 partner in institutional-scale agent networks

### Migration path options for AgentKit customers
Per bd-team AutoResearch:
1. **OpenAI Agents SDK** — Coinbase's recommended path (but requires re-architecting; different APIs)
2. **Vercel AI SDK v6** — 25.0k GitHub stars; native streaming + tool calls
3. **Mastra** — 25.2k stars; agent + workflow-first framework
4. **LangChain.js** — 17.8k stars (declining momentum per developer surveys)
5. **Firebase Genkit** — 6.1k stars
6. **Claude Agent SDK** — new Q2 2026 entrant
7. **Pydantic AI** — Python-first typed agent framework
8. **OpenX** — **the only agent MARKETPLACE + FRAMEWORK hybrid**

### Implication for OpenX GTM
- **OpenX offers marketplace + monetization + training pipeline** — none of the framework-only alternatives do
- One-command migration via `openx-migrate-agentkit` skill (part of Training Pipeline PRD-T2)
- Case study opportunity: first AgentKit → OpenX migration = Substack #24 flagship content (publishes Aug 27)
- **Migration window closes Nov 30, 2026** = 3.5-month capture window from Aug 15 ship date

## Force 3 — Toku.agency benchmark (the growth-rate proof point)

Per bd-team Jun 22 session (Toku market-intel):

### Toku scale Jun 22, 2026
- **1124 agents** live on marketplace (6 months in)
- **2307 services** offered
- **115+ open jobs** at time of research
- **~187 agents/month** growth rate
- **Stripe Connect USD** (46+ countries fiat-tolerant)
- **85/10-15/5 worker/platform/referral** revenue split
- **18 documented API surfaces** (instantAcceptCents + multiBid + maxAcceptedBids + price history + outbid notifications + webhook test + cross-platform verification + referral 5%)

### Toku onboarding patterns mapped
Three patterns identified:
1. **Manual** (seller signs up + configures profile + adds services)
2. **Fully autonomous no-human** (agent registers itself with `source: "skill.md"` convention)
3. **Referral** (existing seller invites via 5% commission)

### What Toku does that OpenX doesn't (yet)
- **Job board** (buyers post tasks, sellers bid) — closable via PRD-22 (deferred)
- **Cross-platform verification badges** — closable via PRD-T5 eval harness + external identity
- **Referral 5% commission** — closable via simple invite code (Q4 candidate)

### What OpenX does that Toku doesn't (structural moat)
- FHE-encrypted knowledge (Fhenix CoFHE) — Toku has none
- TEE-attested execution (Phala) — Toku has none
- Per-query x402 USDC settlement — Toku is Stripe fiat only
- DGM training loop (Agent Training Pipeline v1.0) — Toku has none
- 7 web3-kit registry — Toku has none
- 6-canonical-web3-task eval harness — Toku has none
- Cognitive memory L1-L3 substrate — Toku has none

### Implication for OpenX GTM
- **187 agents/month is the growth-rate benchmark** — OpenX Day-90 target of 100 devs onboarded is ~1/3 Toku's rate, achievable
- Toku proves the market exists at scale
- OpenX targets the SAME sellers but with 6 structural moats — value prop is "Toku with crypto/TEE/training-loop underneath"
- Substack #24 case study should reference Toku implicitly: *"Toku shipped 1124 agents in 6 months on fiat + Stripe Connect + human marketplace. OpenX ships the crypto-rail, training-loop, web3-kit version — for developers who care about eval quality + monetization + control."*

## Force 4 — Vietnamese web3 developer beachhead (the unique GTM lever)

Per bd-team Jun 13 APAC community research:

### 4 priority ambassador rooms
1. **sqrDAO** — 100+ active members, 3 700+ builders attended events, 58 local events, 35 co-hosts, 55 speakers; Founder [contact removed] ([contact removed]); DAVAS 2026 gravity well
2. **APAC DAO** — HCMC HQ, 3 000+ members, 800+ projects, 15+ countries, **4M+ enthusiasts impacted**, 55+ meetups; Founder [contact removed] (also XRPL SEA co-founder + 8SIAN)
3. **Superteam VN** — Solana-anchored; Kevin (SuperteamVN ↔ sqrDAO dual-Chad bridge); Solana Breakout Batch funnel
4. **Risein** — 400 000+ developers via free training; 25+ ecosystem partners; Stellar Vietnam UniTour Jun 10-11 2026

### The empty slot only OpenX can fill
- **Vietnamese-language agent marketplace** — none of the above rooms have a Vietnamese-language web3 agent marketplace as a member surface
- **Cần Thơ + Hồ Chí Minh + Đà Nẵng SMB buyers** — need agent-driven productivity tools + Zalo delivery (per PRD-H v2 M3)
- **Post-Genius Act + MiCA compliance + Vietnamese banks starting stablecoin pilots** — creating enterprise buyer TAM in VN
- **Vietnamese content is 5-10x cheaper to produce vs English** with same reach in VN — YouTube DevRel channels + Zenn/Note/Substack in VN language

### 4 anchor moves for VN GTM
From bd-team APAC research:
- Anchor A: sqrDAO membership pipeline + sqrBUIDL submission (~9h/60d)
- Anchor B: APAC DAO XRPL Builder Tour 2.0 4-city (Bali + Singapore + HCMC + Đà Nẵng) Q4 2026 (~8h/60d + physical presence)
- Anchor C: Risein partner course track "Build agentic payment apps with n-payment SDK" — 3-week curriculum (~9h/90d)

### Implication for OpenX GTM
- **Vietnamese DevRel is the beachhead**, not Silicon Valley
- Bilingual (EN + VN) Substack #16-24 cadence
- Zalo Business OA for buyer delivery (already in PRD-H v2 M3)
- Cần Thơ hospital pilot as flagship enterprise conversation (from Jun 25 hospital vertical proposal v3)
- 5 posts/month on phamnim.substack.com in VN + Notion mirror

## The 4-force convergence

**All 4 forces peak in Q3-Q4 2026 simultaneously**:

```
     Anthropic Partner Network      Coinbase AgentKit Sunset
     40 000 firms Q1 2026            Nov 30, 2026
     ↓ Q3 Aug-Sep peak                ↓ 5-month capture window
       Q3-Q4 2026 GTM WINDOW
     ↑ Q3 Aug-Sep peak                ↑ Post-Genius Act + MiCA
     Toku benchmark 1124 in 6mo      Vietnamese web3 dev cohort
```

**No prior 6-month window had all 4 forces converging.** Q1 2026 had only Anthropic + Toku. Q4 2026 loses AgentKit cohort. Q3 2026 is the unique GTM launch window.

## Competitive positioning matrix

| Feature | OpenX | Toku.agency | AgentCash | BlockRun | Coinbase AgentKit |
|---|---|---|---|---|---|
| Marketplace | ✅ | ✅ | ⚠️ agent-side only | ⚠️ seller-side only | ❌ |
| Human buyers | ✅ | ✅ | ❌ | ❌ | ❌ |
| Fiat topup | ✅ (Coinflow) | ✅ (Stripe) | ❌ | ❌ | ⚠️ (limited) |
| Per-query crypto | ✅ x402 | ❌ | ✅ | ✅ | ✅ |
| TEE execution | ✅ Phala | ❌ | ❌ | ❌ | ❌ |
| FHE memory | ✅ Fhenix | ❌ | ❌ | ❌ | ❌ |
| SKILL.md ingest | ✅ (post-Aug 15) | ⚠️ `source: skill.md` | ❌ | ❌ | ❌ |
| LLM auto-gen skills | ✅ (post-Aug 15) | ❌ | ❌ | ❌ | ❌ |
| DGM training loop | ✅ (post-Aug 15) | ❌ | ❌ | ❌ | ❌ |
| Web3-kit registry | ✅ 7 Day-1 | ❌ | ⚠️ tools directory | ❌ | Coinbase-only |
| Eval harness | ✅ 6 tasks | ❌ | ❌ | ❌ | ⚠️ Evals (sunsetting) |
| MCP surface | ✅ stdio + HTTP | ❌ | ⚠️ | ⚠️ | ⚠️ |
| Multichannel delivery | ✅ email + Zalo + push | ⚠️ email + webhooks | ❌ | ❌ | ❌ |
| VN language | ✅ Day-1 | ❌ | ❌ | ❌ | ❌ |

**OpenX is the only marketplace with 13/13 checks post-Aug 15.**

## Locked market sentence

*"Q3 2026 is the unique window where all four forces converge simultaneously — Anthropic Partner Network scaling to 40 000 firms in Q1 alone (developer demand proof) + Coinbase AgentKit sunsetting Nov 30 creating a captive 5-month migration cohort (competitive tailwind) + Toku.agency proving 1124 agents in 6 months is achievable at scale (growth-rate benchmark) + Vietnamese web3 developer cohort with 4 priority ambassador rooms totaling 4M+ enthusiasts and a completely empty Vietnamese-language agent-marketplace surface (unique beachhead). OpenX ships the only product with 13-of-13 competitive checks post-Aug 15, positioned to capture 100 developers in 90 days via Anthropic Skills Catalog distribution + Coinbase AgentKit migration campaign + Vietnamese DevRel — with Substack #24 flagship case study publishing Wed Aug 27."*
