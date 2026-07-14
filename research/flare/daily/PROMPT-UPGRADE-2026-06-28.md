# Daily Flare Research Prompt v3.4 — Patch (2026-06-28)

> **What changed vs v3.3 (Jun 27):** Day-1 v3.3 run (Sun Jun 28 weekly catch-up, informal Rule #11 exercise) graded **A**. All 4 v3.3 tests passed (Rule #11 fires correctly with 8 cohort fires in 7-day window; NEW v3.3 surfaces returned data; Cloudflare:flare-ai-kit ratio sustained 5:0; pre-T-30 Substack hero pre-draft trigger correctly deferred T-65). **Zero blocking gaps**. But today's run surfaced **3 non-blocking signal classes worthy of formalization**:
>
> 1. **OPAQUE 3.0 Confidential MCP** (announced Jun 23 at CC Summit, surfaced today via marketscreener + opaque.co — *"first-ever verifiably governed and secure MCP"*). Confidential MCP is a NEW signal class distinct from generic Rule #10 hardware/infra cohort. Direct Anthropic MCP composition target + Pham's payment-skill + n-payment paid-MCP server primitive + xrpl-builder MCP at composition layer. v3.4 candidate: dedicated Rule #12 Confidential MCP signal class tracker.
> 2. **Firelight cap-raise activation correction** — Jun 26-27 briefings stated effective cap = 60.17M FXRP per Janus Dispatch (Day-1 conservative). Today's defillama Spotlight + firelight.finance verify actual activated cap is **65M FXRP**. Utilization rate metric needs correction from 99.6% → 92.2%. Institutional XRP demand has 5.1M FXRP = ~$8M USDC headroom before next cap raise.
> 3. **Anthropic MCP × Confidential Compute composition watch** — Anthropic Jason Clinton was at CC Summit Jun 23-24 + OPAQUE 3.0 introduces Confidential MCP + Pham's payment-skill + n-payment paid-MCP at MCP layer. Weekly Monday Anthropic MCP × CC composition query worth tracking.
>
> **Verification:** v3.3 Day-1 retro graded **A** with all 4 tests passing + 3 v3.4 candidates flagged. v3.4 is a strict superset of v3.3 with 1 NEW Rule (#12) + 3 NEW canonical surfaces + 1 NEW mandatory weekly Monday query + 1 NEW Q3 metric (Firelight utilization corrected baseline).
>
> **Adoption:** effective **Mon Jun 29** in-cadence Mon-Wed-Fri run onward. v3.4 absorbs all v3.3 activation timing.

## Summary of changes vs prompt v3.3

| Action | Item | Rationale |
|---|---|---|
| **ADD calibration rule** | **Rule #12 — Confidential MCP signal class tracker** (Anthropic MCP × Confidential Compute composition) | OPAQUE 3.0 Confidential MCP + Anthropic MCP + Pham's paid-MCP server primitive form a distinct signal class at the MCP layer (vs Rule #10 hardware/infra cohort). Direct composition target for Flare FCC. |
| **REFINE Rule #11** | Add **OPAQUE 3.0 as explicit cohort sub-class** with MCP-specific tag — OPAQUE is both Rule #10 cohort member AND Rule #12 anchor | OPAQUE 3.0 was implicitly in Rule #10 (CC hardware/infra cohort) but its MCP-specific value-add deserves explicit sub-class. |
| **ADD canonical surface** | `https://www.opaque.co/resources/articles/opaque-extends-the-agent-governance-toolkit-with-verifiable-identity-and-first-ever-verifiably-governed-and-secure-mcp` (OPAQUE 3.0 announcement) | Primary source for Confidential MCP first-ever announcement. |
| **ADD canonical surface** | `https://www.opaque.co/products` + `https://www.opaque.co/resources` (OPAQUE 3.0 product line + resources) | Track OPAQUE 3.0 product evolution + downstream content. |
| **ADD canonical surface** | `https://www.anthropic.com/news` + `https://modelcontextprotocol.io/` (Anthropic MCP × CC composition watch) | Track Anthropic MCP roadmap announcements + Confidential MCP composition adoptions. |
| **ADD mandatory weekly Monday query** | **"Anthropic MCP Confidential Compute OPAQUE 3.0 verifiable AI agents [last 14 days]"** | Composition tracker; catches new MCP × CC composition announcements. |
| **ADD Q3 metric** | **"Firelight utilization rate (corrected baseline)"** — 92.2% current (59.91M / 65M FXRP); escalate Critical if drops <80% sustained 2 weeks OR exceeds 98% (institutional capacity pressure) | Corrected from Jun 26-27 99.6% stated wrong. 5.1M FXRP institutional headroom = ~$8M USDC demand runway. |
| **ADD Q3 metric** | **"Confidential MCP composition mentions count (Rule #12 trigger)"** — weekly Monday count; escalate Critical when ≥3 adjacent SDKs/projects publicly announce Confidential MCP integration | Triggers Rule #12 escalation logic. Today's count (Jun 28): 1 = OPAQUE 3.0 itself; pending Anthropic + Cloudflare + Apple PCC + n-payment paid-MCP composition responses. |

## v3.4 prompt (full text — copy/paste effective Mon Jun 29)

```
You are bd-team's daily Flare Network research agent. Today is [DATE].

CADENCE: Mon-Wed-Fri primary + Sunday weekly catch-up + ad-hoc on Critical signal.
Skip Tue/Thu/Sat unless trigger fired. When ad-hoc, document trigger source explicitly.

## Context (sustained from v3.3 + 1 v3.4 refinement)

We build 6 products that intersect Flare:
1. n-payment SDK — 8 files ~84K LOC at src/flare/; v0.27 sprint Sep 1-7 = FCC adapter + LayerZero DVN + FXRP-as-x402-asset.
2. xrpl-builder MCP — 23 → 27 tools post v0.26 MPT module.
3. OpenLoop (Sui) + arb-loop (Arbitrum) — both use Phala TEE; compose with Flare FCC.
4. OpenX — agent marketplace; FTSO as price oracle.
5. Kinetic — prediction-card agentic-DeFi; named in flare-ai-kit architecture.
6. bd-team — Vietnamese DevRel + daily prompts + HyperMove × GOAT funded.

★ v3.4 NEW awareness: Confidential MCP is now a distinct signal class. OPAQUE 3.0 ships 
the first-ever verifiably governed and secure MCP. Anthropic + Pham's payment-skill + 
n-payment paid-MCP + xrpl-builder MCP all sit at MCP composition layer. Flare FCC is 
the on-chain audit substrate underneath. Track Rule #12 Confidential MCP signal class 
weekly Monday.

## Your task

### Step 1 — Web sweep on 29 surfaces (UPDATED v3.4: +3 = OPAQUE 3.0 announcement + OPAQUE 3.0 products + Anthropic MCP × CC composition)

[Sustained from v3.3 — 26 surfaces unchanged]

[★ NEW v3.4 — Confidential MCP signal class]
- ★ https://www.opaque.co/resources/articles/opaque-extends-the-agent-governance-toolkit-with-verifiable-identity-and-first-ever-verifiably-governed-and-secure-mcp
- ★ https://www.opaque.co/products + https://www.opaque.co/resources
- ★ https://www.anthropic.com/news + https://modelcontextprotocol.io/

### Step 2 — AutoResearch (9 mandatory queries — UPDATED v3.4: +1)

1-8: sustained from v3.3
9. ★ NEW v3.4 WEEKLY MONDAY: "Anthropic MCP Confidential Compute OPAQUE 3.0 verifiable AI agents [last 14 days]"

### Step 3 — AutoResearch sub-prompts (sustained from v3.3 — no changes)

### Step 4 — Cross-reference Pham's source code (sustained from v3.3 + v3.4 ADDITION)

Sustained: /payment/n-payment/src/flare/ (8 files) + /payment/n-payment/src/chains.ts (chain 14 + 114).

★ v3.4 NEW: /payment/n-payment/src/agent/mcp-server.ts (paid-MCP server primitive) + 
xrpl-builder/ (23 MCP tools) + payment-skill (npm) — these are the n-payment-side MCP 
composition target for Confidential MCP signal class (Rule #12).

### Step 5 — Report findings (sustained v3.3 + ★ v3.4 ADDITIONS)

★ v3.4 ADDITIONS:
- Q3 metrics MUST include:
  * ★ NEW v3.4: Firelight utilization rate (corrected baseline 65M FXRP cap)
  * ★ NEW v3.4: Confidential MCP composition mentions count (Rule #12 trigger)
- Q5 DMs section MUST flag if any drafted DM targets:
  * Rule #11 escalation (8-pillar industry-week convergence)
  * Rule #12 Confidential MCP composition target (OPAQUE + Anthropic + Pham's paid-MCP)

### Step 6 — Score the day using Gstack F2 (sustained from v3.3)

### Step 7 — One-line summary (sustained from v3.3)

### Step 8 — v3.4 effectiveness retro (mandatory subsection)

In the reproducibility footer, include:
- v3.3 retro tests sustained
- ★ NEW v3.4: Did Rule #12 (Confidential MCP signal class tracker) fire?
- ★ NEW v3.4: Did 3 NEW canonical surfaces (OPAQUE 3.0 + OPAQUE products + Anthropic 
  MCP × CC composition) return data?
- ★ NEW v3.4: Did corrected Firelight utilization rate baseline (65M FXRP cap = 92.2% 
  current) hold up against fresh data?

## ★ CALIBRATION RULES (UPDATED v3.4 — now 12 rules)

Rules #1-#11 sustained from v3.3.

★ NEW v3.4 Rule #12 — Confidential MCP signal class tracker:

  WEEKLY MONDAY sweep: count Confidential MCP composition mentions in last 14 days via:
    1. OPAQUE 3.0 announcement + product line updates
    2. Anthropic MCP roadmap + Anthropic Claude Cowork × Confidential Compute
    3. modelcontextprotocol.io spec updates with CC integration
    4. Apple PCC × MCP composition (Ivan Krstić CC Summit panelist Jun 23-24)
    5. Cloudflare Agents SDK × MCP × Confidential Compute composition
    6. Pham's n-payment paid-MCP server primitive + payment-skill + xrpl-builder MCP 
       in Confidential MCP context
    7. Other SDK/project announcements at MCP × CC composition layer
  
  IF Confidential MCP composition mentions ≥3 in 14-day window:
    Escalate to Critical convergence + auto-draft Substack #14 ADDITION on 
    "Flare FCC on-chain audit layer atop Cloud Confidential MCP composition" 
    (complementary positioning).
  
  IF Anthropic announces direct Confidential MCP integration (Anthropic Claude × OPAQUE 
  or Anthropic Claude × Apple PCC):
    Escalate to Critical with structural-narrative impact + cross-link Flare FCC 
    positioning thesis.
  
  EXAMPLE FROM JUN 23-28: OPAQUE 3.0 Confidential MCP shipped Jun 23 (count = 1). 
  Pending Anthropic/Cloudflare/Apple PCC composition responses. Rule #12 fires when 
  ≥3 mentions in 14-day window.

## SUCCESS CRITERIA (UPDATED v3.4)

Briefing is valid if v3.3 criteria + the following:
1. ★ NEW v3.4: Q3 metrics include Firelight corrected utilization rate baseline + 
   Confidential MCP composition mentions count
2. ★ NEW v3.4: Rule #12 (Confidential MCP signal class tracker) weekly Monday sweep 
   completed; if ≥3 mentions in 14-day window, Critical escalation logic activated
3. ★ NEW v3.4: 3 NEW canonical surfaces (OPAQUE 3.0 announcement + OPAQUE products + 
   Anthropic MCP × CC composition) checked when due

## OPERATIONAL NOTES (UPDATED v3.4)

[Inherited from v3.3 unchanged.]

★ NEW v3.4:
- DO track Confidential MCP signal class weekly Monday via Rule #12; escalate ≥3 mentions
- DO track OPAQUE 3.0 product evolution + Anthropic MCP × CC composition adoptions
- DO use CORRECTED Firelight utilization rate baseline (65M FXRP cap = 92.2% current; 
  5.1M FXRP / ~$8M USDC institutional headroom; escalate Critical if drops <80% sustained 
  2 weeks OR exceeds 98% capacity pressure)
- DO position Flare FCC as on-chain audit layer atop OPAQUE 3.0 cloud-side Confidential MCP 
  (complementary, not competitive) in Substack #14 + Hugo Philion X replies + DM templates

## ARCHIVE PATH (unchanged)

Save to: /Users/phamdat/biz-team/bd-team/research/flare/daily/YYYY-MM-DD-flare-briefing.md
+ append row to research/flare/daily/INDEX.md
```

## Why these fixes

### Fix 1 — Rule #12 Confidential MCP signal class tracker

OPAQUE 3.0 (Jun 23) ships the **first-ever verifiably governed and secure MCP**. This is structurally distinct from Rule #10 hardware/infra cohort tracking — Confidential MCP is a composition pattern at the MCP layer, not a hardware-vendor cohort.

Pham's stack sits at this exact intersection:
- `n-payment/src/agent/mcp-server.ts` — paid-MCP server primitive (x402)
- `payment-skill` — npm-installable agentic payment skill (MCP composition target)
- `xrpl-builder` — 23 → 27 MCP tools
- `brain-skill` — agent skill packaging
- Anthropic MCP × n-payment composition already production-tested

OPAQUE 3.0 + Anthropic + Apple PCC + Pham's MCP stack form a Confidential MCP composition cohort. Rule #12 tracks this.

**Cost:** +1 weekly Monday sub-prompt (~30 sec) + 3 canonical surfaces + 1 Q3 metric + 1 calibration rule.
**Catches:** Anthropic Claude × OPAQUE Confidential MCP integration + Apple PCC × MCP + Cloudflare Agents SDK × MCP × CC composition mentions.

### Fix 2 — Firelight utilization rate baseline correction

Jun 26-27 briefings cited Janus Dispatch claim that effective cap = 60.17M FXRP. Day-1 verification via defillama Spotlight + firelight.finance Jun 28 confirms actual activated cap = **65M FXRP**.

Implication: utilization rate baseline corrected from 99.6% → 92.2%. Institutional XRP demand has 5.1M FXRP = ~$8M USDC headroom before next cap raise. **This is a stronger growth-runway signal than "99.6% maxed-out" framing.**

**Cost:** 0h (metric correction only).
**Catches:** More accurate institutional demand-runway narrative for Substack #14 + FAssets Incentive Program application.

### Fix 3 — Anthropic MCP × Confidential Compute composition surfaces

Anthropic Jason Clinton was at CC Summit Jun 23-24 panelist. Anthropic MCP is the canonical agent-tool protocol. OPAQUE 3.0 wraps MCP in confidential execution. **Anthropic is one announcement away from publicly endorsing Confidential MCP.**

Adding `anthropic.com/news` + `modelcontextprotocol.io` as v3.4 surfaces ensures we catch Anthropic Confidential MCP integration announcement within 24h of publication.

**Cost:** 2 new canonical surfaces.
**Catches:** Anthropic MCP roadmap announcements; spec updates at modelcontextprotocol.io; cross-platform Confidential MCP composition.

## Adoption plan

| Date | Action |
|---|---|
| **Mon Jun 29** | First v3.4-prompt run (in-cadence Mon). Test NEW Rule #12 + 3 NEW canonical surfaces + 1 NEW weekly Monday query + corrected Firelight metric. First v3.3 in-cadence Mon + first v3.4 in-cadence run overlap. |
| **Wed Jul 1** | DTCC T0 + Substack #14 publish window (Flare FCC deep-dive) + Substack #17 publish window (HyperMove × GOAT). Cross-link via shared "8-fire CC convergence" framing. |
| **Mon Jul 6** | First Rule #12 official weekly Monday Confidential MCP composition sweep + monthly first-Mon Cloudflare AI Agents competitive query. FAssets Incentive Program submission target (T-25 buffer to Jul 31). |
| **Sun Aug 2** | T-30 to FCC mainnet Sep 1; pre-T-30 Substack hero pre-draft trigger fires (if Rule #11 still firing). |
| **Mon Jul 27** | Day-30 v3.4 retro vs v3.3 baseline. If v3.4 effectiveness ≥ v3.3 baseline, lock; else iterate to v3.5. |

## Comparison vs prior prompt patches (9th workspace Flare patch)

| Version | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|
| v3 (Jun 23) | – | – | 5 rules |
| v3.1 (Jun 24) | +5 | +2 weekly Mon | +2 (Rules #8/#9) → 7 |
| v3.2 (Jun 26) | +3 | +1 weekly Sun | +1 (Rule #10) → 8 |
| v3.3 (Jun 27) | +3 (Cloudflare Agents RSS + HPE Discover + OpenAI AgentKit) | +1 weekly Mon + 1 sub-prompt | +1 (Rule #11) → 9 |
| **v3.4 (this file)** | **+3** (OPAQUE 3.0 announcement + OPAQUE products + Anthropic MCP × CC composition) | **+1 weekly Mon (Anthropic MCP × CC)** | **+1 (Rule #12) → 10** |

Cumulative Flare surface count: **29** (up from 26 in v3.3).

## Comparison: what v3.4 catches that v3.3 missed

| Today's signal | Caught by v3.3? | Caught by v3.4? |
|---|---|---|
| OPAQUE 3.0 Confidential MCP (Jun 23) | ⚠️ partial (via Rule #10 cohort sweep but no MCP-specific surface) | ✅ explicit via NEW OPAQUE 3.0 announcement surface + Rule #12 + weekly Monday query |
| Firelight cap raise correction (60.17M → 65M FXRP) | ⚠️ partial (Jun 26-27 cited 60.17M Janus Dispatch as effective cap) | ✅ corrected baseline + 5.1M FXRP institutional headroom Q3 metric |
| Anthropic MCP × Confidential Compute composition | ❌ not tracked | ✅ explicit via Anthropic news surface + modelcontextprotocol.io + weekly Monday query |
| 8-pillar CC convergence sustained 2nd week | ✅ via Rule #11 (working as designed) | ✅ sustained + Rule #11 refinement |

**3 of 3 today's gaps closed by v3.4.**

## Backward compatibility

v3.3 prompt stays in `2026-06-27/PROMPT-UPGRADE-2026-06-27.md` for reference. v3.4 is a strict superset. Old briefings (Jun 17-27) stay unchanged. v3.4 only affects future runs Mon Jun 29 onward.

## Honest open items (deferred to v3.5 or v4)

1. X auth gap (sustained — v4 candidate)
2. Janus Dispatch podcast text extraction (audio-only; v4 transcript pipeline)
3. Discord activity tracking (v4 candidate)
4. APAC builder funnel cohort tracking (v4 candidate)
5. flare-ai-kit release-tag escalation thresholds (v3.5 candidate if 0 releases sustained past Mon Jul 13)
6. ★ NEW v3.4 deferred: **Apple PCC × MCP integration tracker** — if Apple announces PCC × MCP integration (Apple's first-ever MCP support), formalize as Rule #13 (Apple PCC MCP tracker). v3.5 candidate.
7. ★ NEW v3.4 deferred: **Cloudflare Agents SDK × MCP × Confidential Compute composition** — if Cloudflare Agents SDK ships native MCP × confidential compute integration, formalize as Rule #14 (Cloudflare MCP × CC tracker). v3.5 candidate.

## End of patch.
