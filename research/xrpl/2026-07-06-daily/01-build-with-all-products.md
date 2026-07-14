# 01 — Build with all products, Mon Jul 6, 2026

**How today's 7 KILLER XRPL signals compose with Pham's 13 active products.**

**Locked one-line frame:** *Two markets, two moats. XRPL owns the institutional-settlement lane (Ripple Prime + DTCC + Kinexys + XLS-96 direct-payment corridors); corporate L2s (Robinhood Chain + Tempo + Base) own the retail-brokerage + agentic-payment lanes. HyperMove is the chain-agnostic connector that catches both intents through one MCP + one x402 rail. n-payment is the SDK underneath. Everything else composes on top.*

---

## Product inventory (Jul 6 snapshot)

| Product | Status | Owner surface | Load-bearing for today? |
|---|---|---|---|
| **n-payment v0.29.1** | LIVE on npm; 27 chains × 14 protocols | `/Users/phamdat/payment/n-payment` | ✅ CORE — every K move uses it |
| **HyperMove** (`hypermove.dev`) | Sprint 1 kicks off TODAY | `/Users/phamdat/hypermove/hypermove-app` | ✅ K2 hero refresh Day-1 |
| **create-hypermove-mcp** | Jul 6 session locked; sprint Jul 13-Aug 3 | `/Users/phamdat/hypermove/create-hypermove-mcp` (NEW) | 🟡 K5 defensive positioning |
| **OpenX** (Arbitrum + Fhenix + Phala) | LIVE mainnet; PRD-U 4-week sprint Aug 4-29 | `/Users/phamdat/openx/fhe-ai-context` | 🟡 K3 institutional agent |
| **OpenX-S** (Stellar-native) | PRD-M v1.0 shipped Jun 29 | `/Users/phamdat/openx/stellar-openx` | ✅ K3 Confidential MPT × Stellar |
| **Kinetic** (Somnia + prophecy cards) | v3 cross-chain sprint planned | `/Users/phamdat/initia/signal` | ⚫ Q4 XRPL card candidate |
| **OpenLoop** (Sui-native loops) | Jul 1-30 sprint active | `/Users/phamdat/openx/fhe-ai-context` (parallel package) | ⚫ Not touched today |
| **arb-loop** (EVM sister) | Aug 1-30 sprint | Same monorepo | ⚫ Not touched today |
| **xrpl-builder** | v0.26 shipped Jun 30; 27 MCP tools | `/Users/phamdat/xrpl/_skill-latest` | ✅ K1 XRPL-Lending 2 new tools |
| **payment-skill** | npm; Anthropic Skill installer | `/Users/phamdat/payment/payment-skill` | ✅ K5 skill catalog update |
| **brain-skill** | MIT; used today for research ingest | `/Users/phamdat/openx/brain-skill` | ✅ K4 Substack #17 research |
| **sui-memory** | LIVE testnet; 7 paid MCP tools | `/Users/phamdat/openx/sui-memory` | ⚫ Not touched today |
| **bd-team workspace** | This repo | `/Users/phamdat/biz-team/bd-team` | ✅ K4 Substack + Vietnamese tutorial |

---

## The 5 KILLER compositions

### K1 — n-payment v0.28 `@n-payment/xrpl-lending` defensive adapter

