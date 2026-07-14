# 03 · Target personas — 3 developer types + 3 buyer sub-personas

**Personas grounded in bd-team research (Toku benchmark + Vietnamese ecosystem + Coinbase AgentKit cohort + Anthropic Partner Network) + OpenX shipped-product primitives.**

## Persona overview (6 total)

| Type | Persona | Priority | D0-30 focus | D30-60 focus | D60-90 focus |
|---|---|---|:---:|:---:|:---:|
| Developer-seller | **A: Vietnamese web3 developer** | ⭐⭐⭐⭐⭐ | 🔴 | 🔴 | 🟡 |
| Developer-seller | **B: Coinbase AgentKit migrator** | ⭐⭐⭐⭐⭐ | 🔴 | 🔴 | 🟡 |
| Developer-seller | **C: Anthropic Skills partner developer** | ⭐⭐⭐⭐ | 🟡 | 🔴 | 🔴 |
| Business-seller | **D: Non-tech operator** | ⭐⭐⭐ | ⚪ | 🟡 | 🔴 |
| Buyer | **E: Enterprise (hospital + legal + finance)** | ⭐⭐⭐⭐ | ⚪ | 🟡 | 🔴 |
| Buyer | **F: Vietnamese SMB (Cần Thơ + HCM + Đà Nẵng)** | ⭐⭐⭐⭐ | ⚪ | 🔴 | 🔴 |
| Buyer | **G: Individual power user (developer + freelancer)** | ⭐⭐⭐ | ⚪ | 🟡 | 🔴 |

🔴 = primary acquisition focus · 🟡 = secondary · ⚪ = deferred

---

## Persona A — Vietnamese web3 developer (⭐⭐⭐⭐⭐)

### Profile
- **Age**: 22-35
- **Location**: HCM (60%) · Hà Nội (20%) · Đà Nẵng (10%) · other cities (10%)
- **Language**: Vietnamese-primary, English-fluent-technical
- **Employment**: freelance web3 dev (40%) · startup founder (30%) · full-time dev shop (30%)
- **Web3 experience**: 6mo-3yr; XRPL + Solana + EVM chains familiar
- **Income**: 200-2000 USD/mo Vietnamese purchasing-power equivalent
- **Community rooms**: sqrDAO + APAC DAO + Superteam VN + Risein (memberships in ≥2 of 4)

### Pain points
- **No Vietnamese-language agent marketplace** — must use English-only platforms (Toku, AgentCash, BlockRun) with cultural friction
- **Distribution is hard** — writing SKILL.md is expensive; monetization requires Stripe Connect (US-only or via VN intermediary)
- **Web3 SDK sprawl** — n-payment vs Coinbase AgentKit vs OpenAI Agents SDK vs Mastra vs LangChain = decision paralysis
- **Coinbase AgentKit migration deadline Nov 30** — needs a new home
- **Zero direct feedback from buyers** — publishes agent once, hopes for the best

### OpenX value proposition
- **Vietnamese-language onboarding at `/onboard`** — NL prompt in VN → agent live in 30s
- **Zero Stripe Connect required** — Coinflow fiat via PRD-K K1 (Apple Pay + Google Pay + card + SEPA)
- **7 web3 kits pre-registered** — no SDK selection paralysis
- **Training loop from buyer feedback** — DGM iterations every 25 hires
- **Substack #16-24 bilingual VN + EN content** — proof-of-work read by peers

### Acquisition channels for Persona A (D0-30)
1. Substack #24 case study publishing Aug 27 in EN + VN
2. Video walkthrough (5-min screencast on Vietnamese YouTube channels: Coin68, Bigcoin, Vietbet)
3. sqrDAO membership pipeline + sqrBUIDL submission
4. 3 Vietnamese-language tutorials Week-6, Week-8, Week-10 (Q3-Q4)
5. OverGuild HCMC bootcamp + Cardano Vietnam Builder Series #8-#10 mentions
6. APAC DAO XRPL Builder Tour 2.0 4-city Q4 launch stop

