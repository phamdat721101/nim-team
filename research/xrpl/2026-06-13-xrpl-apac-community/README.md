# Session — XRPL APAC Community Deep-Dive (programs + people + 30-day moves)

> **⚠ Superseded by [2026-11-24-web3-community-baseline-refresh](../../cross-product/2026-11-24-web3-community-baseline-refresh/README.md) — community status, sizes, programs and channels re-verified on 2026-11-24 (XRPL SEA dormant, XRPL Grants invite-only, new Team1 VN / XRP Asia). Keeping this session for history.**


**Date:** 2026-06-13 (Saturday)
**Topic:** [XRPL](../README.md)
**Owner:** Pham
**Methodology:** AutoResearch sweep across 7 XRPL APAC primary surfaces + xrplsea.org full-fetch + xrpl.org/community/events APAC filter + cross-link to APAC community sister session at [`../../cross-product/2026-06-13-apac-web3-community-research/`](../../cross-product/2026-06-13-apac-web3-community-research/) + tie-back to 3 prior XRPL sessions (2026-06-08 AMM v2, 2026-06-09 XRPFi DevRel, 2026-06-11 Tequ playbook, 2026-06-12 MPT).

## Source

The user asked: **how does XRPL is active with APAC community? How are they build & work with XRPL? Does it have any community that actively run to support XRPL builder?**

This session is the answer.

**Primary surfaces fetched / searched** (this session, parallel with cross-product session):

- `xrplsea.org/` (full-fetch — XRPL SEA org page with ambassadors + sponsors + agenda)
- `xrpl.org/community/events` (selective-fetch — APAC-filtered events list)
- 7 web_search waves across: XRPL Asia Pacific community state, XRPL Apex 2026, XRPL Commons APAC, SBI Ripple Asia, Ripple Asia accelerator, XRP Seoul, EasyA Apex hackathon, Ripple Tenity accelerator details

**Cross-link to cross-product session ingests** (same day, sister session):

- [`_ingest/2026-06-13-main-home-apac-dao/`](../../../_ingest/2026-06-13-main-home-apac-dao/) — apacdao.net ([contact removed] + ABC + 4M+ enthusiasts impacted)
- [`_ingest/2026-06-13-download-network-state-plus-flag-png/`](../../../_ingest/2026-06-13-download-network-state-plus-flag-png/) — ns.com (Network School / Network State)

To re-fetch any of the substantive XRPL APAC surfaces:

```bash
BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://xrplsea.org/"

BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://xrp-seoul.com/"

BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://xrplaccelerator.org/"
```

## Files in this session

| # | File | What it covers | Read time |
|---|------|---|---|
| 1 | [`00-tldr.md`](./00-tldr.md) | Locked sentence + headline answer to the user's question + 30-day move index | 4 min |
| 2 | [`01-xrpl-apac-landscape.md`](./01-xrpl-apac-landscape.md) | Full XRPL APAC inventory: 5 funds + 7 programs + 8 events + 6 partner orgs across Japan / Korea / Singapore / SEA / HK | 12 min |
| 3 | [`02-xrpl-sea-deep-dive.md`](./02-xrpl-sea-deep-dive.md) | XRPL SEA org teardown (Incubeetor / [contact removed] / [contact removed] / 6 ambassadors) + 4-city APAC DAO co-host tour mechanics | 8 min |
| 4 | [`03-japan-korea-deep-dive.md`](./03-japan-korea-deep-dive.md) | Japan-Korea Fund + SBI Ripple Asia + XRP Seoul/Tokyo + Korea Financial Innovation Program + UBRI APAC universities | 9 min |
| 5 | [`04-positioning-and-30-day-moves.md`](./04-positioning-and-30-day-moves.md) | Gstack 41/45 of our positioning + 4 anchor moves: Tenity Cohort VIII application + APAC DAO Tour 2.0 (cross-link) + Wave 9 community grant + XRP Tokyo / Seoul speaker pitch | 7 min |
| 6 | [`05-tying-back-to-our-pipeline.md`](./05-tying-back-to-our-pipeline.md) | How XRPL APAC reinforces XLS-x402 (2026-06-11) + MPT v0.26 (2026-06-12) + Tequ utility cluster + 12-week Vietnamese tutorials. Combined Q3 2026 pipeline: ~$220K floor / $660K with pilots. | 6 min |

