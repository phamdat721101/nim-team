# GTM + 7-Day Action List — Kinetic on Somnia

The execution checklist + Dreamathon application playbook + post-admission follow-on map. Built using Gstack overlays: **gtm-strategy**, **gtm-motions**, **stakeholder-map**, **marketing-ideas**, plus the full 7-day shippable checklist.

> Source: `05-kinetic-build-plan.md` (the build plan) + `02-somnia-deep-dive.md` (Dreamathon details).
> Session: [`README.md`](./README.md)

## TL;DR

- **Apply to Somnia Dreamathon Cohort 2 by July 15**, well ahead of the Aug 31 cutoff, to land on the early-review queue.
- **Ship build-in-public daily** during the 7-day sprint with `@SomniaDevs` / `@SomniaEco` / `@CrackedLabsXYZ` / `@supafund_xyz` tags.
- **Three secondary GTM motions** complement the primary Dreamathon push: AWS AI bounty (parallel), agentic.market listing (when chain 5031 indexed), Animoca Minds follow-on (post-Dreamathon).

## 1. Primary GTM motion — Somnia Dreamathon application

### The 200-word application paragraph (draft)

Use this as the template for the Dreamathon `dreamathon.supafund.xyz` application form. Edit for the specific question prompts; the substance is here.

> **Kinetic — onchain agentic DeFi on Somnia, the Agentic L1.**
>
> Kinetic ships three surfaces on one Somnia stack: a consumer card-swipe app for retail traders, a tool-calling LLM signal agent (running on Somnia Agents) inside every contract that wants AI verdicts, and a B2B verdict marketplace (`SomniaAgentMarket.sol`) where any Somnia contract pays STT to receive a deterministic, validator-consensus-validated trading verdict via callback.
>
> Existing track record: **5,816+ on-chain resolved predictions @ 60.8% accuracy** over 12 months on Initia EVM, queryable from any Somnia contract via JSON API agent. Four x402 payment rails live (Base, Morph, X Layer, Somnia testnet). Skill Hub manifest indexed at `agentic-skill.json`. Multi-agent debate engine (Technical + Sentiment + Fundamentals) running in production.
>
> What we ship for Cohort 2: mainnet deploy of 4 Somnia contracts (`SomniaSignalAgent`, `SomniaCardExecutor`, `SomniaOracleAdapter`, `SomniaAgentMarket`); first ERC-8004 identity registration on Somnia (the agent-trust standard not yet deployed on chain 5031); a `/somnia` consumer + builder landing page; live demo of one Solidity contract paying another for an AI verdict atomically. Built by a Filipino founder on the back of an existing live product at `ai.overguild.com`. Demo video + repo + transactions all linked.

(Word count: 198. Tighten to 150 if the form caps lower.)

### The 5 application form fields (anticipated)

Based on Cohort 1 application surface (`dreamathon.supafund.xyz`), expect these fields:

| Field | Source |
|---|---|
| Project name | "Kinetic" |
| One-line pitch | "Onchain agentic DeFi on Somnia, the Agentic L1." |
| Detailed description | The 200-word paragraph above |
| GitHub repo | `https://github.com/<TBD>/signal` (verify public at submit) |
| Live URL | `https://ai.overguild.com/somnia` |
| Demo video | YouTube link from Day 5 |
| On-chain proof | Mainnet tx hashes (deploy + first verdict + first AgentMarket buy) |
| Team | Founder (Pham), location (Vietnam/SEA), prior product link |
| Theme(s) | InfoFi + DeFi + Prediction Markets (multi-select if available) |
| Mainnet readiness | Yes (chain 5031 deployed Day 1) |

### Application timing

| Date | Action |
|---|---|
| Day 7 (Jun 6) | Submit application |
| Jun 10 | Polite follow-up email to `[email protected]` if no acknowledgment |
| Jul 1 | If no response: post to Somnia Discord `#dev-chat` and tag `@emreyeth`; reference application |
| Jul 15 | If still no response: re-submit + reach Cracked Labs / Supafund directly via X DMs |
| Aug 31 | Hard cutoff; if not in by then, target Cohort 3 or pivot to Somnia AI Hackathon if running |

## 2. Build-in-public cadence (7 days)

### Hashtags + handles to tag

- `#SomniaAgentic` (proposed; check trending volume)
- `#DreamathonCohort2`
- `#AgenticL1`
- `@SomniaDevs` `@somnia_network` `@SomniaEco` `@CrackedLabsXYZ` `@supafund_xyz`
- Tier-2: `@cdpprotocol` (x402), `@OlasNetwork`, `@VirtualsProtocol`, `@a16zcrypto`

