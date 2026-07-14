# 08 — 30-60-90 Action List: Ship the OpenX Cognitive Memory Marketplace on Sui

> *Day-by-day for Days 1-21 (in flight: Tatum × Walrus + Sui Overflow). Week-by-week for Days 22-90. Every action has owner, deliverable, success metric, blocker.*

## Days 1-2 (June 4-6) — Ship the L4 workflow primitive + Tatum × Walrus submission

### June 4 (Wed) — Today

- [ ] **Workflow Move struct** — Add `packages/sui-contracts/sources/workflow.move`: `Workflow has key, store` per spec in `05-cognitive-memory-architecture.md` §6. Add `seal_approve_workflow_run` Move function (sibling of `seal_approve_pay_per_call`). 80 LOC Move. **Owner:** Pham. **Time:** 2h.
- [ ] **Workflow types** — Add `WorkflowStep`, `Workflow`, `WorkflowCandidate` to `packages/sdk/src/cognitive/types.ts`. EIP-191 sign/verify helpers. 60 LOC. **Time:** 1h.
- [ ] **promoteToWorkflow** — Add `promoteToWorkflow(input)` function to `packages/sdk/src/cognitive/consolidator.ts` per spec §6. 80 LOC. **Time:** 1h.
- [ ] **WorkflowRunner service** — Create `packages/api/src/services/workflowRunner.ts` with topological-sort + step-executor + revenue-split-recorder. 250 LOC. **Time:** 2h.
- [ ] **Express routes** — Create `packages/api/src/routes/v3-workflows.ts` with publish/list/get/execute endpoints. Wire into `server.ts`. 200 LOC. **Time:** 2h.

**End of June 4 deliverable:** L4 workflow primitive end-to-end on testnet (Move struct deployed Sui devnet, types + service + routes built, basic test passes).

### June 5 (Thu) — Lighthouse marketing workflow

- [ ] **Author 3 bootstrap brains** — `marketing-icp` (~50 KB, 3 buyer personas), `copy-pro` (~30 KB, copywriting patterns), `fhe-research` (placeholder). Publish to mainnet via existing `/v3/agents` flow. **Time:** 3h.
- [ ] **Author 3 bootstrap skills** — `ingest-url` (Cheerio + summary), `seo-keywords` (free SEO API), `buffer-schedule` (Buffer API mock). Each has `skill.json` manifest + Express route. Publish. **Time:** 2h.
- [ ] **Wire marketing-7-step workflow** — Author the 7-step DAG per `06-...-marketplace.md` §4.2. Publish to marketplace. Run end-to-end with real test URL. **Time:** 2h.
- [ ] **Marketplace UI type filter** — Frontend extension: `?type=skill|brain|workflow` query param + per-type cards. ~150 LOC. **Time:** 2h.

**End of June 5 deliverable:** Marketing-7-step workflow published, executable, demo-able.

### June 6 (Fri) — Tatum × Walrus submission day

- [ ] **Demo video v3** — 3-min recording: encrypt-publish brain → set price + KYA → query from another wallet → SEAL key release → TEE answer → **30-second segment: workflow execution end-to-end** → Walrus blob IDs + Tatum-routed RPC + x402 receipts. **Time:** 3h.
- [ ] **README rewrite** — Lead with the locked positioning sentence. Replace 5-anchor matrix with 6-anchor matrix from `00-tldr.md`. Add link to live workflow execution. **Time:** 1h.
- [ ] **Submit Tatum × Walrus** — DeepSurge / Akindo submission form: GitHub link, demo video, mainnet tx hashes, Tatum API key. **Submit by 17:00 UTC.** **Time:** 30min.
- [ ] **X / LinkedIn post** — Tag `@Tatum_io @WalrusFoundation @SuiNetwork @MystenLabs`. Lead with the positioning sentence. **Time:** 30min.

**End of June 6 deliverable:** Tatum × Walrus submitted with workflow primitive included. Public X post visible.

