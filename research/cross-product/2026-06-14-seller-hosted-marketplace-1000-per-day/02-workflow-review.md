# 02 · Workflow review — what's working, what's not, what to change

> Pham asked us to "review all days working to propose to update working flow to make it better" and "review all working & done tasks". This is the review of the **process**, not the product. The product review is in [`01-source-code-context.md`](./01-source-code-context.md).

## A · The working evidence (last 25 sessions, summarized)

### 1 · Research density (✅ high)

- 25 sessions across 13 topics in 28 days (May 26 → Jun 14).
- Average session: ~7 markdown files, ~1 800 lines, ~3-5 outbound DMs queued, ~$50K-$100K weighted pipeline.
- 16 active topics. **Cross-product topic now has 10 sessions — second-only to OpenX (12).**
- 7 sessions stacked into ~$267K cash floor / ~$830K with pilots Q3 2026 weighted pipeline (per workspace README).

### 2 · Engineering shipped per session (⚠️ uneven)

| Session | Engineering shipped same week | Engineering deferred |
|---|---|---|
| 2026-06-14 web3-webmcp | **Yes — v0.1.0-alpha shipped today, 56/56 tests** | None deferred |
| 2026-06-12 OWS wallet v0.27 | No — sprint window Sep 22-28 | 12 weeks out |
| 2026-06-12 mcp-generator | No — sprint window Sep 8-15 | 12 weeks out |
| 2026-06-12 MPT v0.26 | No — sprint window Sep 1-7 | 11 weeks out |
| 2026-06-11 arb-loop v0.1 | Partial — became `arb-mem` codebase | 50% shipped |
| 2026-06-11 OpenLoop v0.1 | Partial — became `fhe-ai-context` | 50% shipped |
| 2026-06-12 arb-loop v0.0 simple | Yes — 14-day sprint Jun 16-Jul 15 | starts Mon |
| 2026-06-10 Venice v0.27 | Partial — 9-day sprint Jun 16-25 | starts Mon |
| 2026-06-10 Frax | No — 18-day sprint Aug 11-28 | 8 weeks out |
| 2026-06-10 Celo v0.25 | Yes — shipped Jul 16 (already in production) | 0% deferred |

**Pattern:** out of 10 high-Gstack sessions, **only 4 shipped engineering inside 30 days of the research drop.** The bd-team brain produces research 5-10× faster than the 3 product brains can ship — research is outrunning code.

### 3 · Cash arrival per session (❌ rarely tracked)

- 7 of 25 sessions explicitly cite a "Day-7 cash" or "Day-14 cash" line.
- 0 sessions retroactively report what cash actually arrived after the session.
- 5 sessions cite weighted pipelines >$100K (n-payment v0.21/22/23/24/25; OpenX Walrus; Frax; Jake Brookman; Tequ XRPL; OWS v0.27); **net cash actually banked across all 5 is ~$0** as of today.
- The workspace narrative-cash-pipeline divergence is the single largest signal that **research session writing is faster than commercial validation**.

### 4 · Lighthouse customers named (⚠️ thin)

| Source | # of named lighthouse-customer commitments | # of paying lighthouse customers today |
|---|---|---|
| Cardano Vietnam Builder Series #1-#8 | 8+ DMs available; ~5 have responded warmly | 0 paying |
| OverGuild HCMC | 1 endpoint (ai.overguild.com) flagged for n-payment integration | 0 paying |
| sqrDAO + APAC DAO + Risein + Superteam VN | 4 ambassador surfaces, 13 community surfaces mapped | 0 paying |
| XRPL Foundation / Wave 9 / Tenity | 5 named programs, ~$315K combined weighted | 0 grants approved yet |
| BlockRun + AgentCash + x402scan | Cross-listing soft-asks logged in 4 sessions | 0 cross-listed |

**No paying lighthouse customer named in the last 30 days.** This is the #1 priority gap.

### 5 · AI-native skill installation (⚠️ partial)

The 2026-06-09 plan locked Day-1-7 as bd-team brain installation + 5 named agents (lead-DM-replier, grant-drafter, Substack-drafter, lighthouse-checkin, operator-meta) + the Theo-Taba 3 primitives. **5 days have elapsed; 0 of 5 agents are deployed.** The bd-team brain folder doesn't exist yet at `_brain/`.

### 6 · Substack cadence (⚠️ behind)