**Recommended reading order**: `00-tldr.md` first; then `04-positioning-and-30-day-moves.md` if you have only 10 minutes; full numerical order otherwise.

## Headline takeaways

1. **XRPL is the most-funded ecosystem in APAC web3 right now**: $5M UBRI APAC (2025-26 expansion across 6 countries) + $200K × 14 startups × 2/year Tenity XRPL Accelerator + ~$32M (₩million) Korea Financial Innovation Program + Hong Kong Financial Innovation Program (Brinc × Ripple opened Jun 8 2026) + Wave 9 community-led initiative grants. **Aggregate APAC-only XRPL builder capital deployed in 2025-26: easily $15M-$25M.**
2. **XRPL has 4 distinct APAC verticals**: Japan (SBI-led, institutional, RWA), Korea (Seoul Fintech Lab, hackathon-heavy, KBW-co-located), SEA (XRPL SEA + APAC DAO + Incubeetor — Vietnam / Thailand / Singapore), Singapore (Tenity accelerator + NUS Fintech Summit + UBRI Connect). Each has its own funnel; we can plug into all 4 with the same n-payment SDK.
3. **There is an active XRPL builder community in APAC** — the answer to the user's question is **YES, multiple**. The most active are:
   - **XRPL SEA** (xrplsea.org, run by Incubeetor / [contact removed]) — the SEA-focused dev community, 6 named ambassadors, $10K hackathons, 4-city builder meetup tour template
   - **XRPL Japan** (active community, June 21 2026 Community Day + Demo Day with $10K USD prize)
   - **XRPL Korea** (XRP Seoul Summit annual + XRPL Hackathon Seoul)
   - **APAC DAO** (xrpl.org-listed builder partner; ran 4-city Ripple × APAC DAO meetup tour 2024)
4. **Vietnam has not yet had a dedicated XRPL hackathon** — XRPL SEA Hackathon 2024 ran 4 builder meetups in Bali, Singapore, HCMC, Hanoi but the demo / pitch happened in Bangkok. **The Vietnam-only XRPL hackathon is a gap we can fill** with APAC DAO + [contact removed] + sqrDAO co-host.
5. **The personnel graph for XRPL APAC collapses to 4 names**: [contact removed] (Telegram `[contact removed]`) — XRPL SEA operator; [contact removed] Incubeetor — XRPL SEA Managing Partner; [contact removed] — APAC DAO + XRPL SEA co-founder; Yoshitaka Kitao SBI — Japan institutional XRPL anchor (Ripple board). Plus [contact removed] (Viet Builder Hub, XRPL SEA ambassador, no relation to us).
6. **XRPL Apex 2026 moved to NYC** (Oct 27-29, combined with Swell), so the APAC flagship event slot in 2026 is **filled by W3BS / DAVAS 2026 (Da Nang) + XRP Tokyo 2026 + XRP Seoul 2026 + XRPL Japan Community Day Jun 21**, not Apex itself. We should target XRP Tokyo and XRP Seoul as our Q3-Q4 2026 speaker / demo opportunities.
7. **Locked sentence**: XRPL is active in APAC through 4 distinct funnels (Japan / Korea / SEA / Singapore), with $15-25M of builder capital deployed in 2025-26 and 4 named operators ([contact removed] + [contact removed] + [contact removed] + Kitao) at the center. The Vietnamese-language XRPL builder surface is the gap — we close it via Anchor B of the cross-product session (APAC DAO Tour 2.0) + Anchor C (12-week Vietnamese tutorials) + apply to Tenity XRPL Accelerator Cohort VIII as the only Vietnamese agentic-payment SDK in the cohort applicant pool.

## Locked sentence

