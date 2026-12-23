# Session — XRPL Hub in APAC: 12-Product Synthesis

> **⚠ Superseded by [2026-11-24-web3-community-baseline-refresh](../../cross-product/2026-11-24-web3-community-baseline-refresh/README.md) — community status, sizes, programs and channels re-verified on 2026-11-24 (XRPL SEA dormant, XRPL Grants invite-only, new Team1 VN / XRP Asia). Keeping this session for history.**


**Date:** 2026-06-19 (Friday)
**Topic:** [XRPL](../README.md)
**Owner:** Pham
**Methodology:** Cross-product synthesis + source-code re-scan + Gstack 15-frame + pre-mortem. **No new AutoResearch sweep** — today's [`2026-06-19-daily/`](../2026-06-19-daily/) already covers fresh market signals. This session's contribution is the *synthesis lens* over the 12-product portfolio + last 7 sessions of XRPL/APAC research.

> **Locked sentence:** *"The XRPL hub in APAC isn't a building or a fund — it's a Vietnamese-language builder destination where every XRPL primitive (x402 + RLUSD + AMM v2 + MPT + XLS-65 vault) is one `npm i n-payment` away, every dApp becomes agent-callable with one `<script>` tag via @phamnim/web3-webmcp, every paid tool settles via XLS-x402, every new Vietnamese builder finds the docs in their language at `xrpl-hub.phamnim.dev`, and every APAC city Tour stop has a live xrpl-builder + Kinetic demo running on stage. Twelve shipped or calendared products map onto a single 5-stage funnel — `bd-team` discovers, `xrpl-builder` + `xrpl-cli-ng` + `payment-skill` + `OWS` let builders try, `n-payment` + `mcp-generator` + `WebMCP` let them build, RLUSD + MPT + AMM v2 + XLS-65 let them ship, `XLS-x402` authorship + rippled C++ patch + `*.phamnim.dev` cluster let them lead. The four priority rooms (sqrDAO + APAC DAO + Superteam VN + Risein) are the funnel; Q3 2026 is the window; HyperMove × GOAT funded status (Jun 16) gives this session a warm-relationship floor it didn't have on Jun 13."*

## Why this session

The user asked, on 2026-06-19, *"how all current product can work to build XRPL hub in APAC"*. Six prior sessions answered *parts* of this — Tequ playbook (06-11), MPT (06-12), APAC community (06-13), hub operations plan (06-14), ecosystem deep-dive (06-15), smart-contract-builder analysis (06-15) — but **none cross-cuts the full 12-product portfolio onto a single APAC hub funnel**, and three new pieces of state have landed since 06-15:

1. **`@phamnim/web3-webmcp` v0.2 shipped Jun 19** (today) — 85/85 tests green, Mode A self-host (100% USDC) + Mode B hosted-proxy (90/10) — *the only client-side agent-callable XRPL dApp surface that exists*
2. **n-payment v0.28.0 published + funded under HyperMove × GOAT Builder Grants** (Jun 16) — warm-relationship status flips Match-6 from cold pitch to expansion ask
3. **mcp-generator + OWS v0.27** sprints locked for Sep 8-15 + Sep 22-28 — they ship before any APAC Tour stop

## Source

Synthesis of:
- Source-code re-scan of `payment/n-payment/src/xrpl/` (10 files), `payment/n-payment/src/goat/` (7 files), `pqd/web-mcp/packages/` (5 packages), `payment/payment-skill/` (npm), `.kiro/skills/agent-payment/SKILL.md`
- Prior XRPL sessions: 2026-06-11 (Tequ playbook), 2026-06-12 (MPT), 2026-06-13 (APAC community), 2026-06-14 (hub operations plan + 2 builder-community proposals), 2026-06-15 (ecosystem + smart-contract-builder), 2026-06-16/17/19 dailies
- Prior cross-product sessions: 2026-06-13 (APAC web3 community 13-surface deep-dive), 2026-06-12 (mcp-generator + OWS v0.27), 2026-06-17 (WebMCP honest web v0.2), 2026-06-19 (WebMCP generator product proposal + PRD)
- Workspace `README.md` (topic + recent-sessions tables, captured Jun 19 evening)

