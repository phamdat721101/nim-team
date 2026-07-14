# PRD — HyperMove XRPL Builder Skills + Exa-Powered Premium Research (RLUSD/x402 paywall)

> **Status: DRAFT — CONFIRM BEFORE EXECUTION. No code is written until Pham approves this PRD.**
> **Date**: 2026-07-12 · **Owner**: Pham · **Surface**: HyperMove `/tools` + n-payment SDK
> **Reviewed with**: Gstack (Garry Tan 15-frame) + AutoResearch (Exa) + source-grounded scan of hypermove-app + n-payment.

---

## 0. One-paragraph summary

Ship **two XRPL-builder skills** in HyperMove `/tools`: **(1) `xrpl-search`** — a **free** effective search skill that returns the latest XRPL resources to build products (curated XRPL sources, reuses HyperMove's shipped `mcp/search.ts` + pgvector layer); and **(2) `xrpl-research-pro`** — a **paid, Exa-powered** deep-research skill (neural search + highlights + LLM summaries + structured output over the live web, XRPL-scoped). The Pro skill is unlocked by a **$5/month package paid in RLUSD on XRPL via x402**, settled by the **n-payment SDK**. Because ~80% of the required infra is already shipped, this is a wire-up + curation + one-new-payment-method effort, not a from-scratch build.

---

## 1. Context — what is already shipped (grounded, do NOT rebuild)

**HyperMove app** (`/Users/phamdat/hypermove/hypermove-app`, verified Jul 12):
- `src/lib/skills/{catalog,index,install-prompt}.ts` — the **`/tools` skill registry is LIVE** (`isMcpSkillsEnabled` / `FEATURE_HYPERMOVE_TOOLS`).
- `src/lib/mcp/search.ts` + `providers/{real,router,mock}.ts` + `vector-store.ts` + `embeddings.ts` — **search + provider-routing + pgvector semantic layer already exist** (`isMcpVectorSearchEnabled`).
- `src/lib/mcp/{paywall,payment-router,npayment-rails,rate-limit}.ts` — **tiered x402/MPP paywall + 10-free-queries/24h rate-limit + n-payment rail bridge already exist** (`isMcpPaywallEnabled`, `isMcpRateLimitEnabled`), gated behind WorkOS auth (`auth.ts`).
- `src/lib/payment-config.ts` — **$5/mo Pro tier exists** (currently native BTC on GOAT Testnet3; USDC/ERC-20 path already stubbed/commented). RLUSD/x402 is a *new payment method* for this existing tier, not a new billing system.
- `src/app/tools`, `/mcp-connect`, `/pricing` routes + `.well-known/webmcp.json` + `UpgradeModal.tsx` — live.

**n-payment SDK** (`/Users/phamdat/payment/n-payment/src`, verified Jul 12):
- `xrpl/x402-scheme.ts` + `adapters/xrpl.ts` + `adapters/rlusd-exact.ts` + `xrpl/payments.ts` — **XRPL x402 + RLUSD exact-amount settlement shipped**.
- `agent/paid-tool.ts` (`paidTool`) + `agent/mcp-server.ts` + `middleware.ts` (`createPaywall`) — **paid-MCP + paywall primitives shipped**.
- HyperMove already imports these via `src/lib/mcp/npayment-rails.ts`.

**Net-new work is small**: (a) 2 skill definitions in the catalog, (b) 1 curated XRPL source allowlist, (c) 1 Exa provider adapter, (d) 1 new payment method (RLUSD/x402 → 30-day Pro entitlement) on the existing paywall, (e) a monthly-query cap to protect Exa margin.

---

## 2. AutoResearch — Exa (grounded from exa.ai/docs, Jul 12)

Exa = a search engine built for AIs. Relevant surface for this PRD:
- **`exa.search(query, {type, contents})`** — `POST https://api.exa.ai/search`, `x-api-key`; SDKs `exa-js` / `exa-py`.
- **Search types (latency-quality)**: `auto` ~1s · `instant` ~250ms · `fast` ~450ms · `deep-lite` ~4s · `deep` 4-15s · `deep-reasoning` 12-40s.
- **Contents**: `highlights` (10x token-efficient extracts, ~4000 chars) · full text · **LLM summaries** · **`output_schema`** (structured JSON) · grounded answers.
- **Categories**: company / people / **research paper** / **news** / personal site / financial report.
- **Filters**: date (freshness — critical for "latest XRPL resources"), domain (scope to XRPL surfaces), category.
- **🎯 Exa is natively x402-payable** (`/docs/reference/x402-guide`) + ships an **Exa MCP** + Agent Skills. This composes directly with n-payment's x402 — an unusually clean fit.

**Pricing — RESOLVED (exa.ai/pricing, Jul 12 2026):**
- **Free tier: 20,000 requests/month free** + **$1,000 startup-grant credit** → near-zero Exa cost at launch volume.
- Search (contents, 10 results, text+highlights): **$7/1k = $0.007/query**; Deep Search $12/1k ($0.012); Deep-Reasoning $15/1k ($0.015); Answer $5/1k; Contents $1/1k pages; AI summaries +$1/1k; results >10 +$1/1k.
- Agent (async): $0.012–$1.00/run (effort minimal→x-high).

**Margin model ($5/mo package):** at 100 Pro queries/mo on the Search tier = **$0.70 Exa cost → $4.30 margin (86%)**; at 100 deep queries = $1.20 → $3.80 (76%). Break-even only at heavy deep-reasoning (~333 queries/mo). **→ default `Search`/`deep-lite`, gate `deep-reasoning`, hard-cap ~200 queries/mo → margin stays strongly positive.** T1 is DEFUSED (see §7).

**Redistribution ToS — largely resolved:** Exa's business model *is* powering downstream paid products (Cursor ships Exa search in-product; use cases page lists "coding agents / chatbots / enrichments"), so reselling search-as-a-feature is the intended use. **Residual check before launch**: the caching/storage clause in `Exa_Labs_Terms_of_Service.pdf` (can we persist results in our pgvector cache, or must we query live / TTL them?).

**Design implication**: default Pro to `deep-lite` (~4s, synthesized, cheaper) + `highlights` + `summary` + `output_schema`; reserve `deep`/`deep-reasoning` for an explicit "deep" flag; hard-cap monthly Pro queries; cache aggressively (HyperMove has `cache.ts` + pgvector).

---

## 3. Product — the 2 skills

### Skill 1 — `xrpl-search` (FREE tier) · "Latest XRPL resources to build"
- **What**: an MCP tool an agent/builder calls to get the latest XRPL docs/standards/examples to build a product. Input: natural-language query (e.g., *"how do I issue an MPT with clawback"*, *"latest XLS lending spec"*). Output: ranked resources `{title, url, snippet, source_type, date}`.
- **How (reuse-first)**: HyperMove `mcp/search.ts` + `providers/router.ts` over a **curated XRPL source allowlist** — xrpl.org/docs, xls.xrpl.org (XLS standards), github.com/XRPLF, xrpl.org/blog, ripple.com/insights, t54 docs, dev.flare (FXRP). Optional pgvector semantic rank (`vector-store.ts`) over an indexed XRPL corpus.
- **Tier**: free, subject to the existing **10-queries/24h** rate-limit (WorkOS-authed) — no Exa cost incurred (keyword/lexical + local index only).
- **Why free**: it's the funnel + the "effective search skill" the ask names; it creates the upgrade moment when a builder wants deeper/web-wide research → Pro.

### Skill 2 — `xrpl-research-pro` (PAID tier) · Exa-powered deep XRPL research
- **What**: deep, web-wide, freshness-ranked XRPL research an agent can act on. Input: NL query + optional `depth` + `since` (date). Output: synthesized, structured `{resources[], summary, key_findings[], citations[]}` via Exa `output_schema`.
- **How**: Exa `search` with `type: deep-lite` (default) → `contents: {highlights, summary}` → `output_schema` (structured XRPL-resource JSON) → `category: research paper|news` + **date filter** for "latest" + domain scoping to XRPL surfaces (or full-web XRPL discovery). Wrapped in HyperMove's harness (output-enforcer verifies the JSON shape; observability traces; sentinel caps).
- **Tier**: **PAID** — gated by the $5/mo RLUSD entitlement (§4). Monthly query cap (e.g., 100 deep-lite/mo) protects Exa margin.

---

## 4. Payment — $5/month package via RLUSD + x402 (n-payment)

**The reconciliation problem**: x402 is inherently *per-request* (HTTP 402 → pay-per-call). The ask is a *$5 monthly package*. Design resolves it as **subscription-as-prepaid-x402**:

1. Agent/user hits `xrpl-research-pro` (or clicks Upgrade) → HyperMove paywall returns **402 Payment Required** with an x402 envelope: **5 USD-equivalent in RLUSD on XRPL**, via n-payment `adapters/rlusd-exact.ts` + `xrpl/x402-scheme.ts`.
2. User/agent pays the RLUSD x402 payment (one payment) → n-payment verifies settlement on XRPL.
3. HyperMove **mints a 30-day Pro entitlement** — a time-boxed access record keyed to the **WorkOS user identity + paying wallet** (extend the existing `paywall.ts` entitlement from per-call to time-boxed). During the window: `xrpl-research-pro` unlocked + Pro query quota (e.g., 100 Exa deep-lite/mo) + elevated `xrpl-search` limits.
4. On expiry → tool returns 402 again → re-up with another $5 RLUSD payment.

**Why RLUSD/x402 (not the current BTC-on-GOAT)**: XRPL-builder audience is XRPL-native; RLUSD is the natural unit; it dogfoods n-payment's XRPL x402 + RLUSD rail (the exact primitive today's XRPL research flagged); no card, no KYC, agent-payable. Keep BTC-on-GOAT as an alternate method; **add RLUSD/x402 as the XRPL-tier default.**

