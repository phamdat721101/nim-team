# 2026-06-11 — XRPL developer ecosystem contribution pipeline

> **Session theme:** Learn deeply from Tequ ([tequdev](https://github.com/tequdev) / [@_tequ_](https://x.com/_tequ_) / [tequ.dev](https://tequ.dev/)) — Japan's most prolific XRPL ecosystem developer — extract the playbook, score 10 candidate contribution lanes through Gstack 15-frame, lock 3 anchors, and design a 90-day named-contribution pipeline that earns a seat at XRPLF + Xahau orgs.
>
> **Locked sentence:** *Tequ proved one developer can change XRP Ledger without Ripple by shipping focused tools, writing in Japanese, authoring XLS-30d, and landing NFTokenMintOffer in rippled C++. We are the Vietnamese-language analogue with a 30-day proof of work (n-payment v0.6.0 → v0.23.0 + xrpl-builder + xrpl-cli-ng + payment-skill + 3 Substack guides + OverGuild HCMC). The 90-day pipeline: author XLS-x402-on-XRPL, ship the *.phamnim.dev utility cluster, publish 12 Vietnamese tutorials, and land one rippled C++ patch — earning a seat at XRPLF and Xahau orgs through the same loop Tequ ran for 9 years.*

## File layout (planned)

| File | Purpose | Approx lines |
|---|---|---|
| `README.md` | This index | 90 |
| `00-tldr.md` | One-screen lock — sentence + 3 anchors + 90-day plan + Gstack | 280 |
| `01-tequ-deep-dive.md` | What Tequ ships, the pattern to copy, audience reach | 280 |
| `02-xrpl-ecosystem-state-q2-2026.md` | AutoResearch refresh — XLS-547 + Lending + Confidential Transfers + distributed funding | 240 |
| `03-our-existing-xrpl-position.md` | Source-code re-scan of what we already have shipping (n-payment SDK + xrpl-builder + xrpl-cli-ng + payment-skill + 3 Substack) | 230 |
| `04-contribution-lanes-brainstorm.md` | 10 candidate lanes brainstormed + scored on Gstack 15-frame | 320 |
| `05-anchor-A-xls-x402-on-xrpl.md` | Top anchor: author XLS standard for agentic paid-tool envelope on XRPL | 290 |
| `06-anchor-B-tequ-style-utility-cluster.md` | Second anchor: `*.phamnim.dev` utility cluster (3-tool MVP) | 240 |
| `07-anchor-C-rippled-cpp-and-vietnamese-tutorials.md` | Third anchor + ride-along: 1 small rippled C++ patch + 12 Vietnamese tutorials | 240 |
| `08-90-day-pipeline-and-named-prs.md` | Week-by-week plan with named PRs, target repos, hackathon submissions, grant applications | 260 |
| `09-pre-mortem-and-self-review.md` | Tigers / Paper Tigers / Elephants + path to XRPLF + Xahau membership | 200 |

**Total:** ~10 files, ~2 700 lines.

## What this session does (and doesn't)

✅ **Does:**
- Lock the **XRPL** topic as a separate, top-level workspace topic (was sub-thread of n-payment)
- Apply Garry Tan's Gstack 15-frame to 10 candidate contribution lanes
- Lock 3 anchors: A (XLS-x402-on-XRPL standard), B (`*.phamnim.dev` utility cluster), C (rippled C++ patch + ride-along Vietnamese tutorials)
- Sequence 90-day pipeline with named PRs to specific repos (XRPLF/XRPL-Standards, XRPLF/rippled, XRPLF/xrpl.js, XRPLF/clio, Xahau/xahaud)
- Identify Day-30 / 60 / 90 KPIs + grant pipeline (Wave 9 + venture partners)

❌ **Doesn't:**
- Ship code (this is the spec package; engineering follows post-lock)
- Replace the n-payment SDK roadmap (sister topic; both progress in parallel)
- Address Hooks-only contributions (the XLS-x402 anchor is dual-target XRPL+Xahau but Xahau-specific work is logged for v0.2)
- Cover full Substack tutorial outline (12 posts; titled in PRD-C; full drafts written week by week)

## Locked design choices entering this session

| Choice | Why locked |
|---|---|
| Tequ is the model | 9-year track record proves the playbook works on XRPL specifically |
| Vietnamese-language tutorials first | Mirrors Tequ's Japanese-first; we already own phamnim.substack.com + OverGuild HCMC distribution |
| `*.phamnim.dev` for utility cluster | Mirrors Tequ's `*.tequ.dev`; signals personal-brand commitment |
| XLS-x402-on-XRPL is the anchor (not XLS-547 review/peer-author) | XLS-547 is taken (Angell + Thpt); we author the gap they didn't fill (agentic paid-tool envelope) |
| Apply to XRPLF + Xahau orgs by Day 90 | Same path Tequ took; we've earned it with 30-day proof-of-work |
| Sequence after OpenLoop + arb-loop sprints | XRPL pipeline is contribution-mode (not new-product); fits between sprints |
| Single feature flag in n-payment for any new SDK code | Standard convention |
| Use `payment/n-payment/` for SDK-side code, separate xrpl-builder repo for OSS contribution-grade graduation | Clear separation: SDK = revenue surface; xrpl-builder = community public good |

## Source references

Internal:
- [`../../n-payment/2026-06-08-xrpl-amm-v2-xrpfi-integration/`](../../n-payment/2026-06-08-xrpl-amm-v2-xrpfi-integration/) — v0.24 AMM v2 PRD package; partial input for XLS-x402-on-XRPL
- [`../../n-payment/2026-06-09-xrpfi-devrel-proof-of-work/`](../../n-payment/2026-06-09-xrpfi-devrel-proof-of-work/) — single email-ready markdown for XRPL team; ready to send Day 1
- [`../../n-payment/2026-06-06-rlusd-wormhole-ntt-integration/`](../../n-payment/2026-06-06-rlusd-wormhole-ntt-integration/) — v0.22 RLUSD multichain
- [`../../cross-product/2026-06-09-ai-native-upgrade-plan/`](../../cross-product/2026-06-09-ai-native-upgrade-plan/) — bd-team brain installation; XRPL skill chain
- Source code: `/Users/phamdat/payment/n-payment/src/xrpl/` (9 files)

External primary (verified during 2026-06-11 AutoResearch):
- github.com/tequdev — 171 repos, member of XRPLF + Xahau, 5 pinned (XRPSwap / xrpl-wallet-standard / jshooks-template / hooks-schema / chooks-template)
- x.com/_tequ_ — 4 834 followers, 9 504 posts, pinned thread = XRPL developer resource list (Mar 2023)
- tequ.dev — index of 40+ technical posts on Zenn / Qiita / Note in Japanese
- xrpl.org — agentic-transactions section now live, AMMs enabled, Lending Protocol voting, Confidential Transfers in dev
- ripple.com/insights/supporting-innovation-on-the-xrp-ledger — June 2026 distributed funding announcement
- github.com/XRPLF/XRPL-Standards/discussions/547 — XLS-547 AMM Swappable Curves draft (Denis Angell + Roman Thpt)
- github.com/XRPLF/XRPL-Standards/discussions/78 — XLS-30d Native AMM (Tequ's authored proposal that became canonical)
- xrplgrants.org/awardees — Wave 8 award recipients; surface for our Wave 9 application

## How to read this session

For a **30-second read:** open `00-tldr.md`.
For a **5-minute read:** open `00-tldr.md` + `04-contribution-lanes-brainstorm.md`.
For a **build read (engineer who will execute):** open `04-contribution-lanes-brainstorm.md` → `05-anchor-A-xls-x402-on-xrpl.md` → `06-anchor-B-tequ-style-utility-cluster.md` → `07-anchor-C-rippled-cpp-and-vietnamese-tutorials.md` → `08-90-day-pipeline-and-named-prs.md`.
For a **partner pitch (XRPLF / Xahau / Ripple DevRel):** open `00-tldr.md` + `01-tequ-deep-dive.md` (frames the precedent) + `05-anchor-A-xls-x402-on-xrpl.md`.
For a **pre-mortem stress test:** open `09-pre-mortem-and-self-review.md`.
