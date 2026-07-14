# 05 — 90-Day Action Plan

**Generated:** 2026-06-01
**Sequence:** v1.0 architecture → Gateway product → revenue first dollar → distribution
**Owner:** Pham (BD/builder), with Claude Code parallel agents on engineering tasks

---

## Three sentences

The next 90 days run as one product cycle, not three projects. **Weeks 1-4: ship n-payment v1.0** (architectural fixes from §03 + 5 presets + paid MCP ergonomics). **Weeks 5-8: ship `mcp.n-payment.dev` v0.1** (managed gateway on top of v1.0). **Weeks 9-12: drive first $1K MRR** (5 lighthouse paid MCPs, Anthropic outreach, hackathon submissions all routed through Gateway).

---

## Week-by-week

### Week 1 (June 2-8) — Foundation for v1.0

| Day | Track | Output |
|---|---|---|
| Mon | Engineering — F1 Adapter Registry | Replace `PaymentClient` constructor with `ADAPTER_REGISTRY` lookup. Tests stay green. |
| Tue | Engineering — F5 Unified `PaymentChallenge` types | Define types in `src/types.ts`. Update one adapter (X402Adapter) end-to-end. |
| Wed | Engineering — F5 continued | Migrate all 11 adapters to the new `parse(response)` + `pay(challenge)` shape. |
| Thu | Engineering — F2 Two-pass policy | Split `fetchWithPayment` into probe → check → sign phases. Cap is now pre-payment. |
| Fri | BD — Notion update | Replace Notion N-Payment Solution page (`36bae753-f26b-80fc-8378-d8689b228c6b`) with v0.19 capability matrix from §01 + beachhead pitch from §04 §C7. |

Acceptance: existing tests green. Bundle size unchanged. Manual test of one paid call still works.

### Week 2 (June 9-15) — Architecture polish + early Gateway scaffolding

| Day | Track | Output |
|---|---|---|
| Mon | Engineering — F3 EIP-712 auto-resolve + F4 balance-check cache | Drop hardcoded USDC domain table; cache `name()`/`version()` per chain × token. 30s balance cache. |
| Tue | Engineering — F6 idempotency + retry + F8 spans | Idempotency LRU cache; OTel-shaped tracer. |
| Wed | Engineering — F7 error taxonomy + F11 chain registry as data | Codified `Payment*Error` tree. Aave addresses move to JSON. |
| Thu | Engineering — F9 doctor + F10 facilitator capability | `npx n-payment doctor`. `/x402/v2/supported` capability check. |
| Fri | Engineering — F12 5 presets | `nPayment.preset.{baseAgent, multiChain, paidMcp, yieldAgent, sponsoredBuyer}`. Examples for each. |

Acceptance: `npx n-payment doctor` passes. All 5 presets compile + run an example. Architecture issues B1-B12 closed.

### Week 3 (June 16-22) — v1.0 release + Gateway design

| Day | Track | Output |
|---|---|---|
| Mon | Engineering — `tests/policy.test.ts` + `tests/orchestrator.test.ts` | Branch coverage for all 6 policy rule types + 8 orchestrator branches. |
| Tue | Engineering — README rewrite + migration guide | Lead with "Stripe for paid MCP servers." Capability matrix. Quick install. |
| Wed | **v1.0.0 ship** | npm publish. CHANGELOG. GitHub release with migration guide. |
| Thu | Product — Gateway PRD | One-pager: domain, tier definitions, dashboard wireframes, deploy primitives. |
| Fri | Product — Gateway technical design | Stack pick (Cloudflare Workers + D1 + Pages OR Vercel + Postgres). Auth (GitHub OAuth). Facilitator deploy strategy (managed Morph Hoodi + Flare gasless on shared sponsor wallet). |

Acceptance: v1.0.0 live on npm. Migration guide tested by re-running examples/ end-to-end on the new types. PRD signed off.

### Week 4 (June 23-29) — Lighthouse content + Gateway plumbing

| Day | Track | Output |
|---|---|---|
| Mon | Content — blog post #1 | "The Stripe for Paid MCP Servers — n-payment v1.0" — positioning + capability matrix + paid-MCP-in-5-min walkthrough. |
| Tue | Content — blog post #2 | "Self-Hosting Your x402 Facilitator in 50 Lines" — Morph Hoodi + Flare. |
| Wed | Engineering — Gateway scaffold | Auth, basic dashboard skeleton, dev environment. |
| Thu | Engineering — Lighthouse paid MCP #1 | Web3 Protocol Intelligence (deploys leo-playbook-style endpoints + bundles). Goes live on `mcp.n-payment.dev`. |
| Fri | BD — Anthropic outreach v1 | Email Anthropic MCP catalog team with §C7 pitch + deployed lighthouse paid MCP. |

