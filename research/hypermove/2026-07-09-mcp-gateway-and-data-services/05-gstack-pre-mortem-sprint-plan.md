# 05 — Gstack 15-frame + pre-mortem + 40-day sprint plan

Applied per `.claude/skills/gstack-review/SKILL.md`. F13 low-float N/A (no token planned).

## §1 — Gstack 15-frame scoring

| # | Frame | Score | Reasoning |
|---|---|---|---|
| **F1** | Cash flow > narrative | **3/3** | 3-tier per-query pricing ($0.001 + $0.01 + $0.10) generates direct revenue. HyperMove Enterprise tier bundle ($99-499/mo) adds subscription layer. Session-bundled billing (100 queries per on-chain payment) makes per-query economics viable. Day-90: ~$6-10K MRR floor from Enterprise tier + per-query fees. |
| **F2** | Convergence | **3/3** | 5 forces align Q4 2026: (a) Stellar Raven LIVE Jul 2 = pattern proven; (b) HyperMove v2.0 Sep 30 = Sentinel/observability shipped as prerequisite; (c) n-payment v0.30 Sep 21 = paid-tool.ts + mpp.ts + x402.ts production-hardened; (d) OpenX-S training pipeline Oct 21 = MCP grounding-data source pattern established; (e) Alchemy + QuickNode both shipped own MCP servers Jul 2026 confirming market demand. |
| **F3** | Asymmetric only-X | **3/3** | HyperMove is the ONLY cross-chain unified web3 MCP gateway with all 4 checkmarks: cross-chain aggregation + real-time + vector-search + per-query micropayment. Alchemy MCP is Alchemy-only. QuickNode MCP is QuickNode-only. Moralis has no MCP. Raven is Stellar-only. Empty seat cleanly held. |
| **F4** | Leader in growing space | **2/3** | Cross-chain agent-facing web3 MCP gateway category is empty; HyperMove is first-mover if ships Dec 12. Climbs to 3/3 with ≥50 active daily users + ≥3 paid-tier subscribers + Moralis partnership signed by Day-90. |
| **F5** | Anti-establishment authenticity | **3/3** | Per-query micropayment vs $99-499/mo SaaS lock-in (Alchemy/QuickNode/Moralis all charge SaaS). Cross-chain aggregation vs single-provider vendor lock. Agents pay in USDC/RLUSD/MGUSD across 27 chains vs single-currency SaaS. MIT open-source SDK primitives. |
| **F6** | Reflexive loop | **3/3** | Every HyperMove-scanned dApp becomes a catalog entry → drives more agent traffic → generates more paid_calls → makes more dApps register on `/portal/generate` for paid MCP exposure → catalog grows → discovery quality improves. Cross-chain data quality improves via each provider integration (Moralis + Alchemy + QuickNode adapters share observability + rate-limit intelligence). |
| **F7** | Burden of proof inverted | **3/3** | All catalog entries traceable to source provider (Moralis / Alchemy / QuickNode / HyperMove-scanned / n-payment adapter registry). All paid_calls logged in `mcp_calls` ledger with cryptographic tx hash. Envelope contract prevents undefined-fallback silent errors. Agent can verify every response provenance. |
| **F8** | Tail optionality | **3/3** | 4 Q4-Q1 2027 tail options: (1) artifact R2 lane for oversized results (deferred from v1.0); (2) `codemode.skill.*` runnable skills (Raven-parallel; ~10h Q1); (3) `/demo` playground for public onboarding (Raven-parallel; ~15h Q1); (4) enterprise-only tier with dedicated adapters + private catalog + SLA-backed uptime (~30h Q2). |
| **F9** | Structural forcing | **3/3** | 3 structural forces: (a) Alchemy + QuickNode + Moralis MCP proliferation Jul 2026 = market validates the aggregation-layer need; (b) x402 Foundation Linux Foundation stewardship + 25+ members = protocol adoption momentum; (c) EU AI Act + institutional AI governance Q1 2027 forcing verifiable agent-tool provenance → MCP-signed responses become compliance-relevant. |
| **F10** | Convenience moat | **3/3** | **One endpoint** (`hypermove.dev/mcp`) replaces (a) Moralis MCP registration + API keys, (b) Alchemy MCP registration + API keys, (c) QuickNode MCP registration + API keys, (d) individual chain adapter integration. **One WorkOS sign-in** replaces 3+ separate SaaS signups. 5-minute deploy-to-live vs 3+ separate integrations for competitors. |
| **F11** | Composability | **3/3** | 6 stacks compose: (a) HyperMove `/api/mcp` + `/api/paid-endpoint` (existing routes); (b) n-payment `mcp-server.ts` + `paid-tool.ts` (production primitives); (c) HyperMove `sentinel/` + `observability/` (from HM2 planned Sep); (d) 3 provider adapters (Moralis + Alchemy + QuickNode); (e) pgvector + Chroma vector-search; (f) OpenX-S grounding-data source integration. Each stack keeps identity; minimum coupling. |
| **F12** | Contrarian-defensible | **3/3** | Structural moat: competitor needs (a) build cross-chain adapter aggregation (~40h); (b) implement WorkOS-style auth + rate-limit (~15h); (c) integrate x402/MPP payment rails (~30h; n-payment ecosystem access); (d) ship vector-search backend (~15h). = ~100h competitor effort to reach parity. ~2-3 sprint cycles. |
| **F13** | Low float | **N/A** | No token planned. Skip. |
| **F14** | Rebalancing | **2/3** | Q4 launches with 3 data providers (Moralis + Alchemy + QuickNode) + 3 payment tiers + 3 pricing points. Climbs to 3/3 Q1 2027 with (a) 4th provider (e.g., Chainstack or Ankr) + (b) artifact R2 lane + (c) skill runners + (d) enterprise tier. |
| **F15** | Anti-establishment open-source | **3/3** | Full source MIT: `n-payment/src/adapters/moralis.ts` + `alchemy.ts` + `quicknode.ts` all published as reference implementations. Envelope contract spec open. Catalog schema public. Vector-search patterns documented. Zero closed-source dependencies except provider APIs themselves. |

