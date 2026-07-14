# 2026-06-19 — XRPL Daily Briefing + Prompt v2 Upgrade

> **Two artifacts shipped:** today's daily briefing (T+2 from Jun 17) + proposed prompt v2 incorporating 4 days of run-by-run learnings.

## Files

| # | File | Purpose |
|---|---|---|
| 0 | [`00-daily-report.md`](./00-daily-report.md) | Today's XRPL briefing — 9 concurrent unlocks, F2 5/5, 3 Critical (2 carryover + 1 new Squid finding) |
| 1 | [`PROMPT-UPGRADE-2026-06-19.md`](./PROMPT-UPGRADE-2026-06-19.md) | Proposed v2 prompt: +7 surfaces, -4 dormant, +3 mandatory AutoResearch queries |

## TL;DR — what today found

**3 killer findings:**
1. **RLUSD-Squid Router integration** (Jun 16) — seamless cross-chain RLUSD swaps XRPL ↔ Ethereum/Base/Optimism. **Direct macro signal v1 prompt missed.**
2. **XRPL stablecoin market doubled in 30 days** — $907M total mcap (+73.44%) + $4.86B 30d transfer volume (+90.90%). RLUSD on XRPL alone $763M (84.1% of XRPL stables).
3. **David Schwartz Swell 2026 framing** Jun 17 — "payments + tokenization + DeFi + interoperability + AI" with builder invitation. Q4 narrative locked.

**Carryover Critical (2 days old, still pending):**
- XRPL Grants AI Fund email to `info@xrplgrants.org`
- xrpld v3.2.0 regression test for n-payment (deadline Sun Jun 21)

**F2 convergence: 5/5 sustained**, with widening unlocks (8 → 9 since Jun 17).

## Why the prompt upgrade

Today's run found 3 critical signals via AutoResearch queries (RLUSD market cap, RLUSD cross-chain) that the v1 18-X-handle list structurally missed. The v2 prompt:
- Adds 7 new surfaces (Squid, DTCC, t54 docs, xrpl.to, cryptorank, dschwartz, Vito_Tumas)
- Removes 4 low-signal handles (chandler_agi, ghostfacex_0, rootveg444, krkmu_ deprioritized)
- Adds 3 mandatory AutoResearch queries (RLUSD market cap, RLUSD cross-chain, Swell speakers)
- Adds 5 calibration rules (no DMs to dormant handles, canonical metric sources, naming disambiguation)

## Cross-prompt parity

Today's XRPL v2 ships the same pattern as today's Flare v2 ([`../../flare/daily/PROMPT-UPGRADE-2026-06-19.md`](../../flare/daily/PROMPT-UPGRADE-2026-06-19.md)). The discipline (+N surfaces / -N dormant / +N AutoResearch queries / +N calibration rules) generalizes to GOAT, Initia, etc. — next session.

## Next briefing

**Target:** Mon Jun 22 (Mon-Wed-Fri cadence). Switch to **v2 prompt** — record coverage delta vs v1.

End.