Acceptance: 2 blog posts shipped (Substack + dev.to). 1 deployed lighthouse paid MCP. Anthropic outreach sent.

### Weeks 5-6 (June 30-July 13) — Gateway v0.1

| Track | Outputs |
|---|---|
| Engineering — managed facilitator | Deploy `createMorphHoodiFacilitator` + Flare gasless relayer on Cloudflare Workers, against shared sponsor wallets. Per-publisher isolation via signed JWT + namespace. |
| Engineering — publish CLI | `npx n-payment publish ./tools.ts` — reads `paidTool({...})` definitions, deploys to Gateway, returns URL. |
| Engineering — dashboard | Sign-in via GitHub OAuth. Per-server panel: settled USDC, calls, error rate, audit log tail. |
| Engineering — billing | Stripe + USDC dual-rail. Free tier autoscales to Pro at first overage. |
| Engineering — reputation | ERC-8004 helper that registers a tool deployment + accumulates calls. Public `/p/:handle` page. |
| Engineering — lighthouse paid MCPs #2-5 | (2) agentic.market bazaar wrapper, (3) Aave yield API, (4) GOAT BTC lending status, (5) Stellar remittance escrow. Each: 1-2 days of build, deployed to Gateway. |
| BD — XRPL Foundation grant application | $25K integration grant. Reference: lighthouse paid MCP #5. |
| BD — Stellar SDF grant | $25K. Reference: Stellar remittance escrow MCP. |

Acceptance: `mcp.n-payment.dev` live. Free tier sign-up works. 1-click publish flow works. 5 lighthouse paid MCPs deployed. 2 grants in flight.

### Weeks 7-8 (July 14-27) — Pricing tiers + first paying customer

| Track | Outputs |
|---|---|
| Engineering — Pro tier | Custom domain, advanced analytics, webhook events. |
| Engineering — Team tier | Multi-publisher access controls, ERC-8004 reputation registration helpers. |
| BD — outreach (waves 1+2 from May 27) | XRPL, Stellar, GOAT, Morph, Flare foundations + Virtuals, Theoriq, Halliday, Olas. Now armed with v1.0 + live Gateway demo. |
| BD — Anthropic / AWS Bedrock / Cursor | Direct outreach to MCP catalog teams with the deployed paid MCPs as proof-of-work. |
| Content — blog post #3 | "Cross-Chain Agent Treasury: Aave + XRPL Under One Roof" — drives use case 3 awareness for Pro upsells. |
| Hackathon — Morph (deadline mid-July) + Stellar APAC (July 15) | Submit lighthouse #5 (Stellar escrow) and a Morph variant of #1. Both deployed via Gateway. |

Acceptance: first paying customer (Pro $19/mo). 2 hackathon submissions. 5 BD conversations in flight. 3+ blog posts published.

### Weeks 9-10 (July 28-Aug 10) — Distribution + revenue scale

| Track | Outputs |
|---|---|
| Engineering — Bundle authoring | "Compose 3+ MCP servers into a paid bundle" feature. Bundle gets one URL; underlying servers each settle. Bundle author keeps a configurable rev share. (This puts n-payment ahead of Coinbase on bundle author monetization.) |
| Engineering — analytics polish | Cohort retention, geo, conversion funnels. |
| BD — Foundation grants close | Aim for 1-2 $25K grants closed by Aug 10. |
| BD — Anthropic / Cursor follow-up | Convert Week 4-7 conversations into formal partnership / featured catalog entry. |
| Content — case study | "How I Made $X With a Paid MCP" — interview a top-revenue Gateway publisher. |
| Hackathon — Sui Overflow (June 20 may have been weeks ago; re-check). Mantle Turing Test (June 15 missed). | Refresh schedule based on actual deadlines. |

Acceptance: 50+ paying sellers. ~$1.5K MRR. 1 foundation grant closed.

### Weeks 11-12 (Aug 11-24) — Reflection + 2026 H2 plan

| Track | Outputs |
|---|---|
| Product — retrospective | What converted? What didn't? Tier mix vs assumptions in §04 §C3. |
| Product — v1.1 PRD | Based on top 5 customer requests after 90 days of operation. |
| BD — Q3 plan | Refresh outreach playbook with what actually worked. Switch from "introduce yourself" to "show me your MCP, I'll send 100 buyers." |
| Engineering — Bundle authoring polish | Ship to Pro tier + introduce the volume-fee economics for bundle authors. |
| Content — quarterly review post | "90 days of paid MCP-as-a-Service: lessons + numbers" |

