# 00 — TL;DR

## The question

> *"How can all current products work together to build an XRPL hub in APAC?"*

## The 1-paragraph answer

A bd-team-shipped or calendared portfolio of 12 products maps cleanly onto a 5-stage XRPL APAC builder funnel (discover → try → build → ship → lead). No new product is required. A single binding surface — `xrpl-hub.phamnim.dev` — links the existing `*.phamnim.dev` utility cluster, the Substack VN tutorial track, the Risein partner course, the n-payment + WebMCP + payment-skill quickstart, and the four priority APAC ambassador rooms (sqrDAO + APAC DAO + Superteam VN + Risein). Two slots in the APAC XRPL landscape are still empty and only this stack closes both: the Vietnamese-language XRPL DevRel chair, and client-side agent-callable XRPL dApp UX (zero of seven existing XRPL MCP servers ship this; `@phamnim/web3-webmcp` v0.2 shipped today does). Net engineering effort: ~3-5 hours for the static landing page; everything else rides four already-locked sprints (v0.26 MPT Sep 7 + mcp-generator Sep 15 + WebMCP v0.1 Sep 30 + OWS v0.27 Sep 28). The `xrpl-hub.phamnim.dev` site is *the unifier*; the `xrpl-vn.phamnim.dev` site (per the 06-14 hub-operations-plan) is its Vietnamese deep-link.

## The funnel in one table

| Stage | Builder need | Products that close it |
|---|---|---|
| **Discover** | Vietnamese-language XRPL docs | `bd-team` Substack VN · `brain-skill` ingests XRPL docs into searchable VN KB · Risein partner course |
| **Try** | Drop-in tools agents can call today | `xrpl-builder` (23 → 27 MCP tools post v0.26) · `xrpl-cli-ng` (270-commit fork) · `payment-skill` (npx) · `OWS v0.27` (1 of 11 chain families, shipping Sep 28) |
| **Build** | First-class XRPL inside multichain SDK | `n-payment` v0.28 (10 XRPL files in production) · `mcp-generator` (emits XRPL MCP in 60s, ships Sep 15) · `WebMCP v0.2` (shipped Jun 19 — 1-tag agent-callable XRPL dApp) · `Kinetic` reference app |
| **Ship** | Standards + settlement + grants | RLUSD via Wormhole NTT 6 chains · MPT issuance v0.26 Sep 7 · AMM v2 v0.24 · XLS-65 vault · Tenity Cohort VIII + Wave 9/10 + APAC DAO Tour 2.0 funding |
| **Lead** | Tequ-style protocol contribution | XLS-x402-on-XRPL authorship · rippled C++ clio patch · `*.phamnim.dev` cluster · 12 Vietnamese tutorials |

## Empty slots only this stack uniquely closes