**Trigger:** Robinhood Chain launched a $22B+ Maple loan stack on Day-5 (signal #1). XLS-65 + XLS-66 need to catch up post-activation to remain competitive at institutional-credit lane.

**What it ships:**
- New `src/xrpl/lending.ts` module (~350 LOC)
- Wraps XLS-65 vault deposit + share issuance via `vault.ts` primitive (already returns MPTokenIssuanceID)
- Wraps XLS-66 loan origination via new Solidity-equivalent XRPL transaction types
- Exposes `fetchWithPayment(url, {chain: 'xrpl', vault: 'RLUSD', mode: 'lending'})` — one-call agentic borrow/repay
- 2 new xrpl-builder MCP tools: `xrpl_lending_deposit` + `xrpl_lending_borrow`
- Composable with existing `treasury.ts` + `swap.ts` (auto-source RLUSD via AMM if account is short)

**Sprint window:** Sep 8-14 2026 (after MPT v0.26 Sep 1-7 ships).
**Effort:** ~14h engineering + ~4h tests + ~2h docs = 20h.
**Rollout condition:** contingent on XLS-65 + XLS-66 crossing 80% validator threshold. If still stuck at 20% Day+45 (Sep 8), ship as testnet-only Devnet adapter for early access. If XLS-65 passes (28+ validators), full mainnet ship.
**Q3-Q4 weighted EV:** $10K × 40% = $4K cash floor + $30K enterprise pilot annualized × 15% = $4.5K.
**Rollback:** `FEATURE_XRPL_LENDING=false` env var; ships behind flag until 80% validator threshold + 14-day sustained holds.

**Cross-product synergy:** OpenX PRD-U Agent Registry needs `chains[]` field for multichain routing; XRPL-Lending adapter registered as new capability for institutional-credit agents.

### K2 — HyperMove Sprint 1 hero refresh Day-1 (LANDS TODAY)

**Trigger:** Sprint 1 of the 4-sprint hypermove.dev implementation plan (Jun 24 PRD package) kicks off today Mon Jul 6. Signal #1 (Robinhood Chain) + signal #4 (Anthropic Tempo) refine the positioning we should ship.

**What it ships (today, 1h):**
- Update `hm/src/app/page.tsx` hero section 3rd bullet:
  - **Before:** "Pay any x402 endpoint on 27 chains via n-payment"
  - **After:** *"Pay any x402 endpoint across 27 public chains + corporate L2s (Robinhood Chain + Tempo + Base) + XRPL via one `fetchWithPayment(url)` call"*
- Update `hm/public/.well-known/webmcp.json` — bump version 0.3 → 0.4, add `chains[]` field
- Update `hm/src/app/page.tsx` cinematic 9-frame state machine — frame 3 label refresh: "Multichain payment routing"
- Add badge row: 🔵 Base 🟡 Robinhood Chain 🟢 XRPL 🟣 Tempo 🟠 Solana 🟤 XRPL 🔴 Flare + …
- Copy update in docs/quickstart page + `hm/src/lib/nav-config.ts`

**Sprint window:** TODAY Mon Jul 6 evening (1h refresh; slots into Sprint 1 kickoff task list per Jun 24 PRD package).
**Effort:** ~1h.
**Q3-Q4 weighted EV:** narrative multiplier ~5-10% close-rate uplift on all downstream conversations = ~$3K weighted floor.
**Rollback:** git revert — one commit.

**Cross-product synergy:** the refreshed hero copy becomes the anchor for Substack #17 (K4) publish Wed Jul 8 morning.

### K3 — Ripple Prime + XLS-96 Confidential MPT × OpenX-S institutional agent listing

**Trigger:** Signal #5 (Ripple Prime $3T + first crypto-native prime broker) + signal #3 (XLS-96 direct-payments-only constraint) + Sun Jul 5 3-chain sweep confirming Stellar Confidential Tokens as parallel primitive.

**What it ships:**
- New OpenX-S agent listing: **"Ripple Prime Cross-Margining Analysis Agent"**
  - Agent uses Bedrock Claude 4.8 to analyze cross-margining opportunities for institutional buyers holding XRP + RLUSD + tokenized US Treasuries + traditional assets in Ripple Prime
  - Buyer pays via Stellar Confidential MGUSD (post-Week-10 Sep 15-21 ship of PRD-M OS-4)
  - Agent queries public XRPL DEX AMM v2 for RLUSD/XRP price + queries Ripple Prime API (documented) for cross-margining rules + returns analysis
  - Uses XLS-96 Confidential MPT direct-payment (constrained to direct-payment lane per today's Rule #18 refinement) for private balance queries WHERE bank corridor allows
  - Fallback to public MPT for non-bank corridors
- Priced $50/analysis-run (institutional-grade; higher price point than typical OpenX agents)
- Cross-lists on both OpenX (Arbitrum-Sepolia MVP) + OpenX-S (Stellar-native)

**Sprint window:** Nov 1-15 2026 (after Stellar Confidential Tokens OpenX-S PRD-M OS-4 Week-10 in-scope Sep 15-21 + 6-week buffer for PRD-U OpenX v2 sprint completion Aug 29).
**Effort:** ~12h engineering (Stellar Soroban side already ships in Jun 29 PRD-M W3) + ~4h agent prompt tuning + ~2h cross-listing.
**Q3-Q4 weighted EV:** $15K × 30% = $4.5K cash floor + institutional-pilot lead multiplier.
**Rollback:** listing deactivation flag on OpenX-S seller portal.

**Cross-product synergy:** anchors 4-privacy-paradigm stack narrative (FHE Fhenix + TEE Phala + ZK Stellar + Confidential MPT XRPL) for cross-product Substack Q4 series.

### K4 — Substack #17 THIRD refresh — "Two markets, two moats"

**Trigger:** Signals 1+4+5 together define the strategic narrative locked today. Sun Jul 5 execution package flagged Substack #17 as Wed Jul 8 publish window; today's XRPL signals close the outline.

**What it ships:**

6-pillar Substack #17 outline titled **"XRPL and Corporate Chains: Two Markets, Two Moats"**:

1. **Pillar 1: The corporate-chain land grab is real.** Robinhood Chain Day+5 metrics (1.7M tx + 50K DAU + $22B Maple loans) + Tempo 10K DAU +100% MoM + Anthropic joining as design partner. Signal quote: *"owning the road beats paying tolls on it."*
2. **Pillar 2: XLS-66 XRPL Lending stalled at 20% Day+11.** Institutional-credit competition on-chain requires validator distribution; Ripple Vet publicly explains delay. This is a governance-cadence problem, not a technology problem.
3. **Pillar 3: XRPL's institutional-settlement moat holds.** Ripple Prime $3T annually + 3× since Hidden Road + Kinexys × Mastercard × Ondo × Ripple 4.2s Treasury settlement + DTCC Jul 13 T-7 institutional showcase. Different lane from retail-brokerage or agentic-payment.
4. **Pillar 4: XLS-96 Confidential MPT is real but scoped.** Direct-payment corridors only (bank-to-bank). NOT DEX / escrows / checks. Institutional privacy for correspondent-banking use case. Stellar Confidential Tokens is the DEX-adjacent parallel.
5. **Pillar 5: Anthropic joins Tempo — the widening agentic-payment displacement risk.** OpenAI + Anthropic dual validator = 80-90% agentic-payment TAM at risk if both default. HyperMove's Mon Jul 13 - Aug 3 MCP integration sprint is the chain-agnostic defensive move.
6. **Pillar 6: RLUSD 52% XRPL supply + $2.5B settlement + $900M pair.** The "Swap Kid" thesis intact. Coordinated Ripple mint-XRPL/burn-Ethereum policy sustained. XRPL is the primary RLUSD chain now.

**Length:** 2500 words.
**Publish window:** Wed Jul 8, 05:00 UTC.
**Cross-post:** Twitter thread 10 tweets; Vietnamese tutorial Week-6 mirror at phamnim.substack.com/p/xrpl-va-corporate-chains-hai-thi-truong.
**Effort:** ~4h drafting + ~2h Vietnamese translation via ChatGPT + Pham review + ~1h Twitter thread.
**Q3-Q4 weighted EV:** $5K × 50% sponsored ad = $2.5K + Vietnamese cohort conversion multiplier.
**Rollback:** N/A — content asset.

**Cross-product synergy:** anchors the Ripple Insights outreach (DM planned per Mon Jul 6 execution package Lane 3) — offer as third-party developer reference for institutional narrative coverage.

### K5 — Anthropic × Tempo × Claude MCP marketplace HyperMove defensive positioning

**Trigger:** Signal #4 (Anthropic on Tempo validator list) directly threatens the strategic assumption behind the Sat Jul 6 HyperMove Custom MCP integration session — namely, that Claude's dynamic MCP registry discovery + Connectors Directory would be a **neutral distribution channel**, not a Tempo-defaults channel.

**What it ships:**
- Substack #19 (Wed Aug 27) draft — add NEW chapter titled **"MCP Apps on multi-chain vs Anthropic's Tempo native"** (~600 words)
- Frame HyperMove positioning:
  - Claude Connectors will discover HyperMove via dynamic MCP registry search when user says "pay this endpoint" — but if Anthropic hardcodes Tempo as the default settlement rail for widget-payment intents, HyperMove needs to be **explicit** about chain-agnostic routing in its MCP tools description + MCP Apps widget default configuration
  - HyperMove MCP tool `hypermove.pay_endpoint` should show BOTH Tempo + Base + XRPL + 27-chain options in the widget preview before user commits
  - Multi-chain default = HyperMove's differentiator vs a Tempo-native Coinbase Payments MCP or a future Anthropic-defaulted flow
- DM to Anthropic MCP DevRel team (Alex Albert / Jason Clinton / David Soria Parra) asking:
  - Is dynamic MCP registry discovery affected by Anthropic's Tempo design-partner relationship?
  - Would HyperMove qualify for Verified Connector status even routing through non-Tempo chains?
  - Any Anthropic policy on payment-neutral routing in Claude Connectors?
- Add to HyperMove `create-hypermove-mcp` NPX template default config: `chains: ['base-sepolia', 'xrpl-mainnet', 'tempo-mainnet']` — 3-chain minimum for scaffolded MCPs so they show as multichain-neutral

**Sprint window:**
- DM: this week (Wed Jul 8-Fri Jul 10).
- Substack #19 chapter addition: Aug 22-26 as part of existing Substack #19 draft.
- Template default config: T-30 of `create-hypermove-mcp` v0.1 ship = week Jul 27-Aug 3 (A2 anchor sprint window).

**Effort:** ~2h Substack chapter addition + ~30 min DM drafting + ~1h template default config update.
**Q3-Q4 weighted EV:** $8K Anthropic partnership co-marketing × 40% = $3.2K cash floor + policy-clarity risk mitigation.
**Rollback:** revert Substack chapter; revert template defaults.

**Cross-product synergy:** feeds Sun Jul 5 execution-package Lane 6 (Cloudflare Agents SDK partnership pivot) — if Anthropic MCP is Tempo-biased, Cloudflare Agents SDK becomes a stronger alternative distribution channel for chain-agnostic widget MCPs.

---

## Sprint calendars summary

| Composition | Sprint start | Sprint end | Effort | Weighted EV |
|---|---|---|---|---|
| **K1** XRPL-Lending adapter | Sep 8 | Sep 14 | 20h | $4-8.5K |
| **K2** HyperMove hero refresh | Jul 6 (today) | Jul 6 | 1h | $3K |
| **K3** Ripple Prime + XLS-96 × OpenX-S | Nov 1 | Nov 15 | 18h | $4.5K |
| **K4** Substack #17 refresh | Jul 6-8 | Jul 8 (publish) | 7h | $2.5K |
| **K5** Anthropic × Tempo defensive | Jul 8-Aug 26 | Aug 27 (Substack #19 publish) | ~4h | $3.2K |
| **Total** | | | **~50h across 20 weeks** | **~$17K weighted cash + $30-45K in-kind** |

---

## Combined workspace unified Q3-Q4 pipeline update

| Baseline / delta | Amount |
|---|---|
| Sun Jul 5 3-chain sweep close | $1.20M floor / $2.73M with-pilots |
| + Sun Jul 6 HyperMove MCP integration sprint | +$28K floor / +$85K with-pilots |
| + Today's Mon Jul 6 XRPL K1-K5 stack | +$17K cash + $30-45K in-kind |
| **Post-today combined** | **~$1.24M floor / ~$2.83M with-pilots Q3-Q4 2026** |

Delta today: +$17-22K cash / +$60K with-pilots.

---

## Actions today (Mon Jul 6 SEXTUPLE-trigger day, ~4h total)

**Morning (0800-1200 UTC — DONE at time of writing):**
1. ✅ AutoResearch sweep complete (14 parallel queries fired).
2. ✅ Signal classification against v4.3 (7 KILLER + 12 sustained).
3. ✅ Cross-product K1-K5 mapping.

**Afternoon (1200-1600 UTC — TODO):**
4. Ship v4.4 patch → [`PROMPT-UPGRADE-2026-07-06.md`](./PROMPT-UPGRADE-2026-07-06.md) (30 min — WIP)
5. K2 HyperMove hero refresh Day-1 (1h) — 3 file edits + commit + Vercel deploy.
6. K4 Substack #17 outline draft (2h) — Wed Jul 8 publish window.
7. Update `research/xrpl/README.md` + `bd-team/README.md` recent-sessions rows (30 min).

**Evening (1600-2000 UTC — TODO):**
8. K5 DM drafts (30 min) — Anthropic MCP DevRel + Ripple Insights.
9. Mon Jul 6 execution package Lanes 3+6 outreach batch send (30 min).
10. Cross-post today's daily briefing summary to Twitter (30 min).

**Total Pham time today:** ~4h within the ~4.5h/day cap on the Mon Jul 6 - Sun Jul 20 execution window (per Sun Jul 5 execution package).

**Sun Jul 12 mandatory rest** per bd-team v2 cadence.

---

## Next briefing window

**Wed Jul 8** — in-cadence primary + first v4.4 in-cadence Wed run + T-5 to DTCC Jul 13 institutional showcase + Substack #17 publish window (morning UTC). Signals to watch: Substack #17 first-hour view spike + Anthropic MCP DevRel DM reply + Ripple Insights response + STP.13 Flare voting Day+2 progress + XLS-65/66 validator vote Day+13 status.