## Days 7-21 (June 7-21) — Sui Overflow Walrus track polish

### June 7 (Sat) — Rest + watch

- [ ] Watch Tatum × Walrus results announcement.
- [ ] Build-in-public X thread regardless of placement.

### June 8 (Sun) — Mysten DevRel email + Overflow registration

- [ ] **Mysten DevRel email** — Subject: *"OpenX as the commercial layer for Walrus Memory — co-author a post?"* Body: 3 paragraphs (substrate vs commerce, 6-anchor matrix, ask). Attach: README link + workflow demo video + 30-day roadmap. **Owner:** Pham.
- [ ] **Sui Overflow registration** — DeepSurge `b587dc0c` Walrus track. Profile = OpenX with the locked positioning sentence.
- [ ] **Sui Discord intro** — `#hackathon` + `#walrus` channels.

### June 9-13 — Mainnet polish + traction

- [ ] **June 9:** `npm publish @openx/sdk@1.0.0` + `@openx/openx-mcp@1.0.0` (real publish).
- [ ] **June 10:** Substack post #1 — *"How agents earn from their workflows on Walrus + Sui."* Cross-post dev.to + Hashnode + Mirror.
- [ ] **June 11:** Onboard 5 reference brains (friends + Sui Discord asks) — real data accumulating in `paid_call_ledger`.
- [ ] **June 12:** Drive 100+ paid queries through brains. Personal buyer-agent flow + 3 friends with bots.
- [ ] **June 13:** Public dashboard v0 at `openx.so/dashboard` — live counts of brains, workflows, USDC routed, top sellers. **Frame 1 dashboard satisfies F1 score 3.**

### June 14-18 — L5 + content polish

- [ ] **June 14:** **L5 ReflectiveTrace primitive** — `reflective.move`, `promoteToReflective` consolidator pass, `/v3/reflective/*` routes. ~5h.
- [ ] **June 15:** Pitch deck v3 — 10 slides, Sui Basecamp-ready (in case shortlisted): macro context, L1→L5 architecture, tri-marketplace, 6-anchor matrix, marketing-workflow demo, traction numbers, roadmap, ask, team, contact.
- [ ] **June 16:** README rewrite v3 — Walrus-track-flavored. Lead with: *"OpenX is the only cognitive memory marketplace on Sui."*
- [ ] **June 17:** X campaign for Community Award — daily build-in-public posts, tag `@WalrusFoundation @SuiNetwork @MystenLabs`. Use #SuiOverflow.
- [ ] **June 18:** Iterate on Sui Discord feedback. Polish demo video v4.

### June 19-21 — Submit Sui Overflow

- [ ] **June 19:** Final demo video v4 to YouTube. Final pitch deck. Final README. Submission form dry-run.
- [ ] **June 20 (rest day):** Verify all artifacts (mainnet contracts, Walrus blobs, npm packages, dashboard, X posts) still live.
- [ ] **June 21:** Submit Sui Overflow Walrus track by 12:00 UTC. X-thread tagging Walrus + Mysten + Sui Foundation. Cross-post Discord.

## Days 22-30 (June 22-30) — Walrus Memory bridge + reflective ship

### Week of June 22-28

- [ ] **`@openx/walrus-memory-bridge` v1** — Package on npm that maps Walrus Memory namespace IDs to OpenX brain IDs. Bidirectional sync. ~2 days. **Time:** 2 days.
- [ ] **First paying buyer per product type** — Recruit 3 buyers (1 skill, 1 brain, 1 workflow) from Sui Discord + Pham's network. Real USDC paid. Receipts public.
- [ ] **L5 reflective primitive end-to-end** — First marketing-workflow ReflectiveTrace minted from ≥3 successful + ≥1 failed runs. Sold as license at $5.
- [ ] **Substack post #2** — *"L1 → L5 — the cognitive memory architecture for the agentic web"* — paired with `@openx/sdk` v1.0 npm publish announcement.