Acceptance: 100+ paying sellers, $3K+ MRR, retro complete, v1.1 PRD signed off.

---

## Parallel tracks (run continuously)

### Documentation
- README updates with each major release
- Migration guides on every breaking change
- Per-preset cookbook (5 entries — one per preset from F12)
- Per-protocol troubleshooting (x402, MPP, XRPL, Stellar, Morph, Flare, GOAT)

### Community
- Discord or Telegram for SDK + Gateway users (low ceremony; avoid the support-burden trap by routing all paid-tier issues to a help@ inbox)
- Weekly office hours starting week 5 (1 hr Wed)

### Observability of n-payment itself
- Public status page for `mcp.n-payment.dev` (uptime + latency P50/P95)
- Public dashboard for "tx routed through n-payment Gateway" (proof of work)

### Hackathons
- Every hackathon submission ships a paid MCP server published on Gateway
- Each becomes a case study + a test for the publish flow
- Re-confirm deadlines vs the May 27 schedule (Morph, Stellar APAC, Sui Overflow, Fhenix, Mantle, Celo, Tatum-Walrus, Encode, Arbitrum) and pick the 3-4 with best fit + remaining time

---

## Metrics dashboard (track weekly)

| Metric | Week 4 target | Week 8 target | Week 12 target |
|---|---:|---:|---:|
| **n-payment npm weekly downloads** | 200 | 500 | 1,500 |
| GitHub stars | 50 | 200 | 500 |
| Active paid MCP servers on Gateway | 5 (lighthouse) | 30 | 100 |
| Free-tier sign-ups | 0 | 100 | 500 |
| Paying customers | 0 | 5 | 50 |
| MRR | $0 | $200 | $1,500 |
| Settled USDC volume / mo | $0 | $5K | $25K |
| Foundation grants in flight | 2 | 5 | 5 (1-2 closed) |
| BD conversations active | 5 | 12 | 12 |
| Public blog posts | 2 | 5 | 8 |
| Hackathon submissions | 0 | 2 | 4 |

---

## Decision points (where to pause + reassess)

### End of Week 4
- v1.0 shipped? If no, defer Gateway by 1 week and ship architecture first. **Do not start Gateway on top of broken architecture.**
- Anthropic responded? If yes, prioritize their feedback in Gateway design. If no, continue plan.

### End of Week 8
- First paying customer landed? If no, the SDK→Gateway funnel is broken. Spend Week 9 on activation analysis, not new features.
- Coinbase shipped a Bazaar MCP gateway for sellers? If yes, **reposition fast** — claim "the chain-agnostic alternative" and lean into XRPL/Stellar/Flare/Morph multi-chain story. If no, continue.

### End of Week 12
- $1K+ MRR? If yes, hire a part-time engineer for v1.1. If no, the pricing or the ICP is wrong — go back to interviews before adding features.

---

## What this plan deliberately does *not* do

- **Does not chase the OFW/SME real-world stablecoin agent (use case 4).** Long sales cycle, regulatory complexity. Wait until 2027 H1 with Gateway revenue funding the Go-to-market.
- **Does not build a third-party bundle-author rev share before Coinbase decides.** Implements bundle authoring on the Gateway directly (week 9-10), but does not try to compete with Coinbase's eventual native rev share.
- **Does not spread across all 11 hackathons from May 27.** Picks 3-4 with the best Gateway-as-distribution fit and skips the rest.
- **Does not build new chain support.** v0.19 is enough breadth. Depth + DX > more chains for the next 90 days.

---

## Cross-references

- Architecture upgrade plan with detailed effort estimates: [`03-architecture-security-upgrade.md`](./03-architecture-security-upgrade.md) §F
- Beachhead use case + revenue model: [`04-revenue-use-cases-beachhead.md`](./04-revenue-use-cases-beachhead.md) §C
- Market intelligence threats to watch: [`02-market-intelligence-2026-06.md`](./02-market-intelligence-2026-06.md) "Direct Threats"
- Prior outreach playbook (still partially valid): [`../2026-05-27-sdk-and-hackathons/01-n-payment-sdk-analysis.md`](../2026-05-27-sdk-and-hackathons/01-n-payment-sdk-analysis.md) §C
- Prior hackathon strategy: [`../2026-05-27-sdk-and-hackathons/02-hackathon-strategy-n-payment.md`](../2026-05-27-sdk-and-hackathons/02-hackathon-strategy-n-payment.md)