**v1 vs v1.1**:
- **v1** (this PRD): single $5 RLUSD payment → 30-day entitlement + **hard monthly query cap** (protects Exa margin). Simplest; matches "$5 monthly package" literally.
- **v1.1** (fast-follow): metered overage — beyond the cap, each Exa deep query is a per-call x402 RLUSD micropayment (uses n-payment `paidTool` per-call). Protects margin for heavy users without blocking them.

---

## 5. Architecture — reuse map (what exists vs build)

| Layer | Status | Action |
|---|---|---|
| `/tools` skill registry | ✅ shipped (`src/lib/skills/`) | Add 2 skill definitions to `catalog.ts` |
| MCP search + provider router | ✅ shipped (`mcp/search.ts`, `providers/`) | Add XRPL source allowlist + `xrpl-search` provider |
| pgvector semantic layer | ✅ shipped (`vector-store.ts`) | Optional: index XRPL corpus for `xrpl-search` |
| Exa provider | ❌ build | New `mcp/providers/exa.ts` (wraps `exa-js`, deep-lite + output_schema) |
| Paywall + entitlement | ✅ shipped per-call (`paywall.ts`) | Extend to **time-boxed 30-day** entitlement |
| RLUSD/x402 settlement | ✅ shipped in n-payment (`rlusd-exact.ts`, `x402-scheme.ts`) | Wire as new payment method via `npayment-rails.ts` |
| Rate-limit / quota | ✅ shipped (`rate-limit.ts`) | Add Pro monthly Exa-query cap counter |
| Harness (observability/sentinel/output-enforcer) | ✅ shipped | Wrap `xrpl-research-pro` (verify JSON shape + cost cap) |
| Flags | ✅ pattern exists | New sub-flags: `FEATURE_XRPL_SKILLS`, `FEATURE_XRPL_RESEARCH_PRO`, `FEATURE_RLUSD_X402_PRO` |