### Post templates

#### Post 1 (Day 1) — Mainnet deploy

> *"Deploying Kinetic's full Somnia stack on mainnet today. 4 contracts: SomniaSignalAgent (deterministic LLM consensus), SomniaCardExecutor (LLM-as-brain + onchain whitelist as wall), SomniaOracleAdapter (JSON API price feeds), SomniaAgentMarket (B2B contract-pays-contract verdict marketplace). [chain 5031 explorer link] @SomniaDevs @somnia_network #AgenticL1 #DreamathonCohort2"*

#### Post 2 (Day 2) — Skill manifest + landing

> *"Kinetic's agentic-skill.json now lists 4 chains: Base, Morph, X Layer, and Somnia. Same 5,816+ resolved predictions @ 60.8% accuracy, settled on every rail. Try the Somnia rail: ai.overguild.com/somnia → @CrackedLabsXYZ @supafund_xyz #AgenticL1"*

#### Post 3 (Day 3) — Live B2B verdict

> *"Just shipped: a 30-line Solidity contract calling SomniaAgentMarket.requestVerdict() and receiving a consensus-validated APE/FADE verdict atomically. [tx hash] [callback tx hash] No off-chain webhooks, no oracle delay, no centralized AI provider. Deterministic Qwen3-30B on the validator subcommittee. @SomniaDevs"*

#### Post 4 (Day 4) — Stats endpoint

> *"Live agentic-finance metrics for Kinetic on Somnia: [screenshot of /api/v2/agent/stats]. Verifiable, real-time, settled on chain 5031. Multi-rail proof: 4 chains, one product, one set of paid AI verdicts. @somnia_network #AgenticL1"*

#### Post 5 (Day 5) — Demo video

> *"2-minute video showing Kinetic's Somnia stack end-to-end: contract calls AgentMarket → LLM Inference subcommittee runs Qwen3-30B with fixed seed → consensus on (verdict, router, calldata) → buyer callback fires → execution atomic. Built for Somnia Dreamathon Cohort 2. [YouTube link]"*

#### Post 6 (Day 6) — Tutorial drop

> *"How to consume Kinetic verdicts in your Somnia contract — full tutorial with 30 lines of Solidity. [dev.to + Hashnode link] If you're shipping a prediction market, vault, or rebalance bot on Somnia, this is the AI verdict primitive you don't have to build. @SomniaDevs @CrackedLabsXYZ"*

#### Post 7 (Day 7) — Submission complete

> *"Submitted Kinetic to Somnia Dreamathon Cohort 2. The first agentic-DeFi entrant. 5,816+ resolved on-chain predictions, 4 multi-rail x402 deployments, 4 native Somnia contracts on chain 5031, ERC-8004 identity registered. Now we ship. @SomniaDevs @CrackedLabsXYZ @supafund_xyz"*

## 3. Secondary GTM motions (parallel)

### Motion A — AWS AI bounty submission

| Field | Value |
|---|---|
| URL | https://dorahacks.io/hackathon/bounty/1299 |
| Theme | "Web3 dApp on Somnia leveraging AWS AI features" |
| Kinetic fit | Direct — Kinetic uses AWS Bedrock (Nova Lite) for the off-chain debate engine; Somnia Agents is the onchain analog |
| Effort | ~2 hours to write the submission (re-purposes the Dreamathon paragraph) |
| Risk | Low — orthogonal to Dreamathon; submit on Day 7 alongside Dreamathon |

### Motion B — agentic.market listing (when chain 5031 indexed)

| Field | Value |
|---|---|
| Status | Coinbase agentic.market currently indexes Base/Polygon/Arbitrum/World/Solana |
| Trigger | When CDP adds chain 5031 to facilitator coverage (per Coinbase announcement cadence) |
| Action | Submit `/somnia-api/api/v2/agent/decisions` to validate tool; auto-indexed on first successful settle |
| Effort | 1 hour |
| Timeline | Months — track CDP changelog |

### Motion C — Animoca Minds follow-on (post-Dreamathon)

| Field | Value |
|---|---|
| URL | Animoca Minds AI Agent Investment Programme — $10M total, early-stage agent infra |
| Trigger | After Dreamathon admission |
| Pitch | "We're the first agentic-DeFi on Somnia — Cohort 2 graduate. Need bridge to product-market fit." |
| Effort | 4 hours pitch deck + intro request |
| Timeline | Q4 2026 |