## §2 — Aggregate score

- **Frames scoring 3/3**: F1 + F2 + F3 + F5 + F6 + F7 + F8 + F9 + F10 + F11 + F12 + F15 = **12 × 3 = 36**
- **Frames scoring 2/3**: F4 + F14 = **2 × 2 = 4**
- **F13 N/A implicit 3/3** (per gstack-review SKILL default): **+3**

**Total = 43/45 — workspace 2nd-tier ship-ready** (unofficially can round to 44/45 if F13 counted at full max).

**Ties with**:
- OpenX-S PRD-M (Jul 6, 43/45)
- AgenticFAssets hackathon (Jul 9, 43/45)

**Path to 45/45 Day-180**:
- F4 → 3/3 with ≥50 active daily users + Moralis partnership signed
- F14 → 3/3 with 4th provider adapter + artifact R2 + skill runners + enterprise tier

## §3 — Pre-mortem — 5 Tigers (weighted risk)

| # | Tiger | Prob | Impact | Weighted | Mitigation |
|---|---|---|---|---|---|
| **T1** | Moralis / Alchemy / QuickNode API cost blowup — if HyperMove aggregates without rev-share partnership, per-query costs may exceed collected fees | 35% | HIGH (3) | 1.05 | (a) Moralis partnership outreach Week 1 (approval-required per `communications.md`); (b) session-bundled billing minimizes per-query gas cost; (c) cache aggressively (24h TTL on read queries + 5min TTL on real-time queries); (d) rate-limit per-user prevents any single agent from exhausting cost budget; (e) circuit-breaker via Sentinel opens if provider costs exceed daily budget threshold |
| **T2** | Vercel serverless can't run Cloudflare Worker Dynamic Worker isolate — `execute` tool architecture blocked | 30% | MED (2) | 0.60 | (a) Fallback A: migrate `/api/mcp` to dedicated Cloudflare Worker at `mcp.hypermove.dev` (Week 2, ~15h); (b) Fallback B: use `vm2` Node sandbox with restricted API (Vercel-compatible; slower but works; ~10h); (c) Fallback C: ship `execute` as v1.1 feature; v1.0 ships only `search` + `stream.subscribe` + `vector.search` + `codemode.spec/catalog/describe` (~4h skip) |
| **T3** | Zero traction Day-90 — nobody registers, no paid queries flow | 40% | MED (2) | 0.80 | (a) Cross-workspace integration: OpenX-S mounts HyperMove MCP as grounding-data source (parallel to Raven — Jul 9 today's C-session) = automatic Day-1 usage; (b) XRPL AI Hub cohort (Heurist Mesh + LucyOS + AskSurf; 800K+ tx) cross-lists HyperMove MCP as data source in Raven-parallel pattern; (c) Substack #25 launch narrative + Vietnamese DevRel amplification; (d) 5-DM outbound cluster to top AgentKit-migration developers |
| **T4** | Pham calendar overflow — 120h sprint slips due to Q4 event conflicts | 40% | MED (2) | 0.80 | (a) Sprint scheduled AFTER HyperMove v2.0 (Sep 30) + n-payment v0.30 (Sep 21) + OpenX-S training (Oct 21) — zero prerequisite conflicts; (b) 40-day window with 22h buffer; (c) if overflow: cut vector-search backend + defer to v1.1 (~15h saved); ship v1.0 with only lexical scoring + 3 provider adapters + free/paid tier |
| **T5** | Envelope contract compat — Alchemy/Moralis/QuickNode response shapes vary; adapter normalization slower than budgeted | 25% | LOW (1) | 0.25 | (a) Prototype adapter Week 1 catches drift early; (b) envelope guard prelude (Raven pattern) traps at sandbox boundary; (c) fallback: log envelope violations to `mcp_calls.error_kind` for retro-audit; (d) Sentinel telemetry alerts on adapter error rate >5% for 15 min |

**Weighted risk score: 3.50/15** — below 6/15 ship-it threshold. **VERDICT: GO** with T1 (cost blowup) as primary concern to monitor.

## §4 — 5 Paper Tigers (dismantled)

| # | Paper Tiger | Dismantle |
|---|---|---|
| PT1 | "Alchemy MCP + QuickNode MCP are enough — why need HyperMove aggregation?" | **Wrong**: Alchemy MCP is Alchemy-only (EVM primary). QuickNode MCP is QuickNode-only. Moralis has no MCP. Agents don't want to write 3 different integrations. Aggregation layer is the actual product. Copies same pattern that made Alchemy successful vs bare RPC nodes (aggregation + polish). |
| PT2 | "Vector search on web3 data is over-engineering — lexical is enough" | **Wrong**: Web3 data queries are semantic ("show me all NFT collections on Base with >100 holders and floor price >0.5 ETH") — lexical can't parse. Vector search + Moralis metadata composition = the differentiator. Chroma/pgvector are commodity infrastructure; cost is $5-15/mo, not $500. |
| PT3 | "Session-bundled billing is complex — just charge per-query" | **Wrong**: at $0.001/query and typical gas cost ~$0.05 on Base, per-query economics don't work (net -$0.049 per query). Session bundling reduces gas overhead to ~$0.05 per 100 queries = ~$0.0005/query gas + $0.001 fee = ~$0.0005 net margin per query. Bundling is the difference between working economics and impossible economics. |
| PT4 | "10 free queries is too few — competitors give unlimited free tier" | **Wrong**: Alchemy's "free tier" is API-key-gated with usage limits + upgrade prompts. Moralis free = 100 req/day but usable per API key with rate limits. **HyperMove's 10 free queries per user per 24h is generous vs the enterprise-SaaS norm** and stops abuse (rotate accounts costs email verification). Non-paying users can still explore, learn, and evaluate — the payment gate opens after 10 queries when intent is clear. |
| PT5 | "Wait for Anthropic + OpenAI to build this instead" | **Wrong**: Anthropic Skills catalog is chain-agnostic. OpenAI AgentKit is sunsetting Nov 30 2026 (T-146 days). Neither will ship cross-chain web3 MCP gateway with x402/MPP pricing. HyperMove has 6-9 months first-mover window before any generalist agent-training tool ships cross-chain variant. |

## §5 — 5 Elephants (unspoken worries, named + mitigated)

| # | Elephant | Named risk | Mitigation |
|---|---|---|---|
| **E1** | **Pham SPOF** — 120h sprint Pham-only; sick/travel = slip | Any single day of downtime = 1/40 = 2.5% sprint slip | (a) 22h buffer built into 40-day sprint calendar; (b) weekly Fri checkpoints; (c) if 2 consecutive weeks slip, cut vector-search + defer artifact R2; ship v1.0 minimal viable |
| **E2** | **Moralis partnership rejection** — if Moralis says "no partnership, just use our public API," HyperMove pays retail rates + can't offer competitive pricing | Business case depends on rev-share OR volume discount | (a) Ship v1.0 without partnership (still viable at retail with 24h caching + rate-limit); (b) Alchemy + QuickNode fallbacks reduce Moralis dependency; (c) Q1 2027 revisit partnership if Day-90 KPIs prove volume; (d) build own Moralis-equivalent from RPC-level if partnership + retail both fail (major scope creep; defer to Q2) |
| **E3** | **x402 Foundation direction shift** — Coinbase/Cloudflare change x402 protocol between now and Nov | Payment layer breaks | (a) x402 is Linux-Foundation-stewarded Apr 2026 = neutral governance; low probability of breaking change; (b) MPP fallback via `n-payment/src/adapters/mpp.ts` if x402 breaks; (c) chain-specific x402 variants (solana-x402 + stellar-x402 + xrpl-x402) act as failover rails |
| **E4** | **Vercel Postgres cost at scale** — pgvector queries + `mcp_calls` audit log grow fast | DB cost explodes past Day-90 | (a) partition `mcp_calls` monthly with 90-day retention (audit); (b) archive to R2/S3 cold storage for compliance; (c) if cost exceeds $200/mo, migrate to Neon Postgres (cheaper for large tables) or Cloudflare D1 + Vectorize; (d) budget review Week 3 of sprint |
| **E5** | **Real-time streaming reliability** — WebSocket disconnects cost trust; agents expect deterministic behavior | Reconnect events break agent-side state | (a) Exponential backoff reconnect (5s/15s/30s/60s); (b) `{ event: "reconnected" }` message on resubscribe; (c) idempotent replay via `since_block` param on reconnect; (d) SLA doc: 95% streaming uptime; 99% Tier 1 read uptime |

## §6 — 40-day sprint calendar (Nov 3 - Dec 12 2026)

### Week 1 (Nov 3-9, ~24h) — Auth + first adapter + free tier

- **Mon Nov 3** ~4h: WorkOS AuthKit wire-up + OAuth callback endpoints
- **Tue Nov 4** ~4h: KV token store + session state management
- **Wed Nov 5** ~4h: Moralis adapter scaffold + 5 canonical methods (`getTokenBalances`, `getWalletTxns`, `getTokenPrice`, `getNftHoldings`, `getBlock`)
- **Thu Nov 6** ~4h: Rate-limit implementation (10 free per 24h; KV counter)
- **Fri Nov 7** ~4h: `search` tool with Moralis adapter + envelope contract
- **Sat Nov 8**: buffer
- **Sun Nov 9**: mandatory rest per bd-team v0.1

### Week 2 (Nov 10-16, ~30h) — Execute + paywall + Alchemy adapter

- **Mon Nov 10** ~6h: Cloudflare Worker Dynamic Worker isolate OR vm2 sandbox fallback for `execute` tool
- **Tue Nov 11** ~4h: x402 paywall integration via n-payment `paid-tool.ts` + `mcp-server.ts`
- **Wed Nov 12** ~4h: MPP fallback path via `n-payment/src/adapters/mpp.ts`
- **Thu Nov 13** ~4h: Alchemy adapter (10 canonical methods)
- **Fri Nov 14** ~4h: Envelope guard prelude + adapter router logic
- **Sat Nov 15** ~4h: Session-bundled billing (100 queries per paid session)
- **Sun Nov 16** ~4h: End-of-Week-2 smoke test + buffer

### Week 3 (Nov 17-23, ~30h) — Vector search + QuickNode + real-time

- **Mon Nov 17** ~6h: pgvector schema + bge-large-en embeddings pipeline
- **Tue Nov 18** ~4h: `codemode.vector.search` T3 tool
- **Wed Nov 19** ~4h: QuickNode adapter (8 canonical methods + streaming)
- **Thu Nov 20** ~4h: Real-time streaming layer (Moralis Streams + Alchemy Notify + QuickNode Streams aggregator)
- **Fri Nov 21** ~4h: `codemode.stream.subscribe` T2 tool + SSE streaming transport
- **Sat Nov 22** ~4h: Refresh cron (5-min real-time + daily full re-index)
- **Sun Nov 23** ~4h: End-of-Week-3 smoke test + buffer

### Week 4 (Nov 24-30, ~24h) — Tiered pricing + observability + smoke

- **Mon Nov 24** ~4h: Tiered pricing implementation ($0.001 + $0.01 + $0.10) + 402 challenge envelope
- **Tue Nov 25** ~4h: Cross-chain payment routing (`X-Payment-Chain` header)
- **Wed Nov 26** ~4h: Observability integration (HyperMove wrapMcpServer from HM1) + Sentinel telemetry
- **Thu Nov 27** ~4h: Hybrid scoring (lexical + vector + real-time tiers) end-to-end
- **Fri Nov 28** ~4h: End-to-end smoke test on Coston2 + Base + Solana testnet
- **Sat Nov 29**: buffer
- **Sun Nov 30**: mandatory rest

### Week 5-6 (Dec 1-12, ~12h) — Partnership + launch + ship-gate

- **Mon Dec 1** ~4h: Moralis partnership warm-outreach DM (approval-required) + Alchemy partnership secondary DM
- **Tue Dec 2** ~4h: Substack #25 launch post draft + Vietnamese tutorial mirror
- **Wed Dec 3-Fri Dec 5** ~0h: buffer / handle partnership responses
- **Mon Dec 8** ~2h: Final smoke + regression suite
- **Tue Dec 9** ~2h: 48h staging soak
- **Fri Dec 12** ~0h: **PRODUCTION FLIP 17:00 UTC** — master flag `FEATURE_HYPERMOVE_MCP_GATEWAY_V1=true`; Substack #25 publish (approval-required)

## §7 — Ship-gate criteria (Fri Dec 12 21:00 ICT)

Master ship-gate = **5-of-7 criteria pass**:

1. Master flag flip works both directions in <60 seconds without data loss
2. Full MCP flow end-to-end: OAuth sign-in → search (T1) → free tier 10 → paid tier T1/T2/T3 → payment settled on-chain
3. 3 data providers wired (Moralis + Alchemy + QuickNode) with adapter fallback working
4. Vector search returns semantically-relevant results for 10 canonical test queries
5. Envelope contract validated: all responses match `{ ok: true, data } | { ok: false, error }`
6. Rate-limit KV survives 100 concurrent user load test with no free-tier bypass
7. Substack #25 launch published + Vietnamese tutorial mirror + Moralis partnership DM sent

## §8 — Q3-Q4 pipeline delta

**12-mo weighted ARR target: $100-200K**

Composition:
- HyperMove Enterprise tier bundle ($99-499/mo): 30-50 buyers × $200 avg × 40% probability = **$29-60K weighted**
- Per-query platform fee (5% of x402/MPP flow): $2-5K MRR floor Day-90; $10-25K MRR Day-365 × 50% probability = **$30-90K weighted annualized**
- Data-provider revenue-share partnerships (Moralis first): $10-25K × 30% probability = **$3-8K weighted**
- Cross-workspace uplift on OpenX-S grounding-data integration: $5-10K × 60% probability = **$3-6K weighted**

**Combined workspace unified pipeline sustained** ~$1.30M floor / ~$2.82M with-pilots + **$100-200K net-new HyperMove-MCP-gateway uplift Q4 2026 - Q3 2027**.

## §9 — Cross-references

- Raven pattern digest — [`./01-raven-model-deep-dive.md`](./01-raven-model-deep-dive.md)
- HyperMove + n-payment composability matrix — [`./02-hypermove-current-state.md`](./02-hypermove-current-state.md)
- Full gateway design — [`./03-hypermove-mcp-gateway-design.md`](./03-hypermove-mcp-gateway-design.md)
- Data feed + search services — [`./04-data-feed-and-search-services.md`](./04-data-feed-and-search-services.md)
- Today's cross-workspace: OpenX-S training pipeline (Raven-integrated) — [`../../openx/2026-07-09-openx-s-agent-training-pipeline/`](../../openx/2026-07-09-openx-s-agent-training-pipeline/)
- Today's Stellar Raven K2 PR — [`../../stellar/daily/01-2026-07-09-build-with-all-products.md`](../../stellar/daily/01-2026-07-09-build-with-all-products.md)

## Locked sentence

*HyperMove MCP Gateway v1.0 ships as a 40-day sprint Nov 3 - Dec 12 2026 at ~120h Pham time (post-HyperMove v2.0 Sep 30 Sentinel + n-payment v0.30 Sep 21 + OpenX-S training pipeline Oct 21 ships) as the ONLY cross-chain unified web3 MCP gateway with all 4 checkmarks (cross-chain aggregation + real-time + vector-search + per-query micropayment) — copying Stellar Raven's 2-tool + WorkOS auth + envelope contract + Cloudflare Worker Dynamic Worker isolate pattern verbatim, wrapping Moralis + Alchemy + QuickNode + n-payment SDK's 27 chain adapters into a single endpoint at hypermove.dev/mcp with 10 free queries per authenticated user per rolling 24h then metered $0.001-$0.10 per query via n-payment's production x402 + MPP paywall (existing mcp-server.ts + paid-tool.ts primitives). ~80% of composition already exists — this is a wire-up + polish sprint (~76h data services + ~44h auth/paywall/scoring), not a new primitive build. Gstack 43/45 workspace 2nd-tier ship-ready. Pre-mortem weighted risk 3.50/15 well below 6/15 ship-it threshold. Q3-Q4 pipeline delta +$100-200K weighted 12-mo ARR via Enterprise tier bundle + per-query platform fee + Moralis partnership + cross-workspace OpenX-S grounding-data uplift.*