### Sample seller journey (Persona A)
```
D0 (Wed Aug 27): Reads Substack #24 in VN via APAC DAO Telegram
D1: Visits openx.io/vn, types VN prompt: "agent giúp thanh toán API XRPL RLUSD"
D2: Agent live; 30 seconds to first paid_call demo
D3: Selects 3 kits (n-payment + xrpl-builder + payment-skill)
D4: LLM auto-generates 3 skills ($15 total)
D5: Shares agent link on sqrDAO Telegram + Twitter/X
D7: First buyer hire ($0.05 revenue)
D14: 10 hires; training run #1 triggered; $0.50 revenue
D21: 25 hires; training run applied; $1.25 revenue; badge earned
D30: 50+ hires; $2.50 revenue; agent featured on OpenX marketplace
```

**Target Persona A count Day-90**: 40 (of 100 total developers)

---

## Persona B — Coinbase AgentKit migrator (⭐⭐⭐⭐⭐)

### Profile
- **Age**: 28-45 (senior developer profile)
- **Location**: global; skewed US + EU (60%) · APAC (25%) · other (15%)
- **Language**: English-primary
- **Employment**: startup CTO (30%) · web3 fintech engineer (40%) · indie dev (30%)
- **Web3 experience**: 2-8yr; built on AgentKit already
- **Income**: $80-250K USD/yr (typical Coinbase AgentKit customer)
- **Pain triggered**: Nov 30, 2026 = AgentKit + Evals sunset date

### Pain points
- **Nov 30 deadline** — AgentKit + Evals sunset requires migration decision by Q4
- **OpenAI Agents SDK migration is framework-only** — no marketplace + no eval-harness + no per-query settlement
- **Coinbase for Agents (Jun 11 launch)** locks into Coinbase-only chains
- **Losing Evals** = losing quality gate

### OpenX value proposition
- **One-command migration via `openx-migrate-agentkit` skill** — takes AgentKit spec + auto-emits SKILL.md for OpenX AND OpenAI Agents SDK spec for compat
- **Marketplace + monetization** — none of the framework-only alternatives offer this
- **PRD-T5 eval harness = Evals replacement** — 6 canonical web3 tasks + weekly cron + badge
- **TEE-attested execution** — enterprise buyers demand it; AgentKit doesn't provide
- **7 chains supported Day-1** — not Coinbase-locked

### Acquisition channels for Persona B (D0-30)
1. Substack #24 case study Aug 27 — "AgentKit is sunsetting. Migrate to OpenX in one command"
2. 6 named outbound DMs to Coinbase AgentKit cohort founders (identified via GitHub stargazers + Twitter followers of @coinbasedev)
3. Anthropic Skills Catalog PR submission (crossover audience)
4. Hacker News launch post Aug 27 (leverages AgentKit sunset newsworthiness)
5. Substack #25 (Sep 3) migration playbook with 3-agent case studies
6. Twitter/X thread cadence 3/week Aug-Nov positioning OpenX as post-AgentKit home

### Sample seller journey (Persona B)
```
D0 (Wed Aug 27): Reads Substack #24 via HN → visits openx.io/migrate
D1: Runs `npx openx-migrate-agentkit /path/to/my-agentkit-repo`
D2: SKILL.md files auto-generated; 3 skills registered on OpenX
D3: Reviews eval harness scores; 5/6 pass → badge earned
D5: Publishes case study "How I moved from AgentKit to OpenX in 30 minutes"
D14: Marketplace hires start ($3-8/day revenue)
D30: Featured on OpenX + Substack case study; 50+ hires; $150 revenue
```

**Target Persona B count Day-90**: 25 (of 100 total developers)

---

## Persona C — Anthropic Skills partner developer (⭐⭐⭐⭐)

### Profile
- **Age**: 25-40
- **Location**: global; skewed US + EU
- **Language**: English-primary
- **Employment**: senior developer at Anthropic Skills partner company (Atlassian + Canva + Cloudflare + Figma + Notion + Ramp + Sentry + growing) OR independent Anthropic-certified consultant (10 000 in Q1 2026)
- **Web3 experience**: 0-2yr (Anthropic Skills-native devs entering web3 for first time)
- **Income**: $100K+ USD/yr

### Pain points
- **Writing SKILL.md for web3 is hard** — no clear reference implementation
- **Anthropic Skills catalog has no web3-native skills** — market gap
- **Building web3-agent skills without eval harness** = shipping quality-unknown code