To reproduce: read those folders in order; this session is a *lens*, not a fresh data pull.

## Files in this session

| # | File | What it covers | Read time |
|---|------|---------|-----------|
| – | [`README.md`](./README.md) | This index + locked sentence | 3 min |
| 00 | [`00-tldr.md`](./00-tldr.md) | Executive summary — 12 products → 1 funnel + locked pitch | 4 min |
| 01 | [`01-source-code-and-prior-work-context.md`](./01-source-code-and-prior-work-context.md) | Verified codebase state + 7 prior session inputs | 6 min |
| 02 | [`02-the-two-empty-slots.md`](./02-the-two-empty-slots.md) | VN DevRel chair + client-side agent-callable XRPL dApp UX gaps quantified | 5 min |
| 03 | [`03-stack-as-funnel.md`](./03-stack-as-funnel.md) | 5-stage funnel × 12-product matrix (the master table) | 8 min |
| 04 | [`04-the-binding-surface.md`](./04-the-binding-surface.md) | `xrpl-hub.phamnim.dev` landing page spec + relation to existing `xrpl-vn.phamnim.dev` plan | 5 min |
| 05 | [`05-90-day-binding-plan.md`](./05-90-day-binding-plan.md) | Calendar-stitched plan (no new engineering budget) + Day-1 DMs + applications | 7 min |
| 06 | [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md) | Gstack 15-frame applied to the synthesis lens | 5 min |
| 07 | [`07-pre-mortem.md`](./07-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants stress test | 6 min |

**Recommended reading order** (limited time): `00-tldr` → `03-stack-as-funnel` → `05-90-day-binding-plan` → done in 19 min. Full read ~50 min.

## Headline takeaways

1. **The 12-product portfolio maps cleanly onto a 5-stage XRPL APAC builder funnel** (discover → try → build → ship → lead). No new product needed; one binding landing page closes the gap.
2. **Two empty slots only this stack closes**: the Vietnamese-language XRPL DevRel chair (empty across all 4 priority APAC rooms) + client-side agent-callable XRPL dApp UX (zero of 7 existing XRPL MCP servers ship this).
3. **WebMCP v0.2 (shipped today)** is the surprise unlock — it generalizes from "web3-only" to "any URL → 4-file paid bundle" with Mode A 100% / Mode B 90/10. Every Vietnamese XRPL dApp in the hub becomes agent-callable for free.
4. **HyperMove × GOAT warm-relationship status** (n-payment v0.28 funded under Builder Grants Jun 16) gives the synthesis a floor it didn't have at the 06-13 APAC session — the SDK has institutional reference status before XRPL Tour 2.0 even ships.
5. **Aggregate Gstack 44/45** (workspace top tier; 14 frames at 3/3, F4 leader-in-growing-space at 2/3 pending recognized partner status with at least one of XRPL SEA / APAC DAO / Tenity).
6. **Net new engineering: ~3-5 hours** for `xrpl-hub.phamnim.dev` static landing page. Everything else rides existing sprints (v0.26 MPT Sep 7 + mcp-generator Sep 15 + OWS v0.27 Sep 28 + WebMCP v0.1 Sep 16-30 + WebMCP v0.2 already shipped). Pham budget: ~12h over 90 days = ~8 min/day.
7. **Day-1 actions** (T+0 to T+5 days): launch landing page, send 6 outbound DMs to the named personnel graph, register for XRPL Japan Community Day Demo Day Jun 21 (T+2 days, $10K prize achievable with shipped stack), draft Wave 9/10 community-led grant.
8. **Q3 2026 XRPL pipeline contribution layered on top of prior $267K floor / $830K with-pilots stack**: this session adds the binding surface and the synthesis pitch, not new pipeline lines — it strengthens the close-rate on every existing line by 5-15% (warm relationship + integrated story + visible hub).

## Open follow-ups

- Confirm `xrpl-hub.phamnim.dev` vs the existing `xrpl-vn.phamnim.dev` (from 2026-06-14 hub-operations-plan) — recommendation in `04-the-binding-surface.md`: ship both, with `xrpl-hub` as APAC-broad index and `xrpl-vn` as the Vietnamese deep-link.
- Decide whether to pitch the synthesis as a *single grant* (Wave 9/10 community-led, $50-75K) or as a *bundle of separate asks* (Tenity Cohort VIII $200K + APAC DAO Tour 2.0 $25-50K + Wave 9/10 $50-75K).
- Confirm with [contact removed] (XRPL SEA Telegram) whether XRPL Japan Community Day Jun 21 demo registration is still open — the 2026-06-13 session noted "1 week from this session" so by Jun 19 it's T+2 days.
- Track the @bxHyperMove handle clarification (per 2026-06-18 GOAT briefing) before publishing the Substack #N announcement post — relevant because HyperMove × n-payment is part of the synthesis pitch.

## Cross-references

- **`research/xrpl/2026-06-13-xrpl-apac-community/`** — the APAC personnel graph + 4-funnel landscape this synthesis sits on top of
- **`research/xrpl/2026-06-14-xrpl-apac-hub-operations-plan.md`** — the operations doc this synthesis is the strategy companion to (operations doc = how to *run* the hub; this session = how to *staff* the hub with shipped products)
- **`research/xrpl/2026-06-15-xrpl-ecosystem-deep-dive/`** — the market intel layer (XRPL AI Starter Kit + Mastercard AP4M + DTCC tokenization + t54.ai + XLS-66d Lending)
- **`research/xrpl/2026-06-11-xrpl-developer-ecosystem-pipeline/`** — the Tequ playbook (Anchor A XLS-x402 / Anchor B `*.phamnim.dev` / Anchor C Vietnamese tutorials)
- **`research/cross-product/2026-06-13-apac-web3-community-research/`** — the 13-surface APAC web3 graph this synthesis composes XRPL into
- **`research/cross-product/2026-06-19-webmcp-generator-prd-package/`** — WebMCP v0.2 product PRD shipped today (the surprise unlock)
- **`research/cross-product/2026-06-12-mcp-generator-skill/`** — mcp-generator design (Sep 8-15 sprint; emits XRPL MCP servers)
- **`research/cross-product/2026-06-12-ows-wallet-v027-overhaul/`** — OWS v0.27 (Sep 22-28; XRPL is 1 of 11 chain families)
- **`research/goat/2026-06-14-goat-network-ecosystem-deep-dive/`** + **`research/goat/daily/2026-06-18-goat-briefing.md`** — the HyperMove × GOAT warm-relationship update that Jun 13 didn't have
- Sister topic [`research/cross-product/`](../../cross-product/) — APAC builder graph, CoinFund decentralized-AI thesis, agent-OS upgrade, Frax cross-product
- Codebases: [`/Users/phamdat/payment/n-payment/src/xrpl/`](../../../../payment/n-payment/src/xrpl/) (10 files), [`/Users/phamdat/pqd/web-mcp/`](../../../../pqd/web-mcp/) (5 packages), [`/Users/phamdat/payment/payment-skill/`](../../../../payment/payment-skill/) (npm)

## How this session was produced

```
6 prior xrpl sessions  ──┐
4 prior cross-product    ──┤
HyperMove Jun 16 + GOAT briefings ──┤  →  source-code re-scan  →  synthesis (this folder)  →  README + 8 content files
WebMCP v0.2 Jun 19 ship ──┤
workspace README state   ──┘
```

No new web fetches. No new brain-skill ingests. Pure cross-product synthesis lens at ~2h composition time.
