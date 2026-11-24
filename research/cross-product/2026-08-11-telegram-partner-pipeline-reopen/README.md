# Session — Telegram partner pipeline reopen (nim-skill enforced)

**Date:** 2026-08-11 (Tuesday)
**Topic:** [cross-product](../README.md)
**Owner:** Pham
**Methodology:** nim-skill enforce mode + memory + compact mode + workrule, applied to
a Telegram data export, followed by Gstack 15-frame review and PRD/outreach drafting.

## Source

Full Telegram data export at `~/Downloads/Telegram Desktop/DataExport_2026-08-11/`,
scoped by the user to 3 specific chats: "Saved messages" (chat_0001, self-notes since
6 Jul 2023), "Khoa" (chat_0004, 1:1 since 30 Apr 2022, 51 message files — corrected from
an initial estimate of 37), and "Dev x" (chat_0003, group with Hoang Lam/Alvin
Nguyen/Hulk since 6 Nov 2025).

This session does not have a re-fetch command — the source is a one-time local export,
not a re-ingestable URL.

## Files in this session

| # | File | What it covers | Read time |
|---|------|---------|-----------|
| 1 | [`00-partner-state-ledger.md`](./00-partner-state-ledger.md) | The core deliverable: every pending deal, high-potential reconnect, and dead end, with evidence | 8 min |
| 2 | [`01-source-verification.md`](./01-source-verification.md) | Every load-bearing claim traced to file/line/message-ID; honest gaps flagged | 5 min |
| 3 | [`02-gstack-review.md`](./02-gstack-review.md) | Gstack 15-frame review of the reconnect pipeline itself (43/45) | 6 min |
| 4 | [`03-prd-reopen-hsc-deal.md`](./03-prd-reopen-hsc-deal.md) | PRD for closing out the Khoa/HSC deal thread (P0, time-sensitive) | 3 min |
| 5 | [`04-prd-reactivate-devx-cohort.md`](./04-prd-reactivate-devx-cohort.md) | PRD for reactivating Hoang Lam/Alvin Nguyen/Hulk | 3 min |
| 6 | [`05-outreach-messages.md`](./05-outreach-messages.md) | Drafted (NOT SENT) outreach messages for all 3 threads | 4 min |

**Recommended reading order:** start with `00-partner-state-ledger.md` for the headline
findings, then `02-gstack-review.md` for why these two threads deserve priority, then the
two PRDs, then the draft messages.

## Headline takeaways

1. **Khoa is not a "reconnect" target — he's the person who named OpenX** (28 May 2026,
   verified directly) and is right now, this week, coordinating a live HSC conference
   deal for HyperMove with a physical event 4 days away (Hilton Saigon, Aug 15).
2. **Hoang Lam, Alvin Nguyen, and Hulk (the "Dev x" group) already proved the exact
   payment stack works** — on 15 June 2026, NIM personally demoed n-payment SDK's x402
   flow to them on GOAT testnet, and it worked. They've simply never been told OpenX or
   HyperMove exist as products.
3. **There are 3 open items in the Khoa/HSC thread**, not one: (D1) unknown outcome of
   the Aug 5/6 AMAs — execution happened in a Telegram group not included in this data
   export, an honest blind spot; (D2) Hilton Saigon Aug 15 sponsorship, registered but
   logistics not fully confirmed; (D3) an unresolved "LeoLab vs HyperMove" naming policy
   for external events.
4. **Zero genuine dead ends** exist among the 4 people this session focused on — everyone
   is warm, the gap is entirely about attention/awareness, not relationship damage.
5. **No message has been sent.** Per this workspace's `communications.md` rule, all 3
   drafted messages in `05-outreach-messages.md` require Pham to explicitly type
   `approved` against each one before dispatch.

## Open follow-ups

- Check the dedicated HSC Telegram group (`t.me/+MaicEvyi7lBkNjQy`) directly — this
  session's data export does not include it, so the Aug 5/6 AMA outcome is genuinely
  unknown.
- Confirm whether the "Khoa" in Saved Messages (GOAT Studio devops contact) is the same
  person as the "Khoa" in chat_0004 — not cross-referenced in this session.

## Cross-references

- **OpenX product context** — see `bd-team/README.md`'s OpenX row (fhe-ai-context
  monorepo, single-stack Arbitrum Sepolia + Fhenix CoFHE + Phala TEE + x402 USDC on Base).
- **HyperMove product context** — see `bd-team/README.md`'s HyperMove row (hypermove-app,
  WebMCP + n-payment SDK + x402 + ERC-8004, GOAT-Network-funded).
- **`_nim-memory/`** — this session's WR-06 tracked-memory entry is logged separately;
  see the workspace's `_nim-memory/` folder for the running effectiveness log of
  nim-skill primitives across sessions.

## How this session was produced

```
Telegram data export (3 chats)
  → 3 parallel subagents (compact extraction, nim-logcompact discipline)
  → direct file reads + grep verification (nim-enforcer discipline: no fabricated claims)
  → 00-partner-state-ledger.md (the synthesis)
  → 01-source-verification.md (the citation trail)
  → 02-gstack-review.md (prioritization lens)
  → 03/04-prd-*.md (concrete plans)
  → 05-outreach-messages.md (drafts, unsent)
  → this README
```