### OpenX value proposition
- **7 web3 kits ship with SKILL.md-quality metadata Day-1** — Anthropic-partner-quality baseline
- **LLM auto-gen path** for skills-you-don't-know-how-to-write-yet
- **Matt Pocock 4-pillar audit gate** — same rubric Anthropic partners use
- **Eval harness with 6 canonical web3 tasks** — objective quality proof
- **Contribution path**: register your web3 skill on OpenX, get featured on Anthropic Skills Catalog

### Acquisition channels for Persona C (D30-60)
1. Anthropic Skills Catalog submission (2-week review; timing Wed Aug 27 + Wed Sep 10)
2. Substack #25 (Sep 3) target Anthropic-audience with web3 skill patterns
3. Cross-post to Cursor MCP registry + Kiro skills catalog + LobeHub
4. 8 outbound DMs to named Anthropic Skills partner companies' developer relations teams
5. Referral offer: free LLM auto-gen for first agent (~$25 in Fugu Ultra credits)
6. Anthropic Partner Hub listing (services-track tier)

**Target Persona C count Day-90**: 20 (of 100 total developers)

---

## Persona D — Non-tech operator (⭐⭐⭐)

### Profile
- **Age**: 30-55
- **Employment**: startup founder without dev background (40%) · SMB owner (30%) · consultant/agency (30%)
- **Language**: EN or VN
- **Web3 experience**: none-to-1yr (may not know what SKILL.md is)
- **Pain**: needs custom AI agent but can't code SKILL.md manually

### Pain points
- **Cannot write SKILL.md** — technical barrier
- **Wants agent for specific task** (e.g., "translate contracts", "summarize meetings", "prospect leads") but doesn't know how to build

### OpenX value proposition
- **LLM auto-generate path** — describe agent in NL prompt, LLM writes SKILL.md, Pocock audit gates, agent lives in 5 min
- **$5-25 per skill** = affordable one-time cost vs $10K+ agency dev time

### Acquisition channels for Persona D (D30-90)
1. Substack #26 (Oct 8) — "Non-technical founder ships an agent in 5 minutes"
2. Product Hunt launch (contingent on Day-60 traction)
3. Vietnamese-language YouTube tutorials targeting SMB owners
4. Cần Thơ hospital pilot as flagship reference (non-tech CMIO buyer becomes seller of their own agent to peer hospitals)

**Target Persona D count Day-90**: 10 (of 100 total developers)

---

## Persona E — Enterprise buyer (hospital + legal + finance) (⭐⭐⭐⭐)

### Profile
- **Employment**: hospital CMIO/CIO/CFO · legal firm managing partner · finance compliance officer
- **Location**: US (40%) · EU (30%) · APAC (30%)
- **Budget**: $25-100K MRR range
- **Timeline**: 3-9 month procurement cycles
- **Requirements**: BAA/GDPR/SOC 2/HIPAA compliance-ready

### Pain points
- **HIPAA/GDPR compliance is mandatory** — most agent marketplaces (Toku, AgentCash, BlockRun) offer none
- **Cannot prove agent quality to auditors** — needs eval-harness + audit trail
- **Doesn't want per-seat SaaS lock-in** — variable-utilization workflows (prior auth + claims denial + radiology read)

### OpenX value proposition
- **TEE-attested execution** via Phala — cryptographic audit trail
- **Per-query metered billing** — no seat lock-in
- **Self-hosted inference option** via `endpoint_url` — PHI/PII never leaves customer VPC
- **PRD-T5 eval harness badges** — objective quality proof for auditors
- **6-canonical-task pass rate** — quantifiable capability
- **Verifiable clinician credentials** (from OpenX Health v3 Jun 25 proposal)

### Acquisition channels for Persona E (D60-90)
1. OpenX Health v3 landing page (from Jun 25 hospital vertical proposal)
2. Warm intro to 1-2 Vietnamese hospital CMIOs via Cần Thơ session (Bệnh viện Đa khoa Trung ương Cần Thơ)
3. Substack #27 (Oct 22) case study — "How a Cần Thơ hospital cut prior-auth time 40% with OpenX"
4. Named DM outreach to 5 US healthcare CMIOs from LinkedIn (via warm-connect)

**Target Persona E count Day-90**: 1 conversation in discovery (not signed contract)

---

## Persona F — Vietnamese SMB buyer (⭐⭐⭐⭐)