| Substack post | Status |
|---|---|
| #4 (Dan Martell retro, scheduled Jul 6) | Not drafted |
| #5 (Theo Taba × cross-product, scheduled Jul 13) | Not drafted |
| #6-#10 (cadence) | Backlog growing |
| #11 (portable memory, scheduled Jul 18-20) | Not drafted |
| #12 (mcp-generator, scheduled Sep 13) | Not drafted |
| #13 (OWS v0.27, scheduled Sep 28) | Not drafted |
| #14 (this session — seller-hosted marketplace, **target Mon Jun 16**) | This session is the source draft |

## B · The four root-cause patterns

### Pattern 1 — Research → ship gap

- **What's happening:** bd-team brain throughput (1 session/day, ~1 800 lines/day) is 5-10× faster than the 3 product brains' ship cadence (1 release per ~10 days).
- **Why it's happening:** research sessions are graded on Gstack score + locked sentence + named-PRs count; engineering is graded on tests-green + production-deploy + buyer-traffic. Different success criteria → different cadences.
- **Cost:** 4 weeks of research stockpile sitting unshipped. Risk that competitors ship the obvious move first (FastMCP 4.0 token-cost; MoonPay multichain SDK; Coinbase MCP 22-chain expansion).

### Pattern 2 — Lighthouse-customer cadence missing

- **What's happening:** every session lists weighted pipelines and outbound DMs but no session lists a *signed paying customer*. Sessions cite ai.overguild.com as a lighthouse customer in v0.21-v0.25 but it has not paid yet.
- **Why it's happening:** outbound is treated as a side-effect of research, not as its own gated workflow with weekly KPIs.
- **Cost:** $267K weighted Q3 pipeline → $0 banked Q2. This is the single fattest leak in the operation.

### Pattern 3 — Weekly cash gate missing

- **What's happening:** sessions don't end with a "Weekly cash impact" line. The Gstack 15-frame includes F1 (cash flow > narrative) at 3/3 in most sessions but the workspace itself doesn't audit against it.
- **Why it's happening:** sessions are shipped before the next session starts; there's no Friday retro.
- **Cost:** workflow drift toward narrative-rich, cash-poor research.

### Pattern 4 — AI-native Camcorder workflow installation skipped

- **What's happening:** the 2026-06-09 cross-product session prescribed Day-1-7 bd-team brain install (Theo Taba 3 primitives). 5 days later, 0 of 5 named agents are deployed; `_brain/` folder doesn't exist.
- **Why it's happening:** every day's session is treated as urgent; the meta-work (workflow upgrade) is bumped.
- **Cost:** the agent that should be replying to lead DMs is not deployed → DMs sit unresponded → lighthouse pipeline cools.

## C · The workflow upgrade (proposed, locked)

### Change 1 · Friday retro + Monday ship-day pattern

Every Friday session ends with a 1-line "Mon ship-day commit" that names exactly one Anchor (Sub-PRD, contract deploy, Substack post, paid pilot signed) due Monday EOD. The Mon ship-day commit gets posted to the relevant product's PRD board with a `mon-ship` label.

**Rule:** if the previous week's Mon ship-day didn't ship, this Friday session is allowed to draft research only — no new sub-PRD, no new sprint, no new pipeline addition. Forces commitment density without growing the backlog.

### Change 2 · Weekly cash gate

Every session ends with a "Weekly cash impact" line in this format:

```
Weekly cash impact: + $X cash arrived / + $Y MRR added / + $Z weighted pipeline / 0 deferred / − $W refund or churn
```

If the line is `0 cash arrived / 0 MRR added / + $50K weighted pipeline`, the session is graded as research-only. If the line shows $0 cash for 2 consecutive weeks, the next session must be a sales session — no new product research allowed.

### Change 3 · Lighthouse-customer queue (named, weekly)

Day-1 of every week: 1 named outbound DM to a known builder asking for a 15-min Loom demo or a $50/mo Silver tier signup. The DM target rotates through:

- Mon: sqrDAO operator ([contact removed])
- Tue: APAC DAO operator ([contact removed])
- Wed: OverGuild HCMC operator
- Thu: XRPL Vietnam ambassador ([contact removed] Viet Builder Hub)
- Fri: Cardano VN Builder Series #1-#8 alum (rotate weekly)

Tracked in `bd-team/_brain/sales/lighthouse-pipeline.md`. Day-30 KPI: 5 paying lighthouse sellers.