1. **Vietnamese-language XRPL DevRel chair** — empty across sqrDAO, APAC DAO, Superteam VN, Risein. [contact removed] (Viet Builder Hub) is the closest existing surface but does not run a dedicated XRPL track. Tequ owns Japanese (40+ posts on Zenn / Qiita / Note). Korea has its own track via Korea Financial Innovation Program. SEA is English via [contact removed] + [contact removed]. **Vietnamese-language XRPL ambassador surface = empty space.**
2. **Client-side agent-callable XRPL dApp UX** — the seven existing XRPL MCP servers (lgcarrier, tamago-labs, tedlikeskix, RomThpt/mcp-xrpl, AgentTrust, 9rese, Ripple's official AI Starter Kit Nov 2025) are all server-side. Zero ship `.well-known/webmcp.json` + `<script>`-tag client-side agent-callable surfaces. **`@phamnim/web3-webmcp` v0.2 (shipped Jun 19, 85/85 tests green) is the only stack with both modes.**

## Why now (the convergence window — June 2026)

Six unlocks in a 60-90 day window, plus three new T-1 to T+0 unlocks since the 06-13 APAC session:

| # | Unlock | Date | Why it matters |
|---|---|---|---|
| 1 | XRPL AI Starter Kit | Jun 10 2026 | Ripple officially blessed agentic-XRPL as a vertical; n-payment is only 3rd-party SDK with production XRPL x402 |
| 2 | Mastercard Agent Pay for Machines (AP4M) | Jun 10 2026 | XRPL + RLUSD as settlement option for autonomous agents — Mastercard-scale validation |
| 3 | Ripple distributed-funding shift | Feb 2026 | "Independent organizations, regional hubs, venture partners, and community-led initiatives play a larger role" |
| 4 | XLS-66d Lending nearing mainnet | Jun 2026 | n-payment's vault.ts already returns MPTokenIssuanceID — auto-composes |
| 5 | DTCC tokenization Jul/Oct 2026 | Q3 2026 | $114T custodian; v0.26 MPT (Sep 7) arrives at exact institutional inflection |
| 6 | XRPL Japan Community Day Demo Day | **Jun 21 2026 (T+2 days)** | $10K USD prize, achievable demo with shipped stack |
| **7 NEW** | **HyperMove × GOAT Builder Grants funded n-payment** | **Jun 16 2026 (T-3 days)** | Pham + n-payment is named-and-credited; warm relationship floor for every other ask |
| **8 NEW** | **WebMCP v0.2 shipped (any URL → 4-file paid bundle)** | **Jun 19 2026 (T+0 days)** | Generalizes from web3-only; closes the client-side agent-callable XRPL dApp gap |
| **9 NEW** | **Today's daily XRPL sweep** | **Jun 19 2026** | F2 convergence still 5/5; v3.2.0 / xrpld activated; RLUSD #9 stablecoin globally at $1.64B; 6-week countdown to DTCC July soft-launch |

## What new effort this session adds (vs prior 6 XRPL sessions)

| Area | Already shipped/calendared | This session adds |
|---|---|---|
| Code | n-payment v0.28 + WebMCP v0.2 + xrpl-builder 23 tools + payment-skill | nothing — all 12 products already exist or are calendared |
| Engineering | 4 locked sprints (Sep 7 / Sep 15 / Sep 28 / Sep 30) | ~3-5h static landing page `xrpl-hub.phamnim.dev` |
| BD | 6 outbound DMs, Tenity application, Wave 9/10 application, Tour 2.0 pitch | the *integrated* synthesis pitch — pitch the 12-product portfolio as one hub, not 12 separate asks |
| Content | 12 Vietnamese tutorials, Substack #11-#16, brain-skill XRPL KB | one Substack post (this session as content) + one English-version on `xrpl-hub.phamnim.dev` |
| Pipeline | $267K floor / $830K with pilots (per 2026-06-13 stack) | +5-15% close-rate uplift across existing lines via warm-relationship + integrated story — not new lines |

## Aggregate Gstack 44/45 — workspace top tier

14/15 frames at 3/3; F4 leader-in-growing-space at 2/3 (pending formal "recognized partner of XRPL SEA / APAC DAO / Tenity" status). Pessimistic ceiling 39/45 if HyperMove warm-relationship doesn't translate, Wave 9/10 closes before draft submitted, and Tour 2.0 stalls. Path to 45/45 by Day-180: F4 → 3/3 once Tenity Cohort VIII admit + APAC DAO Tour 2.0 first-stop demo lands + Wave 9/10 grant signed.

See [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md) for full per-frame reasoning.

## The locked pitch (90-second elevator)

> *"The XRPL hub in APAC isn't a building or a fund — it's a Vietnamese-language builder destination where every XRPL primitive is one `npm i` away and every dApp becomes agent-callable with one `<script>` tag. n-payment v0.28 is the multichain SDK, with 10 production XRPL files; v0.26 MPT ships Sep 7, then mcp-generator Sep 15, then OWS v0.27 Sep 28. WebMCP v0.2 shipped today — every Vietnamese XRPL dApp can paste one tag and become agent-callable, with zero competitors offering this. xrpl-builder is the 23-tool MCP, payment-skill is the npx-installable agent skill, Kinetic is the live reference app at signal.overguild.com. Anchor A authors XLS-x402-on-XRPL — the canonical agentic paid-tool envelope no one else has authored yet. Anchor B is the *.phamnim.dev cluster (x402, amm-v2, rlusd-calc, mpt-issue, plus the new xrpl-hub landing page). Anchor C is the 12 Vietnamese tutorials + one rippled C++ patch in clio. The four priority rooms are sqrDAO + APAC DAO + Superteam VN + Risein. The personnel graph collapses to six names — [contact removed] + [contact removed] + [contact removed] + Tu + Kevin + Yoshitaka. HyperMove × GOAT Builder Grants Jun 16 already named Pham as the n-payment author and Kinetic as the live demo — that's the warm-relationship floor. Q3 2026 is the window. Combined Q3 pipeline already at $267K floor / $830K with pilots; this synthesis lifts the close-rate 5-15% on every line. Cost: 12 hours over 90 days at 8 minutes a day."*

## One-line summary for workspace README

> *2026-06-19: 12-product synthesis lens over the XRPL APAC hub thesis. Maps `bd-team` + `brain-skill` + `xrpl-builder` + `xrpl-cli-ng` + `payment-skill` + `OWS v0.27` + `n-payment v0.28` + `mcp-generator` + `WebMCP v0.2` + `Kinetic` + XLS-x402 authorship + `*.phamnim.dev` cluster onto a single 5-stage builder funnel. Two empty APAC slots only this stack closes: Vietnamese-language XRPL DevRel chair + client-side agent-callable XRPL dApp UX. Net new engineering ~3-5h for `xrpl-hub.phamnim.dev` landing page; rest rides 4 calendared sprints (v0.26 + mcp-gen + WebMCP v0.1 + OWS v0.27). Gstack 44/45. Pham budget ~12h over 90 days. HyperMove × GOAT warm-relationship status (Jun 16) + WebMCP v0.2 ship today (Jun 19) raise floor of every existing $267K pipeline line by 5-15%.*