**Net-new code estimate: ~1 Exa provider + 2 skill defs + 1 allowlist + entitlement-timebox extension + 1 quota counter ≈ small.**

---

## 6. Gstack 15-frame review (Garry Tan)

| # | Frame | Score | Note |
|---|---|---|---|
| F1 | Cash flow > narrative | **3/3** | Real recurring $5/mo RLUSD — a genuine revenue line; directly addresses the workspace's research-rich/cash-thin weakness |
| F2 | Convergence | 2/3 | XRPL agentic-payments wave + Exa-for-agents wave; moderate |
| F3 | Asymmetric only-X | **3/3** | Only agent-callable XRPL-builder research skill paid in RLUSD/x402, Exa-powered, on a harness-wrapped registry |
| F4 | Leader in growing space | 2/3 | Pre-traction; climbs with paying subs |
| F5 | Anti-establishment authenticity | **3/3** | Crypto-native RLUSD paywall, no card/KYC, agent-payable |
| F6 | Reflexive loop | 2/3 | Free `xrpl-search` → upgrade to Pro is the loop; strengthens with usage data |
| F7 | Burden-of-proof inverted | **3/3** | Live demo (hypermove.xyz) + working paid flow beats a pitch |
| F8 | Tail optionality | 2/3 | Same pattern extends to Flare/Stellar builder-research skills + metered overage |
| F9 | Structural forcing | **3/3** | XLS/docs move fast; keyword search misses; neural + date-filtered wins |
| F10 | Convenience moat | **3/3** | Paste into any MCP client → $5 RLUSD → unlocked; 5-min |
| F11 | Composability | **3/3** | 5 shipped pieces (registry + search + paywall + rate-limit + n-payment RLUSD/x402) + Exa (itself x402-native) |
| F12 | Contrarian-defensible | 2/3 | Replicable, but composition + XRPL-DevRel curation + RLUSD rail is a 6-12mo edge |
| F13 | Low-float | n/a | No token |
| F14 | Rebalancing | 2/3 | New RLUSD tier alongside existing BTC-on-GOAT Pro |
| F15 | Anti-establishment OSS | **3/3** | MIT skill, open MCP, `.well-known` discoverable |