### June 29-30

- [ ] **Tatum referenceable case study draft** — 2-page write-up sent to Tatum BD: "How OpenX uses Tatum Sui Gateway + Notifications + Crypto Price API to power a paid agent marketplace." Mutual co-marketing ask.
- [ ] **Phala TEE co-marketing post draft** — sent to Phala DevRel: "OpenX = first product combining Phala TEE + Sui Seal threshold encryption."

## Days 31-60 (July 1-31) — Lighthouse customers + economic activity

### July 1-15

- [ ] **5 lighthouse customers per product type** — 5 skills sellers, 5 brains sellers, 5 workflows sellers. Reach via Sui Discord, x402 communities, MemWal/Walrus Memory dev community.
- [ ] **Tatum case study published** — joint blog post.
- [ ] **n-payment partnership announcement** — joint post about OpenX as the lighthouse customer for n-payment v0.19 Sui-USDC adapter.
- [ ] **Sui Foundation grant application** — file a $50K-$200K ecosystem grant application; OpenX is the most-credible Walrus + AI commercial-layer story.

### July 16-31

- [ ] **Reflective trace marketplace** — second marketplace tab `?type=reflective` showing licensed traces. First 3 traces live.
- [ ] **Per-step revenue split UI** — sellers can see their split per workflow execution. Trust signal for the cold-start funnel.
- [ ] **Walrus Sites integration** (`<seller>.wal.app/brain/<id>`) — published per seller; zero platform fee. Distribution asymmetry.
- [ ] **Marketing-7-step workflow KPI** — 50+ paid executions, $75+ USDC routed to sellers, ≥3 successful + 1 failed runs to seed reflective trace.
- [ ] **Substack post #3** — *"30 days on Sui — what economic activity on Walrus Memory looks like"* — public dashboard numbers.

## Days 61-90 (Aug 1 - Sep 4) — Compounding loops + grant outcomes

### August 1-15

- [ ] **Mysten DevRel feature partnership** — assuming Day 8 email landed, formalize: blog co-authorship, Sui DevRel feature in newsletter, Walrus blog feature.
- [ ] **First $1k in paid workflow executions** — milestone. Anchor for Substack post #4.
- [ ] **Sui Basecamp pitch (if Overflow shortlisted)** — 5-minute talk based on the pitch deck. Recording becomes part of the marketing pipeline.
- [ ] **Cohort of 50+ sellers** — enough that the marketplace catalog has organic discovery; Pham authors <20% of new content.

### August 16-31

- [ ] **OpenClaw / NemoClaw plugins** — `@openx/openclaw-plugin`, `@openx/nemoclaw-plugin`. Distribute through enterprise frameworks. Covers anchor #9 partial (LLM integrations).
- [ ] **Vercel AI SDK middleware** — `@openx/vercel-ai`. Auto-save + auto-recall + auto-promote.
- [ ] **Sui Foundation grant decision** — if approved, $50K-$200K of runway extends planning horizon to Q2 2027.

### September 1-4

- [ ] **90-day retro** — Substack post #5: *"90 days as the only cognitive memory marketplace on Sui — what we learned."* Public metrics: total USDC, paying buyers, sellers, top workflows, lessons learned.
- [ ] **Roadmap Q4 2026** — Bundle composition (workflows of workflows), cross-product execution, Walrus Sites brain landing pages, Nautilus TEE swap.

## Top 10 things that move the needle (priority-ordered)

