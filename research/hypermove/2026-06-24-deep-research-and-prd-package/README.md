# Session — HyperMove deep research + Gstack review + implementation PRD package

**Date:** 2026-06-24 (Wednesday)
**Topic:** [HyperMove](../README.md)
**Owner:** Pham Nim
**Methodology:** brain-skill ingest of the canonical GOAT article + source-code re-scan of n-payment v0.29.1 and WebMCP v0.3 + Gstack 15-frame verify + pm-skill PRD package (create-prd + writing-plans + pre-mortem)
**Strategic constraint:** HyperMove positioning **does not depend on Kinetic** — `hypermove.dev` itself is the live demo (the homepage IS the WebMCP-enabled dApp).

## Source

- **HyperMove canonical article (GOAT Network, Jun 16, 2026):** [goat.network/news/meet-hypermove-bitcoin-backed-payments-for-ai-agents](https://www.goat.network/news/meet-hypermove-bitcoin-backed-payments-for-ai-agents)
- **Ingest:** [`_ingest/2026-06-24-meet-hypermove-bitcoin-backed-payments-for-ai-agents-goat-ne/`](../../../_ingest/2026-06-24-meet-hypermove-bitcoin-backed-payments-for-ai-agents-goat-ne/)
- **Yesterday's UI/UX brief (2026-06-23):** [`../../cross-product/2026-06-23-hypermove-product-brief.md`](../../cross-product/2026-06-23-hypermove-product-brief.md) — 53KB, IA + features + flows. **This session promotes it into implementation-level PRDs and drops Kinetic from the positioning.**
- **n-payment SDK source:** `/Users/phamdat/payment/n-payment/src/` (35 subdirs incl. `goat/`, `ows/`, `agent/`, `adapters/`, `xrpl/`, `flare/`, `celo/`, `initia/`, `stellar/`)
- **WebMCP SDK source:** `/Users/phamdat/pqd/web-mcp/` (5 packages × 2 apps × 3 migrations, 107/107 tests)
- **GOAT context, 7-session lineage:** [`../../goat/`](../../goat/) — daily briefings Jun 14-21 + 06-14 ecosystem deep-dive + 06-21 execution deliverables.

To re-fetch the canonical article:

```bash
BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://www.goat.network/news/meet-hypermove-bitcoin-backed-payments-for-ai-agents"
```

## Files in this session

| # | File | What it covers | Read time |
|---|------|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | Locked sentence + 5 headline takeaways + Gstack score + sprint window. | 3 min |
| 1 | [`01-source-code-context.md`](./01-source-code-context.md) | Source-code ground truth: n-payment v0.29.1 layout + WebMCP v0.3 layout + GOAT module status. No aspirational claims. | 6 min |
| 2 | [`02-hypermove-solution-deep-dive.md`](./02-hypermove-solution-deep-dive.md) | What HyperMove IS (the funded brand) + the 3 problems it solves + the 3 architectural ideas + team + funding + code samples. Direct synthesis of the canonical GOAT article + source code. **Drops Kinetic from "live demo" positioning.** | 9 min |
| 3 | [`03-market-position-and-competitor-matrix.md`](./03-market-position-and-competitor-matrix.md) | AutoResearch 8-segment refresh + 12-row competitor matrix (Coinbase x402 / AgentCash / BlockRun / MoonPay / Skyfire / Crossmint / Stripe Agent Toolkit / Olas / Theoriq / Halliday / Virtuals ACP / PayKit). | 7 min |
| 4 | [`04-gstack-15-frame-scoring.md`](./04-gstack-15-frame-scoring.md) | F1-F15 frame-by-frame scoring of the HyperMove × hypermove.dev thesis with Kinetic-free justifications. Aggregate 44/45. Pessimistic floor 39/45. | 6 min |
| 5 | [`05-design-brainstorm-and-locked-anchors.md`](./05-design-brainstorm-and-locked-anchors.md) | 8 candidate plays scored Gstack 15-frame; top 3 anchors locked + 1 ride-along. Each design with mechanism + LOC budget + acceptance criteria + reject rationale for non-locked. | 8 min |
| 6 | [`06-prd-master.md`](./06-prd-master.md) | Master PRD per the create-prd 8-section template: Summary + Contacts + Background + Objective + Market Segment + Value Propositions + Solution + Release. References sub-PRDs S1-S4. | 10 min |
| 7 | [`07-prd-sub-S1-landing-and-docs-skeleton.md`](./07-prd-sub-S1-landing-and-docs-skeleton.md) | Sprint 1 (Jul 1-7) — landing + docs skeleton sub-PRD with 22 bite-sized writing-plans tasks. | 8 min |
| 8 | [`08-prd-sub-S2-live-agent-demo-and-portal-wizard.md`](./08-prd-sub-S2-live-agent-demo-and-portal-wizard.md) | Sprint 2 (Jul 8-14) — live agent demo + portal wizard sub-PRD with 28 tasks. | 9 min |
| 9 | [`09-prd-sub-S3-mode-b-hosted-and-registry.md`](./09-prd-sub-S3-mode-b-hosted-and-registry.md) | Sprint 3 (Jul 15-22) — Mode B hosted-proxy + registry + dashboard sub-PRD with 26 tasks. | 9 min |
| 10 | [`10-prd-sub-S4-ga-launch.md`](./10-prd-sub-S4-ga-launch.md) | Sprint 4 (Jul 23-30) — GA launch + Substack + Vietnamese tutorials sub-PRD with 18 tasks. | 6 min |
| 11 | [`11-implementation-tasks.md`](./11-implementation-tasks.md) | All 94 bite-sized writing-plans tasks (T-001 → T-094) consolidated with file paths, code snippets, test commands, commit messages, day-by-day Jul 1-30 calendar. | 14 min |
| 12 | [`12-pre-mortem.md`](./12-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants. Single ship-gate at Day-21 (Jul 21). | 6 min |
| 13 | [`13-30-60-90-kpi-roadmap-and-pipeline.md`](./13-30-60-90-kpi-roadmap-and-pipeline.md) | Day-30 / Day-60 / Day-90 KPI targets + ~$140K weighted Q3 pipeline + 8 outbound DMs + Substack #17 + 4 Vietnamese tutorials. | 6 min |

**Recommended reading order:**
- **5 min** — `00-tldr.md` + `02-hypermove-solution-deep-dive.md` §1-§3.
- **20 min** — add `04-gstack-15-frame-scoring.md` + `05-design-brainstorm-and-locked-anchors.md` + `06-prd-master.md`.
- **45 min** — full read of `11-implementation-tasks.md` + `12-pre-mortem.md` + `13-30-60-90-kpi-roadmap-and-pipeline.md`.

## Headline takeaways

1. **HyperMove = brand, not new product.** The GOAT Builder Grant funded n-payment under the HyperMove name. The implementation work is `hypermove.dev` — a BD-facing consolidation surface, not a new SDK.
2. **The homepage IS the demo, with no Kinetic dependency.** Visit `hypermove.dev`, see a live agent read the WebMCP manifest, hit a `$0.01` `payment.x402` paywall, sign through n-payment, get a 200 OK — entirely on-page. The proof is the page.
3. **Three "first-and-only" claims unchanged from the GOAT article.** (a) agents never touch a private key (OWS vault); (b) BTC-as-treasury + just-in-time USDC borrow via PegBTC collateral; (c) five lines, not five hundred — `fetchWithPayment()` unifies x402 + ERC-8004 + BTC lending + OWS.
4. **Aggregate Gstack 44/45.** 14 frames at 3/3; F4 (leader-in-growing-space) at 2/3 pending Day-30 KPI delivery. Pessimistic floor 39/45 if Chrome 146 spec breaks v0.3 SDK compat AND 0 Mode B registrations by Day-90.
5. **4-sprint plan, Jul 1-30, ~80h total at 2.7h/day average.** Sprint 1 ships the landing + docs skeleton; Sprint 2 ships the live agent demo + portal wizard; Sprint 3 ships Mode B hosted + registry + dashboard; Sprint 4 ships GA + Substack #17. Day-30 KPIs: 25+ Mode B dApps registered, 1 000+ npm DLs/wk, 50+ paid calls/day, 4+ Vietnamese tutorials. Day-90 KPIs: 100+ Mode B dApps, 5 000+ npm DLs/wk, 1 000+ paid calls/day, 1 enterprise pilot @ $2-10K/mo.

## Open follow-ups

- **GOAT co-branding decision.** Send Kevin Liu DM after Day-7 ship to confirm logo placement and `/about/hypermove-x-goat` page contents.
- **Chrome 146 native fork.** Re-test SDK against the 146 nightly the week it lands (current expectation: late Q3 / early Q4 2026).
- **Hypermove registry abuse prevention.** ed25519 DNS-TXT signature is the v0.2 mechanism — confirm that's sufficient before opening Mode B at scale; revisit at Day-21 gate.
- **Bedrock vs Anthropic vs OpenAI for the homepage's live-agent panel.** Default to Anthropic Claude Haiku for cost; A/B test against AWS Bedrock Nova Micro at Day-21.
- **Vietnamese tutorial pacing.** Lock 4 published tutorials by Day-30 covering: (1) what is HyperMove?, (2) make a dApp agent-callable in 5 min, (3) ship a paid MCP with n-payment, (4) register on the hypermove.dev registry. Cadence: 1/week starting Jul 7.

## Cross-references

- **Yesterday's UI/UX brief** — [`../../cross-product/2026-06-23-hypermove-product-brief.md`](../../cross-product/2026-06-23-hypermove-product-brief.md) — IA + 35 features + 8 flows + 5 personas. **This session inherits the IA but explicitly drops the Kinetic anchor.**
- **WebMCP honest-web v0.2 session** — [`../../cross-product/2026-06-17-webmcp-honest-web-for-agents/`](../../cross-product/2026-06-17-webmcp-honest-web-for-agents/) — the upstream design that produced the honesty envelope WebMCP v0.2 ships.
- **GOAT 06-14 ecosystem deep-dive** — [`../../goat/2026-06-14-goat-network-ecosystem-deep-dive/`](../../goat/2026-06-14-goat-network-ecosystem-deep-dive/) — the BD context for the umbrella grant ask.
- **GOAT 06-18 daily briefing** — [`../../goat/daily/2026-06-18-goat-briefing.md`](../../goat/daily/2026-06-18-goat-briefing.md) — first-day re-frame of HyperMove as Pham's funded SDK.
- **GOAT 06-21 daily briefing** — [`../../goat/daily/2026-06-21-goat-briefing.md`](../../goat/daily/2026-06-21-goat-briefing.md) — most recent Builder Advocate Program + Bootcamp T-3 status.

## How this session was produced

```
GOAT article (Jun 16)  →  brain-skill ingest 2026-06-24/  →  source-code re-scan (n-payment v0.29.1 + WebMCP v0.3)
                                                          →  Gstack 15-frame verify (44/45, Kinetic-free)
                                                          →  5-8 candidate plays brainstorm
                                                          →  3 anchors locked + 1 ride-along
                                                          →  master PRD (8-section create-prd template)
                                                          →  4 sub-PRDs (S1/S2/S3/S4)
                                                          →  94 bite-sized writing-plans tasks (T-001 → T-094)
                                                          →  pre-mortem + 30/60/90 KPI roadmap + pipeline sizing
                                                          →  this README
```