### Motion D — A16Z crypto Agent Fund touchpoint

| Field | Value |
|---|---|
| Trigger | After Dreamathon Demo Day spotlight |
| Target | Sam Ragsdale (a16z, agentic commerce thesis) per `signal-agentic-research/08-theses-reports/a16z-ai-2026-kya.md` |
| Effort | 2 hours intro request via Cracked Labs |
| Timeline | Q1 2027 |

## 4. Stakeholder map (Gstack: stakeholder-map)

| Stakeholder | Power | Interest | Action |
|---|---|---|---|
| Cracked Labs (Dreamathon co-org) | High | High | **Manage closely** — direct DM, attend office hours, ask for feedback on application |
| Supafund (AI intake + scoring) | High | Medium | **Keep satisfied** — make application AI-readable (clear structure, on-chain proof, links work) |
| `@emreyeth` (Somnia DevRel) | High | Medium | **Keep satisfied** — Discord introduction, faucet request, polite check-ins |
| Improbable / MSquared | High | Low | **Keep informed** — they fund the program; don't pester unless Cohort offers it |
| a16z / Mirana / SoftBank backers | High | Low | **Monitor** — surface only if Demo Day spotlight justifies an intro |
| `@SomniaDevs` audience (Twitter) | Low | High | **Keep informed** — daily build-in-public posts |
| Existing Kinetic users (Initia / Morph) | Low | High | **Keep informed** — blog post linking the Somnia push to existing product story |
| Cohort 1 winners (LIKWID, BALL3) | Low | Medium | **Monitor** — they may write blog posts mentioning the program; could amplify |

## 5. Marketing assets to produce (Gstack: marketing-ideas)

### Top 5 marketing assets, ranked by leverage

1. **The 200-word Dreamathon paragraph.** Single highest-leverage asset. Used in application, in `/somnia` page hero, in build-in-public Post 1, in tutorial intro.
2. **The 2-minute demo video.** Used in application, embedded on `/somnia`, in build-in-public Post 5, sent in cold X DMs to Cracked Labs.
3. **`docs/SOMNIA-INTEGRATION-TUTORIAL.md`.** Used in tutorial Post 6, dev.to / Hashnode cross-posts, anchor for Solution A2 (publish "How to consume Kinetic verdicts").
4. **The 4-rail architecture diagram.** Used in `/somnia` page, in pitch deck, in tutorial. Lift the Morph diagram and add the Somnia rail.
5. **Live `/api/v2/agent/stats` JSON.** Used as proof in every post; embedded as a screenshot in application; cited as evidence of multi-rail traction.

## 6. The 7-day execution checklist (printable)

Copy this into a Notion / Linear / Telegram pin. Mark each as done.

### Day 0 (Sat May 30)
- [ ] Confirm `SOMNIA_AGENTS_PLATFORM` address against current docs quickstart
- [ ] Run `forge test --match-contract SomniaTest --via-ir`; confirm green
- [ ] Get STT testnet faucet from `@emreyeth` in Somnia Discord
- [ ] Acquire SOMI for mainnet deploy (Stakely faucet for testnet; Binance/CEX for SOMI)
- [ ] Tag the team Telegram with this session's URL
- [ ] Person A / Person B assignment confirmed

### Day 1 (Sun May 31)
- [ ] Mainnet deploy (chain 5031): `forge script script/05_DeploySomnia.s.sol --rpc-url somnia_mainnet --broadcast --via-ir`
- [ ] Verify all 4 Somnia contracts on `explorer.somnia.network`
- [ ] Deploy 3 ERC-8004 registries to Somnia mainnet
- [ ] Register Kinetic as agent #1 in Identity registry
- [ ] Rewrite top of `README.md` to lead with Somnia
- [ ] Build-in-public Post 1 published

### Day 2 (Mon Jun 1)
- [ ] `frontend/src/pages/Somnia.tsx` shipped + deployed
- [ ] Rename `morph-skill.json` → `agentic-skill.json`; expand `chains[]` array
- [ ] 301 redirect from old morph-skill URL to new
- [ ] Update `/api/v2/agent/stats` to include `somnia` rail block
- [ ] Build-in-public Post 2 published

