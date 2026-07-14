# 2026-06-01 — OpenX × Walrus × MemWal × Tatum: Full PRD Package

**Topic:** OpenX
**Date:** 2026-06-01
**Slug:** tatum-walrus-memwal-prds
**Methodology:** `gstack create-prd` skill applied across one master PRD + five sub-PRDs. Each PRD follows the 8-section format: Problem → Objectives → Segments → Value Propositions → Solution → Acceptance Criteria → Release Plan → Open Questions.
**Owner:** Pham
**Triggers:** (a) Tatum × Walrus hackathon deadline **June 6, 17:00 UTC** (5 days from now), (b) OpenX V3 Trustless-tier "1-day swap" was already specced in `V3_PROPOSAL.md` and has been waiting for a forcing function.

## Why this session exists

Two prior research sessions on May 31 (Walrus integration thesis + OpenTusk competitive analysis) locked the strategy: *compose with Walrus + MemWal, monetize the layer above.* The June 1 morning session added Tatum (the hackathon sponsor) as the RPC + MCP + webhook infrastructure layer.

This session converts the strategy into **executable PRDs** — what to build, in what order, by whom, with what acceptance criteria. The PRDs are scoped tight enough that one builder + Claude Code parallelism can ship the full integration in 5 days for the hackathon, and the same artifacts upgrade OpenX to a mainnet Trustless tier permanently.

## Files in this package

| # | File | What it specs | Length |
|---:|---|---|---:|
| 00 | [`00-master-prd.md`](./00-master-prd.md) | Top-level product spec — vision, scope, success criteria, glossary, integrated roadmap, risks. Orchestrates the 5 sub-PRDs. | ~250L |
| 01 | [`01-prd-walrus-trustless-tier.md`](./01-prd-walrus-trustless-tier.md) | Walrus + Quilt batching + SEAL access policy as the Trustless-tier substrate | ~280L |
| 02 | [`02-prd-tatum-integration.md`](./02-prd-tatum-integration.md) | Tatum Gateway RPC + Notifications webhooks + Data API + Crypto Price API | ~240L |
| 03 | [`03-prd-memwal-compose.md`](./03-prd-memwal-compose.md) | MemWal 4-verb facade (Remember/Recall/Analyze/Ask) + Restore sovereignty proof | ~210L |
| 04 | [`04-prd-openx-mcp-server.md`](./04-prd-openx-mcp-server.md) | `@openx/mcp` package — paid MCP tools alongside Tatum MCP for Claude/Cursor/Bedrock | ~250L |
| 05 | [`05-prd-hackathon-submission.md`](./05-prd-hackathon-submission.md) | 5-day sprint to June 6 + judging-criteria-mapped submission package | ~200L |

**Recommended reading order:**
- **Decision-only (5 min):** [`00-master-prd.md`](./00-master-prd.md) §TL;DR + §Scope.
- **Engineer onboarding (30 min):** 00 → 01 → 02 → 03 → 04.
- **5-day sprint runbook (10 min):** 00 → 05.

## TL;DR

**Build target:** OpenX Trustless tier shipped on Sui mainnet, using Walrus + Quilt for storage, SEAL for access gating, Tatum Gateway for RPC, Tatum MCP + `@openx/mcp` for agent tools, MemWal-compatible 4-verb API surface. **Mocks → real deps in 5 working days.**

**Hackathon outcome target:** Top-3 placement + both stackable bonuses ("Best Walrus Integration" $200 + "Best Use of Tatum Tools" $200). **Realistic prize haul: $400-$1,000.** Stretch: 1st place + both bonuses = $1,000.

**Strategic outcome target:** OpenX Trustless tier deployed to mainnet (the V3-locked work that was always going to ship — the hackathon turns a roadmap item into a 5-day forcing function). Two new BD lanes opened (Mysten Labs + Tatum) with deployed integration as proof-of-work.

**Net new code: ~1,200-1,500 LOC** across 5 PRDs, mostly mock→real swaps (the V3 proposal already specced these as 1-day-per-dep swaps). No new product surfaces; sharpened existing ones.

## Decisions captured (locked at session start)

1. **Don't build a new product for the hackathon.** OpenX is already designed for this category. New product = engineering time burned, not creativity rewarded.
2. **Compose with Walrus + MemWal + Tatum.** Strategic posture from prior sessions holds — OpenX is the commercial layer; Walrus stores; Tatum routes; MemWal recalls.
3. **The Standard tier (Fhenix on Arbitrum Sepolia) stays.** It's the cross-ecosystem hedge against Sui-only adoption. No re-architecture there.
4. **MemWal verb-naming (`Remember/Recall/Analyze/Ask`) is adopted verbatim as the OpenX SDK facade.** Compose-not-compete extends to API surface naming.
5. **Tatum Gateway RPC URL replaces direct Sui RPC** — `https://sui-mainnet.gateway.tatum.io`. One-line config change, full integration credit from judges.
6. **The hackathon submission is the **first** Trustless-tier mainnet deployment** — not a separate hackathon-only fork. Same code, mainnet env vars.
7. **Tag `@Tatum_io @WalrusFoundation @SuiNetwork` on every build-in-public post** — listed as judging bonus.

## Cross-references

- **Prior OpenX sessions** (the strategic substrate this PRD package operationalizes):
  - 2026-05-31 Walrus + memory thesis: [`../2026-05-31-walrus-integration-and-memory-thesis/`](../2026-05-31-walrus-integration-and-memory-thesis/)
  - 2026-05-31 OpenTusk competitive analysis: [`../2026-05-31-opentusk-competitive-analysis/`](../2026-05-31-opentusk-competitive-analysis/)
- **External:**
  - Source code: `/Users/phamdat/privacy/fhe-ai-context/`
  - Tatum hackathon: https://tatum.io/tatum-x-walrus-hackathon
  - Tatum docs: https://docs.tatum.io
  - Tatum MCP: https://tatum.io/mcp
  - Tatum Sui RPC: `https://sui-mainnet.gateway.tatum.io`
  - Walrus docs: https://docs.wal.app
  - MemWal docs: https://docs.memwal.ai
  - SEAL: https://github.com/MystenLabs/seal
- **Related sessions in this thread:**
  - n-payment v0.19 deep dive (2026-06-01): [`../../n-payment/2026-06-01-sdk-v019-deep-dive/`](../../n-payment/2026-06-01-sdk-v019-deep-dive/)
  - Kinetic × Somnia × LiFi (2026-06-01): [`../../kinetic/2026-06-01-somnia-lifi-integration/`](../../kinetic/2026-06-01-somnia-lifi-integration/)

## Status

| Step | Status |
|---|---|
| PRDs written | ⏳ Sat: 00 written; 01-05 in progress |
| Tatum API key obtained | TODO (Day 0) |
| Walrus testnet WAL obtained | TODO (Day 0) |
| Sui mainnet wallet funded | TODO (Day 1) |
| OpenX Trustless tier mainnet deploy | TODO (Day 5) |
| Hackathon submission | TODO (Day 5 by 17:00 UTC June 6) |