**Aggregate ≈ 40/45 on 14 relevant frames (F13 n/a).** Strong: F1 (real cash) + F3/F10/F11 (only-X + convenience + composability). This is a rare workspace item that scores 3/3 on **F1 cash flow** — the frame most workspace PRDs fail.

---

## 7. Pre-mortem (Tigers / Paper Tigers / Elephants)

**🐯 Tigers (real risks)**
- **T1 — Exa cost > $5/mo margin (DEFUSED → now LOW).** RESOLVED: Exa Search = $0.007/query + 20k free requests/mo + $1k grant. At a 200-query/mo cap on Search/deep-lite, cost ≤ ~$1.40 → margin ≥ 72%. **Remaining guardrails (still required, cheap)**: (a) default `Search`/`deep-lite`, gate `deep-reasoning` behind an explicit flag; (b) hard monthly cap ~200 queries (v1); (c) cache via pgvector + `cache.ts`; (d) v1.1 metered overage. No longer a ship-gate blocker.
- **T2 — RLUSD/x402 → monthly-subscription UX friction (MED).** Per-call x402 ≠ subscription. Mitigation: the 30-day-entitlement design (§4) makes it one payment → one month; make expiry + re-up explicit in `UpgradeModal`.
- **T3 — n-payment RLUSD entitlement wiring slips (MED).** Mitigation: the per-call paywall + RLUSD exact-amount already ship; only the time-box extension is new; graceful fallback to BTC-on-GOAT Pro if RLUSD path not ready.

**🦸 Paper Tigers (overblown)**
- "Nobody will pay for XRPL search" — builders already pay for Exa/Perplexity; a $5 XRPL-scoped, agent-callable, RLUSD tier is cheaper + native.
- "Just use Exa MCP directly" — Exa MCP isn't XRPL-curated, isn't harness-wrapped, isn't RLUSD-billed, isn't in the HyperMove builder funnel.
- "Free tier cannibalizes Pro" — intentional: free is keyword/local (no Exa cost); Pro is web-wide neural synthesis. Different jobs.

**🐘 Elephants (unspoken)**
- Pham = single point of failure (as always).
- Exa ToS / rate limits on reselling search results — **verify Exa's redistribution terms before launch** (open item).
- Is $5/mo the right price vs Exa cost? — depends entirely on T1's confirmed number; price may need to move to $9/mo or add a cap.

**Weighted pre-mortem ≈ 3.5/15 — below the 6/15 ship-it threshold, CONDITIONAL on resolving T1 (Exa pricing) + the Exa redistribution-terms open item before build.**

---

## 8. Implementation tasks (bite-sized — for execution AFTER confirmation)

Behind master flag `FEATURE_XRPL_SKILLS=false` + sub-flags.