### Day 3 (Tue Jun 2)
- [ ] `contracts/src/SomniaBuyerExample.sol` written + tested
- [ ] Deploy `SomniaBuyerExample` to mainnet
- [ ] Trigger first paid call; capture all 4 tx hashes (request, verdict, callback, treasury)
- [ ] Record raw 90s demo video
- [ ] Build-in-public Post 3 published

### Day 4 (Wed Jun 3)
- [ ] `/api/health` exposes `somnia_configured` + Somnia chain ID
- [ ] `docs/SOMNIA-DEPLOY.md` published
- [ ] 4-rail architecture diagram (mermaid → PNG)
- [ ] Build-in-public Post 4 published

### Day 5 (Thu Jun 4)
- [ ] 200-word Dreamathon application paragraph finalized
- [ ] Demo video edited to 2 min, subtitled, uploaded to YouTube
- [ ] `docs/SOMNIA-PERSONA-Builder.md` shipped
- [ ] `/somnia` page embeds the YouTube video
- [ ] Build-in-public Post 5 (the video) published

### Day 6 (Fri Jun 5)
- [ ] `docs/SOMNIA-INTEGRATION-TUTORIAL.md` shipped
- [ ] Cross-posted to dev.to + Hashnode + ai.overguild.com/blog
- [ ] AWS AI bounty submission drafted (parallel)
- [ ] Build-in-public Post 6 published

### Day 7 (Sat Jun 6)
- [ ] Submit Dreamathon application via `dreamathon.supafund.xyz`
- [ ] Email `[email protected]` with reference + reading list
- [ ] Submit AWS AI bounty
- [ ] Final pre-flight check: all README links work, all explorer links resolve, video embeds, application form submitted
- [ ] Build-in-public Post 7 (submission live) published
- [ ] Tag a `dreamathon-cohort-2-submission` git tag

## 7. Post-admission roadmap (8 weeks)

If admitted to Cohort 2 (estimated 50% probability — favorable read given empty agentic-finance lane in Cohort 1):

| Week | Milestone |
|---|---|
| 1–2 (Foundation) | Tech bootcamp on Somnia reactive primitives (already proficient — accelerated path); deepen integration with `Reactivity` (`docs.somnia.network/developer/reactivity`) for auto-trigger card flows |
| 3–4 (Build) | Add custom multi-agent debate logic when Phase 2 custom-agents go live; ship Tagalog UI mode; integrate LI.FI router as the first whitelisted executor target on Somnia |
| 5–6 (Build) | Onboarding 5 builder ICPs to consume `SomniaAgentMarket` — 5 reference integrations (e.g., a Somnia prediction market, a Somnia vault, a Somnia rebalancer); document each as a case study |
| 7 (Polish) | UX polish; mobile breakpoints; passkey login; Bitget Wallet support |
| 8 (Demo Day) | Live Demo Day pitch; submit follow-on funding request; intro requests to backers |

## 8. Long-term (12-month) roadmap

| Quarter | Theme | Key deliverables |
|---|---|---|
| Q3 2026 | Dreamathon Cohort 2 graduation | Mainnet live, Demo Day done, $20K grant in treasury |
| Q4 2026 | Builder onboarding wave | 25 reference contracts consuming `SomniaAgentMarket`; 1M+ STT verdict revenue |
| Q1 2027 | A16z + Animoca touchpoints | Pitch closed; bridge round if needed |
| Q2 2027 | Phase 2 custom agents | Deploy custom Kinetic debate agent on Somnia; B2B clients self-serve via the marketplace |
| Q3 2027 | Multi-region GTM | Tagalog/Bahasa/Spanish localized consumer surface; SEA partnership network |
| Q4 2027 | Series A on agentic-DeFi narrative | Position as the canonical agentic-DeFi product on the canonical Agentic L1 |

## 9. Take-aways

- The Dreamathon application is **the single biggest swing of the next 30 days.** Optimize for early submission (mid-July, not Aug 31).
- **Build-in-public during the 7-day sprint creates the optics** that the application alone cannot. The application says what; the 7 daily posts show shipping cadence.
- The Solidity-builder ICP-1 is the lever; the Maria-Reyes ICP-2 humanizes. **Lead with builders for Dreamathon — Cracked Labs + Supafund are technical reviewers.**
- The 4 anchor pitches (`SomniaAgentMarket` + 5,816 track record + ERC-8004 first-mover + `/somnia` page) make the application self-evidently strong. The work is reaching the form, not convincing the form.
- After admission, the 8-week build is mostly *ecosystem integration* (LI.FI, DreamDEX, Phase 2 custom agents) — not new product. Run the playbook.