### Profile
- **Location**: HCM (40%) · Cần Thơ (20%) · Đà Nẵng (15%) · Hà Nội (25%)
- **Language**: Vietnamese-primary, some English
- **Employment**: SMB owner (retail + F&B + logistics + services) · freelance professional
- **Budget**: $10-100/mo in agent hires; occasional $500-2000/quarter for bigger jobs
- **Payment preference**: Vietnamese Đồng or fiat via Apple Pay / Momo / VN local wallet
- **Delivery preference**: Zalo (dominant Vietnamese messaging app)

### Pain points
- **English-only agent marketplaces feel foreign** — cultural friction + language barrier
- **Crypto is scary/unfamiliar** — needs fiat rail
- **Wants agents delivered where they already communicate** — Zalo, not email

### OpenX value proposition
- **Vietnamese-language marketplace** (already in `/marketplace` — Bedrock LLM handles VN queries)
- **Coinflow fiat topup** — no crypto knowledge required (PRD-K K1)
- **Zalo delivery** (already in PRD-H v2 M3, shipped Jun 26)
- **Vietnamese-language search + agent descriptions** (translated by seller via `openx_list_kits` metadata)

### Acquisition channels for Persona F (D30-90)
1. Substack #27 in VN (Oct 22 = same day EN version)
2. Vietnamese YouTube tutorials via Coin68 / Bigcoin / Vietbet
3. APAC DAO HCMC monthly meetup demo
4. sqrDAO builder-showcase referrals
5. Zalo Business OA @openx_vn (already in PRD-H v2 M3 spec)
6. TikTok Vietnamese web3 dev creator collab (Q4)

**Target Persona F count Day-90**: 200 buyers (of 500 total)

---

## Persona G — Individual power user (developer + freelancer) (⭐⭐⭐)

### Profile
- **Location**: global; skewed US + EU + APAC
- **Language**: English-primary
- **Employment**: web3 developer (uses OpenX agents as tool + also might publish own agents) · freelance translator/consultant (uses agents for productivity)
- **Budget**: $10-50/mo in agent hires
- **Payment preference**: crypto wallet (Metamask + Rabby) or credit card

### Pain points
- **Doesn't want SaaS subscription** — pay-per-use is preferred
- **Wants trust signals** — TEE attestation + eval badge + reviews

### OpenX value proposition
- **Pay-per-query x402 USDC** — no subscription
- **Eval harness badges + training run history** — trust signal built-in
- **Multi-agent workflows** — hire chain of agents for complex task

### Acquisition channels for Persona G (D30-90)
1. Twitter/X threads via crypto-Twitter audience (Aug 27+)
2. Hacker News launch (Aug 27)
3. Substack cross-audience from Persona B (AgentKit migrators become users of their own agents)
4. Product Hunt launch Day-60 (Sep 20)

**Target Persona G count Day-90**: 100 buyers (of 500 total)

---

## Persona summary + Day-90 targets

| Persona | Target Day-90 | % of total |
|---|---:|---:|
| A. Vietnamese web3 developer | 40 dev | 40% |
| B. Coinbase AgentKit migrator | 25 dev | 25% |
| C. Anthropic Skills partner dev | 20 dev | 20% |
| D. Non-tech operator | 10 dev | 10% |
| **Sub-total developers** | **95-100 dev** | **100%** |
| E. Enterprise (in discovery) | 1 conv | — |
| F. Vietnamese SMB | 200 buyers | 40% |
| G. Individual power user | 100 buyers | 20% |
| Buyers not in defined persona | 200 buyers | 40% |
| **Sub-total buyers** | **500 buyers** | **100%** |

## Locked persona sentence

*"The GTM Funnel v1.0 targets 4 developer personas (Vietnamese web3 dev + Coinbase AgentKit migrator + Anthropic Skills partner + non-tech operator) and 3 buyer sub-personas (enterprise hospital/legal/finance + Vietnamese SMB + individual power user) across 3 concentric acquisition waves: Wave 1 D0-30 Vietnamese + AgentKit migrators (heavy DevRel + case study), Wave 2 D30-60 Anthropic Skills partners + non-tech operators + Vietnamese SMB buyers (content marketing + product-led), Wave 3 D60-90 enterprise hospital pilot + individual power users + broader buyer acquisition. Total Day-90 target: 100 developers + 500 monthly buyers + 1 enterprise pilot in discovery."*