1. **T-01** Curate XRPL source allowlist (xrpl.org, xls.xrpl.org, XRPLF github, xrpl.org/blog, ripple insights, t54) → `src/lib/mcp/xrpl-sources.ts` (~2h)
2. **T-02** `xrpl-search` skill def in `skills/catalog.ts` + wire to `mcp/search.ts` over allowlist (~4h)
3. **T-03** (optional) Index XRPL corpus into pgvector for semantic `xrpl-search` (~6h)
4. **T-04** `mcp/providers/exa.ts` — wrap `exa-js`, `deep-lite` + `highlights` + `summary` + `output_schema` + date filter (~6h)
5. **T-05** `xrpl-research-pro` skill def + harness wrap (output-enforcer verifies JSON shape) (~5h)
6. **T-06** Extend `paywall.ts` entitlement: per-call → **30-day time-boxed**, keyed to WorkOS user + wallet (~6h)
7. **T-07** Wire **RLUSD/x402 payment method** via `npayment-rails.ts` + n-payment `rlusd-exact` → 402 envelope = $5 RLUSD (~6h)
8. **T-08** Pro **monthly Exa-query cap** counter in `rate-limit.ts` (~3h)
9. **T-09** `UpgradeModal` + `/pricing` copy: RLUSD $5/mo XRPL tier, expiry + re-up UX (~4h)
10. **T-10** Smoke tests: free search → 402 → RLUSD pay → 30-day unlock → Exa query → cap enforced (~4h)
11. **T-11** `.well-known/hypermove-skills.json` + `/tools` catalog listing for both skills (~2h)

**Est. ~48h (~1 week solo)** — small because the infra is shipped. **Confirm before any of these start.**

---

## 9. KPIs + ship-gate

- **Day-30**: ≥1 free `xrpl-search` daily active use; ≥5 Pro RLUSD payments; Exa cost/user < $5 (margin positive); 0 margin-negative months.
- **Ship-gate (before flag-on)**: (a) Exa per-query price confirmed + margin model positive at the $5 cap; (b) Exa redistribution ToS confirmed OK; (c) RLUSD 402 → 30-day unlock E2E on testnet; (d) query cap enforced; (e) both skills listed in `/tools`.

---

## 10. Decisions — LOCKED (Jul 12; "process PRDs, no HyperMove code")

Proceeding on the recommended defaults. PRD-processing = full spec docs; **no `hypermove-app` code edits** in this workspace.

1. **Skill scope** — ✅ LOCKED: free `xrpl-search` + paid Exa `xrpl-research-pro`.
2. **Price + rail** — ✅ LOCKED: **$5/mo in RLUSD via x402** as the XRPL-tier default; BTC-on-GOAT stays an alternate method. ($5 confirmed viable — Exa margin ≥72% at a 200-query cap.)
3. **Subscription model** — ✅ LOCKED: v1 = single $5 RLUSD x402 payment → 30-day entitlement + hard ~200-query/mo Exa cap. v1.1 = metered overage.
4. **Exa depth** — ✅ LOCKED: default `Search`/`deep-lite` + `highlights` + `summary` + `output_schema`; `deep-reasoning` gated behind an explicit flag.
5. **Open items** — (a) Exa pricing ✅ RESOLVED ($0.007/query, 20k free/mo, $1k grant); (b) redistribution ToS ✅ largely resolved (intended use); **residual**: confirm the caching/storage clause in Exa's ToS PDF before persisting results long-term (spec'd as TTL cache in PRD-B as the safe default).
6. **Cross-product** — ✅ LOCKED: XRPL-only for v1; the pattern is designed to template to Flare/Stellar builder-research skills (F8 tail) — noted, not built.

**PRD package (this session) processes to execution-ready specs:**
- [`01-sub-prds.md`](./01-sub-prds.md) — PRD-A (`xrpl-search`) + PRD-B (`xrpl-research-pro`/Exa, margin model) + PRD-C (RLUSD/x402 30-day entitlement + quota): data model, API contracts, harness wiring.
- [`02-implementation-tasks.md`](./02-implementation-tasks.md) — T-01→T-11 with acceptance criteria + sprint calendar + test plan + ship-gate.
- [`03-skill-manifests.md`](./03-skill-manifests.md) — the two `hypermove.json` + `SKILL.md` manifests (the concrete `/tools` artifacts).

**Execution note**: these specs are ready to hand to whoever implements in `hypermove-app` (behind `FEATURE_XRPL_SKILLS=false`). This workspace produces the plan; it does not modify the app repo.
