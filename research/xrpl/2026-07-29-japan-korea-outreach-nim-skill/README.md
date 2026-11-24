# XRPL Japan & Korea outreach — Nim's HyperMove + OpenX deal-flow (nim-skill enforced)

**Date:** 2026-07-29 (Wed) · **Topic:** [xrpl](../README.md) · **Owner:** Pham (as "Nim")
**Effort size:** M (builds on the existing 2026-07-08 Japan deal-flow package; adds Korea leg + Gstack review of last week's cross-project output)
**Methodology:** nim-skill enforce mode (guard → memory → verify) applied to a Gstack 15-frame review of Jul 22-29 cross-project work, then deal-flow-structured DM drafting for XRPL Japan + Korea communities.

## nim-skill enforcement log

- **① guard / see** — read `_nim-memory/*.md` before starting; found no blocking prior failure mode relevant to outreach drafting. Read the existing Jul 8 Japan deal-flow package in full before drafting anything new, to avoid duplicating the 7 contacts already mapped there.
- **② memory** — cross-referenced last week's 5 XRPL daily reports (Jul 22, 24, 27, 28, 29) for genuinely new institutional signals (Ripple Mint, Lending Protocol credit-infra framing, x402 1.4M-transaction milestone) rather than re-using stale framing.
- **③ verify** — before making any product claim to an external community, read source directly: `hypermove-app/src/lib/mcp/tools.ts` (38 registered tools, confirmed via grep) + `providers/{flare,goat,real}.ts` (dedicated per-chain adapters exist) + `fhe-ai-context/packages/api/src/routes/v3-concierge.ts` (the one-call onboarding endpoint is real, not aspirational) + both repos' recent git log (commits are substantive bug fixes and UX hardening, not placeholder churn).
- **④ working rule** — every DM in this package is a **drafted template**, not a sent message. Per this workspace's `.claude/rules/communications.md` convention (already established in the Jul 8 session), each requires typed `approved` before send.

## Session outputs

| # | File | What it covers |
|---|------|-----------------|
| 0 | [`00-gstack-review.md`](./00-gstack-review.md) | Gstack 15-frame review of all connected-project work, Jul 22-29 |
| 1 | [`01-dm-templates.md`](./01-dm-templates.md) | DM templates for XRPL Japan (nabe3, Tequ, AWAJ) + XRPL Korea (new contacts this session) |
| 2 | [`02-partnership-offer.md`](./02-partnership-offer.md) | The "work together to scale XRPL APAC" offer — structure, terms, and what Nim brings vs. asks for |

## The one-line positioning locked this session

> "I'm Nim. I build the tools XRPL builders actually run on: HyperMove is the MCP workspace that stays consistent no matter which model you point at it, and OpenX is where the agent you build goes live and starts earning in one HTTP call. I want to put both to work for XRPL APAC builders — starting with your community."

## Why Korea is new, not a copy of Japan

The Jul 8 session mapped Japan in depth (SBI Ripple Asia, AWAJ, Tequ, nabe3) because a Japan-specific institutional signal (SBI Ripple Asia's Jul 7 prepaid-token license) triggered it. No equivalent Korea-specific research exists in this workspace yet — prior sessions (2026-06-13 XRPL APAC community deep-dive) named Korea's XRP Seoul + Korea Financial Innovation Program as active surfaces but never drafted outreach. This session closes that gap.

## Locked sentence

*"Last week's cross-project work (Gstack 32/42) is technically strong — a real production bug found and fixed in HyperMove's Dream Cycle via direct source inspection, a live-RPC discipline in XRPL research that refused to assert amendment activation without same-day verification, three converging XRPL institutional signals (Ripple Mint, Lending Protocol framing, x402 crossing 1.4M transactions) — but weak on cash flow and geographic rebalancing: Japan has a 7-contact deal-flow package, Korea has none. This session closes the Korea gap and reframes both regions' outreach around the two genuinely defensible things this week's work proves: HyperMove's model-agnostic consistency and OpenX's one-call onboarding, backed by Ripple's own Jun 2026-Jul 2026 institutional endorsements of the exact stack Nim builds on."*

## Cross-references

- **Existing Japan deal-flow package** — [`../2026-07-08-xrpl-japan-openx-hypermove-deal-flow/`](../2026-07-08-xrpl-japan-openx-hypermove-deal-flow/) (7 named contacts, DM templates, 30-day rollout — this session does not duplicate, it extends)
- **XRPL APAC community deep-dive** — [`../2026-06-13-xrpl-apac-community/`](../2026-06-13-xrpl-apac-community/) (Korea surfaces first identified here)
- **Communications approval rule** — every DM below requires typed `approved` before send