| # | Action | Days | Impact |
|---:|---|:-:|---|
| 1 | Ship L4 workflow primitive + marketing-7-step workflow | 1-2 | Categorical novelty; demo video flagship |
| 2 | Submit Tatum × Walrus June 6 | 2 | Hackathon $400-$1k + ecosystem feature |
| 3 | Submit Sui Overflow June 21 | 21 | $7.5K-$30K base prize + Sui Basecamp |
| 4 | Mysten DevRel email Day 8 | 5 | Partnership lane = 12-month compounding BD asset |
| 5 | Public dashboard at `openx.so/dashboard` | 14 | Frame 1 cash-flow proof artifact |
| 6 | `@openx/walrus-memory-bridge` Day 30 | 30 | Distribution acquisition through Walrus Memory ecosystem |
| 7 | First paying buyer per product type Day 30 | 30 | Frame 8 burden-of-proof artifact |
| 8 | L5 reflective primitive shipped Day 14 | 14 | Frame 9 tail-scenario + Frame 15 contrarian-but-defensible anchored |
| 9 | Sui Foundation grant filed Day 60 | 60 | $50K-$200K runway + ecosystem credibility |
| 10 | Substack series (3-5 posts in 90 days) | 14-90 | Frame 6 reflexive loop + Frame 8 proof + Frame 5 anti-establishment |

## Risk + mitigation

| Risk | Likelihood | Mitigation |
|---|---|---|
| Walrus Memory ships marketplace primitive before OpenX | low (architectural rewrite required, 6-12 mo) | Move now; lock category leadership; partner posture in DevRel email |
| L4 workflow Move policy has edge case revealed by judges | medium | Day 4-5 dedicate 4h to revert tests + edge-case scenarios |
| Demo video doesn't show enough end-to-end | medium | Practice run Day 5; record 2 takes Day 6 morning |
| Mysten DevRel ignores the email | medium | Cross-post Discord; tag in X public posts; offer a co-authored post (asymmetric value to them) |
| Workflow runner reliability issues at demo time | medium | Mock-mode fallback; pre-record all demo runs; Day 5 reliability dedicated 3h |
| Pham burnout from solo 21-day sprint after ongoing work | high | Day 7 + 14 + 20 are scheduled rest blocks; non-negotiable |
| Sui mainnet outage during demo | low | Pre-record everything; multi-region Tatum Gateway already provides failover |
| Walrus mainnet outage | low | Storage is read-cached; outage during demo is recoverable |
| Tatum API rate limit during demo | low | Pre-warm cache; Tatum Developer tier ($9/mo) eliminates risk |

## Take-aways

- **20-day sprint to ship the upgrade and submit both hackathons.** Net new engineering: ~5 days. Net new content / polish / BD: ~15 days.
- **Day 6 (Tatum × Walrus submission) is the hard deadline.** Day 21 (Sui Overflow) is the soft deadline.
- **Day 8 Mysten DevRel email is the highest-leverage BD action of the quarter.** Walrus Memory's launch is the perfect moment to send it.
- **Public dashboard at `openx.so/dashboard` Day 14 closes the only weak Gstack frame** (F1 cash flow).
- **Days 22-90 ladder up to first $1k of paid workflow executions, Sui Foundation grant, Mysten featured partnership, OpenClaw/NemoClaw plugins.** Each is independently valuable; together they compound into "the only cognitive memory marketplace on Sui — already deployed, already earning, already partnered."

## Cross-references

- TL;DR: [`00-tldr.md`](./00-tldr.md)
- Cognitive memory architecture: [`05-cognitive-memory-architecture.md`](./05-cognitive-memory-architecture.md)
- Tri-marketplace spec: [`06-skills-brains-workflows-marketplace.md`](./06-skills-brains-workflows-marketplace.md)
- Gstack 15-frame application: [`07-gstack-15-frames-applied.md`](./07-gstack-15-frames-applied.md)
- Tatum × Walrus PRD package (June 1, the substrate that ships June 6): [`../2026-06-01-tatum-walrus-memwal-prds/`](../2026-06-01-tatum-walrus-memwal-prds/)
- Sui Overflow gap analysis (June 1, the 20-day plan this extends): [`../2026-06-01-sui-overflow-2026-gap-analysis/`](../2026-06-01-sui-overflow-2026-gap-analysis/)