*"XRPL has 4 active APAC funnels — Japan (SBI institutional + ¥10B blockchain bond + Yoshitaka Kitao Ripple board), Korea (XRP Seoul + Korea Financial Innovation Program ₩32M + KBW co-located hackathons + K-Bank remittance partnership), SEA (XRPL SEA org + APAC DAO 4-city builder tour + Incubeetor [contact removed] [contact removed]), and Singapore (Ripple × Tenity XRPL Accelerator $200K × cohort × 2/year + NUS UBRI Connect + MAS BLOOM). The combined APAC builder capital deployed in 2025-26 is $15M-$25M. Yet there is no Vietnamese-language XRPL ambassador surface, no Vietnam-only XRPL hackathon, and no agentic-payment SDK with native MPT support in the entire APAC builder pool. We close all three gaps in Q3-Q4 2026 by riding APAC DAO Tour 2.0, applying to Tenity Cohort VIII as the only Vietnamese agentic SDK, shipping n-payment v0.26 MPT in September, and publishing 12 Vietnamese XRPL tutorials — turning XRPL APAC into the densest single-ecosystem fundraise + distribution channel for our Q3 2026 unified pipeline."*

## Open follow-ups

- Confirm Tenity XRPL Accelerator Cohort VIII application window (Cohort VII Q1 2026; biannual = Cohort VIII Q3 2026 likely) — `xrplaccelerator.org` open dates
- XRPL Japan Community Day Jun 21 — register (Pham personally, virtual or Tokyo if travel possible) for the $10K demo competition
- Confirm XRP Seoul 2026 dates (typically Sep, KBW-adjacent) and submit speaker / ambassador application
- Hong Kong Financial Innovation Program (HFIP) opened Jun 8 2026 — apply for our XLS-x402 + MPT positioning
- DM [contact removed] (`[contact removed]` on Telegram) about XRPL SEA Hackathon 2026 / 2027 plans + Vietnam-specific event
- Confirm whether XRPL Japan Community has a Vietnamese-language sister surface (likely no; gap-fill opportunity)
- Verify NUS Fintech Summit 2026 / NUS XRPL Student Builder Residency 2027 application windows for Singapore footing

## Cross-references

- Sister session (today): [`../../cross-product/2026-06-13-apac-web3-community-research/`](../../cross-product/2026-06-13-apac-web3-community-research/) — APAC web3 community broadly; this session is the XRPL-vertical leg
- Builds on: [`../2026-06-12-mpt-asset-backed-tokenization/`](../2026-06-12-mpt-asset-backed-tokenization/) (n-payment v0.26 MPT — the SDK release that ships into XRPL APAC channels)
- Builds on: [`../2026-06-11-xrpl-developer-ecosystem-pipeline/`](../2026-06-11-xrpl-developer-ecosystem-pipeline/) (Tequ playbook — same loop applied to APAC contributors not just protocol contributors)
- Builds on: [`../../n-payment/2026-06-09-xrpfi-devrel-proof-of-work/`](../../n-payment/2026-06-09-xrpfi-devrel-proof-of-work/) — proof-of-work email; adapt for XRPL APAC partner DMs
- Builds on: [`../../n-payment/2026-06-08-xrpl-amm-v2-xrpfi-integration/`](../../n-payment/2026-06-08-xrpl-amm-v2-xrpfi-integration/) — v0.24 AMM v2 / XRPFi (the technical work that earns us the cohort spot)
- Builds on: [`../../n-payment/2026-06-06-rlusd-wormhole-ntt-integration/`](../../n-payment/2026-06-06-rlusd-wormhole-ntt-integration/) — v0.22 RLUSD multichain (the differentiated capability)

## How this session was produced

```
xrplsea.org full-fetch (ambassadors + sponsors + agenda)
+ xrpl.org/community/events selective-fetch (APAC events filter)
+ 7 web_search waves on XRPL APAC programs
+ cross-link to cross-product session APAC ecosystem ingests (apacdao.net + ns.com)
+ tie-back to 4 prior XRPL sessions
→ landscape inventory (5 funds + 7 programs + 8 events + 6 partner orgs)
→ XRPL SEA + Japan/Korea deep-dives
→ Gstack 41/45 positioning
→ 4-anchor 30-day moves
→ pipeline tie-back ($220K-$660K Q3 2026 stack)
→ this session
```
