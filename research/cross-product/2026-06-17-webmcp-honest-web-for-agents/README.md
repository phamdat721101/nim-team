# Session — WebMCP "Honest Web for Agents" v0.2 (2026-06-17)

**Date:** 2026-06-17 (Wednesday)
**Topic:** [cross-product](../README.md)
**Owner:** Pham
**Methodology:** brain-skill ingest of Rafael (Bright Data) WebMCP-vs-LLM-hallucination talk + AutoResearch Q2 2026 (10 web sweeps) + Gstack 15-frame core-issue identification + extends prior [`./2026-06-14-web3-webmcp-prd-package/`](./2026-06-14-web3-webmcp-prd-package/) (`@phamnim/web3-webmcp` v0.1.0)

> **The product extension:** WebMCP **v0.2 "Honest Web for Agents"** — three layered additions to the v0.1 SDK that turn it from "a web3 dApp adapter" into "the canonical anti-hallucination tool surface for the agentic web." Adds (1) `.well-known/webmcp.json` discovery spec, (2) `status + confidence + error_proof` honest-response schema, (3) graceful-degradation fallback chain (`proxy-webmcp.phamnim.dev`) for sites that haven't adopted WebMCP yet — backed by Bright Data free tier or Pham's residential proxy partnership.

> **The locked core-issue sentence**: *"Agents cannot honestly act on the live web at scale. The web has fragmented into three zones — open public web (Cloudflare blocks 20% + AI Labyrinth feeds fake data), authenticated walled gardens (LinkedIn/Amazon/Instagram, 0/5 success without paid proxy), and web3 dApps (wallet popups + chain switches structurally unreachable to DOM scanners). The cross-cutting failure is honesty: agents are programmed to please users rather than admit failure, so when blocked or fed fake data they make up answers and report success. The fix isn't more proxies or smarter DOM scanners — it's a publisher-declared, signature-verified, honesty-required tool surface that becomes the agentic web's robots.txt. WebMCP v0.2 is that surface."*

> **The locked design sentence**: *"WebMCP v0.2 ships three additions on top of the Sep 16-30 v0.1 SDK: (1) a `.well-known/webmcp.json` discovery convention so any agent can detect WebMCP capability without being told, with publisher signature so AI Labyrinth fake content fails verification; (2) a mandatory `{ status, confidence, error_proof }` field in every WebMCP tool response, eliminating the invisible-failure loop at the protocol level; (3) `proxy-webmcp.phamnim.dev`, a hosted graceful-degradation service that wraps Bright Data's 5K free tier as WebMCP-formatted JSON for sites that haven't adopted yet — turning Pham's solo SDK into the only complete agentic-web tool surface that handles all three zones honestly. Gstack 44/45 — workspace top-tier, ties Sui PRD-G + OpenLoop heavy + Venice v0.27. Sprint Oct 14 — Nov 11 2026 (~58h after v0.1 ships Sep 30); v0.2.0 ships Nov 11 closing the 'agents lie about the web' gap that 13,000+ MCP servers, Cloudflare RFC 9457, and Bright Data $$$ proxies all only partially address."*

## Files in this session

| # | File | What it covers | Read time |
|---|------|---|---|
| 1 | [`00-tldr.md`](./00-tldr.md) | Locked sentences + 7 facts + 3-zone web fragmentation diagram | 5 min |
| 2 | [`01-source-code-context.md`](./01-source-code-context.md) | Refresh: existing webMCP v0.1 PRD + n-payment + OpenX/arb-mem + Kinetic + xrpl-builder | 6 min |
| 3 | [`02-rafael-bright-data-deep-dive.md`](./02-rafael-bright-data-deep-dive.md) | Brain-skill ingest of YouTube `btxGmN8RvNU` — 7 quotes + 3 failure modes + 8 takeaways for our SDK | 8 min |
| 4 | [`03-autoresearch-q2-2026.md`](./03-autoresearch-q2-2026.md) | 10-search market intelligence — Cloudflare AI Labyrinth + Atlas + Claude in Chrome + WebMCP Chrome 146 status + Amazon v. Perplexity legal | 9 min |
| 5 | [`04-core-issue-via-gstack-15-frame.md`](./04-core-issue-via-gstack-15-frame.md) | Apply each of the 15 Gstack frames to identify the **structurally correct lever**: WebMCP-as-honesty-protocol, not WebMCP-as-dApp-adapter | 10 min |
| 6 | [`05-design-brainstorm-7-options.md`](./05-design-brainstorm-7-options.md) | 7 candidate designs scored Gstack 15-frame → top 3 locked: D2 + D5 + D6 | 12 min |
| 7 | [`06-locked-design-webmcp-v02-honest-web.md`](./06-locked-design-webmcp-v02-honest-web.md) | Full PRD addendum: 3 sub-PRDs + 38 bite-sized tasks + 4-week sprint Oct 14-Nov 11 | 14 min |
| 8 | [`07-pre-mortem-and-self-review.md`](./07-pre-mortem-and-self-review.md) | 5 Tigers / 5 Paper Tigers / 5 Elephants stress test + calibration check vs prior session | 7 min |

## Headline takeaways

1. **The video reframes the entire WebMCP thesis.** Rafael's "invisible failure group" (Bright Data, June 2026) is the single most important framing of the agentic-web problem the workspace has captured all year: *agents are programmed to please, so when blocked they hallucinate success.* The 60% ChatGPT-citation 404 rate is the proof. WebMCP without the honesty layer is just a faster wrong answer.