### Change 4 · Install the bd-team `_brain/` folder this session

This session's Anchor 4 (action item B-4) installs `bd-team/_brain/` and the first 2 of 5 named agents (`lead-DM-replier` + `lighthouse-checkin`). The other 3 agents come in Anchor 4 of the *next* session. **Done is better than deferred.**

### Change 5 · Replace "weighted pipeline" with "near-term cash + far-term cash"

Sessions today report a single weighted pipeline number. Replace with:

```
Near-term cash (≤30d): $X (with naming of the deal pipeline)
Far-term cash (30-180d): $Y (grants, hackathon prizes, enterprise pilots)
Total weighted pipeline: $X + $Y
```

This forces explicit acknowledgment of which deals can show up in the bank account in time to pay rent.

## D · Net effect after the workflow upgrade

| Before | After |
|---|---|
| 1 research session/day, 0 cash gates | 1 research session/day **with** weekly Friday cash gate |
| Mon ship-day not committed | Mon ship-day named in every Friday session |
| Lighthouse pipeline reported but not pursued | Daily named outbound DM rotation |
| Far-term and near-term cash blurred | Two-line cash report; near-term ≤30d explicit |
| bd-team brain not installed | bd-team `_brain/` installed this session + 2 named agents |
| Substack cadence behind | Mon Jun 16 = Substack #14 (this session's locked sentence as headline) |

## E · Performance audit per project

### arb-mem performance (last 30 days)

| Metric | Value | Trend |
|---|---|---|
| Surfaces shipped (PRD-A → PRD-19) | 49 (per `PROJECT_CONTEXT.md`) | +6 in last 14 days |
| Smoke tests passing | 9 of 9 documented in package.json | Stable |
| Production traffic | 0 paying buyers, 0 paying sellers | **flat — needs work** |
| Audit gaps closed | F1 (gasless onboarding) closed via PRD-19 | ✅ |
| Open audits | `FHENIX_FLOW_VERIFICATION.md` F2-F6 | ⚠️ |

### fhe-ai-context performance (last 30 days)

| Metric | Value | Trend |
|---|---|---|
| Surfaces shipped | ~85K LOC (per workspace README) | +Supabase migration Jun 14 |
| Production traffic | 0 paying buyers, 0 paying sellers | **flat** |
| OpenLoop v0.1 progress | 6 Sui Move modules drafted, ~50% impl | Sprint Jul 1-30 |
| Sui Overflow Walrus track demo | Jun 21 deadline, ~7 days away | **on critical path** |

### web-mcp performance (last 14 days)

| Metric | Value | Trend |
|---|---|---|
| First commit → v0.1.0-alpha shipped | ~14 days | **fastest ship in workspace** |
| Tests passing | 56/56 | ✅ |
| File-size discipline | 268 LOC max (PRODUCT.md §8) | ✅ |
| Lines of code total | ~5 500 LOC across 7 packages | Tight |
| Test suite runtime | 2.4s | Tight |
| Production deployment | docker-compose.yml in repo, not deployed yet | ⚠️ — Mon ship-day target |

## F · The Mon Jun 16 ship-day commit (this session's gate)

**Anchor:** deploy `web3-webmcp` to a public VPS at `mcp.phamnim.dev` (Caddy auto-HTTPS) + open the portal at `mcp.phamnim.dev/portal` + post Substack #14 ("Why we just open-sourced web3-webmcp — the npm SDK that turns any dApp into an agent-callable endpoint") + DM 5 lighthouse builders.

**Cash gate:** 3 paying Pro signups in Week 1 = $15 USDC. *(Not the $1000/day target; just the verification that real users actually pay.)*

**If we ship Mon Jun 16:** unblock all 6 anchors of this session.

**If we don't ship Mon Jun 16:** Tue Jun 17 session is sales-only.

## G · Cross-product brain federation (delayed, but now committed)

The 2026-06-11 cross-product upgrade plan called for `_brain/federation/` daily-cron-ingesting L6 trace events from each product brain. Status:

- arb-mem `_brain/`: not yet created
- fhe-ai-context `_brain/`: not yet created
- web-mcp `_brain/`: not yet created
- bd-team `_brain/`: not yet created (this session installs it)

**Mon Jun 16 sub-anchor:** create `_brain/` in arb-mem + fhe-ai-context + web-mcp + bd-team simultaneously. Federation cron and `cross-product-brain-federate` skill come the *next* week.