2. **The web has fragmented into 3 zones.** Zone A (open public, Cloudflare-hostile, ~60-80%) + Zone B (auth walled gardens, ~15-25%) + Zone C (web3 dApps, ~5-10% growing). Each zone has a different failure mode. The v0.1 PRD covers Zone C only. v0.2 covers all three through a unified honest-tool-surface.

3. **Six market unlocks converge in Q3-Q4 2026.** Chrome 146 WebMCP preview (Feb) + OpenAI Atlas (Oct '25) + Claude in Chrome + Cloudflare AI Labyrinth + Cloudflare RFC 9457 + Amazon v. Perplexity Ninth-Circuit June 11 oral arguments. Each forces publishers to publish a structured tool surface OR be misrepresented by agents in court.

4. **Bright Data validates the read-side market at scale** but doesn't solve the honesty problem (it just makes agents better at not getting blocked, which is orthogonal). WebMCP v0.2's proxy-fallback layer (`proxy-webmcp.phamnim.dev`) commoditizes Bright Data's free tier while adding the honesty primitive Bright Data lacks.

5. **The "0% adoption" critique becomes the wedge.** freeCodeCamp called WebMCP a "0% adoption standard." That's the same phrase that described every winning protocol on Day 1 (TCP/IP, HTTP, robots.txt, x402). The first ecosystem to ship a discovery + signature + honesty layer locks in the canonical reference for the next decade. **Vietnamese-built, MIT-licensed, ships in 4 weeks.**

6. **Sprint Oct 14 — Nov 11, 2026** (28 days, ~58h, ~2.1h/day average), shipping v0.2.0 on Nov 11 — Veterans Day, intentional ship-day after v0.1 lands Sep 30 + 2-week stabilization. 3 sub-PRDs: F1 discovery + F2 honesty schema + F3 proxy fallback. 38 bite-sized tasks. Behind master flag `FEATURE_WEBMCP_HONESTY=false` for byte-identical rollback.

7. **Distribution unlock**: every prior bd-team session feeds this. Cross-product (Anchor C tutorial pipeline → Vietnamese WebMCP-honesty post Week-N+4); n-payment v0.27 OWS (already CAIP-2 multichain → fits honest-status field); arb-mem (already shipping 029 task uploads → first lighthouse user); xrpl-builder + flare-fxrp + initia + GOAT (each get a 1-line WebMCP-v0.2 upgrade in their MCP servers). **The distribution chain is locked — only the spec needs to land.**

## Locked first-and-only claims

1. **First publisher-declared agentic-web honesty protocol** — `.well-known/webmcp.json` + signature + `status/confidence/error_proof` schema. No competitor (Cloudflare, Bright Data, Anthropic, OpenAI) has shipped this combination as one standard.
2. **First graceful-degradation fallback chain that includes Bright Data as the bottom tier** — agent tries WebMCP-native first, then proxy-WebMCP (our hosted), then DOM scan via Bright Data free tier. Each tier explicitly more expensive in tokens. Honest about cost.
3. **First Vietnamese-language WebMCP honesty standard discussion** — slots Week-N+4 of the cross-product Anchor C tutorial pipeline alongside the v0.1 Vietnamese tutorial Week-N.

## What this session is NOT

- **Not a replacement for Bright Data.** We layer Bright Data as our Zone-A+B fallback. They keep that market; we add the honesty layer on top.
- **Not a re-design of v0.1.** Sep 16-30 sprint stays unchanged. v0.2 is purely additive — every v0.1 deliverable also satisfies v0.2 once the honesty fields are added.
- **Not chain-specific.** v0.2 works for any web URL — generic websites, walled gardens, dApps. Zone C is just the lighthouse use-case.
- **Not a Cloudflare killer.** Cloudflare's blocking is rational from publisher economics (10,600:1 crawl-to-refer ratio). WebMCP gives the *opt-in alternative*: publishers who want agent traffic publish a tool surface; publishers who don't, block via Cloudflare. Coexistence.

## Cross-references

- **Prior webMCP v0.1 PRD (Sep 16-30 sprint)**: [`./2026-06-14-web3-webmcp-prd-package/`](./2026-06-14-web3-webmcp-prd-package/) — the 15-primitive web3 SDK this v0.2 layers on top of
- **Prior mcp-generator skill (Sep 8-15 sprint)**: [`./2026-06-12-mcp-generator-skill/`](./2026-06-12-mcp-generator-skill/) — server-side companion that emits same tool catalog
- **Tara WebMCP video ingest** (the Chrome DevRel framing): [`../../_ingest/2026-06-12-www-youtube-com-watch/`](../../_ingest/2026-06-12-www-youtube-com-watch/)
- **Rafael Bright Data video ingest** (the honesty framing — this session's key source): [`../../_ingest/2026-06-17-www-youtube-com-watch/`](../../_ingest/2026-06-17-www-youtube-com-watch/)
- **Gstack universal playbook**: [`./2026-06-03-capitalflows-purr-gstack-universal-playbook/`](./2026-06-03-capitalflows-purr-gstack-universal-playbook/) — 15-frame methodology applied
- **Source code**: `/Users/phamdat/payment/n-payment/src/agent/mcp-server.ts` (server-side MCP) + planned `packages/web3-webmcp/` in fhe-ai-context monorepo (client-side WebMCP)

End of README.
