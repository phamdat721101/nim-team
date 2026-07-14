# Session — SCF May 2026 Mainnet Demo Day deep dive

**Date:** 2026-05-29 (Friday)
**Topic:** [Stellar](../README.md)
**Owner:** Pham (BD/builder)
**Methodology:** brain-skill ingest (YouTube) → 5-file synthesis using Garry-Tan-style framing

## Source

Single primary source — the full transcript of the SCF Mainnet Demo Day, May 2026.

- **Original:** https://www.youtube.com/watch?v=LVlTj76CwQg
- **Host:** Gemma, Stellar Development Foundation, Ecosystem Growth Team
- **Format:** 6 project pitches (Content DAO, Normal, Rates, Socket Five, Paridot, Alula) + SCF program overview + Q&A close
- **Ingest:** [`_ingest/2026-05-29-www-youtube-com-watch/`](../../../_ingest/2026-05-29-www-youtube-com-watch/) (~32k chars, 1 chunk)

To re-fetch: `~/.brain-skill/bin/brain-skill ingest "https://www.youtube.com/watch?v=LVlTj76CwQg"`

## Files in this session

| # | File | What it covers | Read time |
|---|------|---------|-----------|
| 0 | [`00-INDEX.md`](./00-INDEX.md) | Cross-file index + TL;DR + recommended reading order | 3 min |
| 1 | [`01-stellar-community-fund-overview.md`](./01-stellar-community-fund-overview.md) | The SCF program: Build Awards up to $150K XLM, three tracks (Integration / Open / Dev Tooling RFPs), application pipeline, key stats | 6 min |
| 2 | [`02-projects-deep-dive.md`](./02-projects-deep-dive.md) | Detailed analysis of all 6 presenting projects | 15 min |
| 3 | [`03-stellar-building-patterns.md`](./03-stellar-building-patterns.md) | Cross-cutting patterns: tech stack, building blocks, audit/launch playbook, UX patterns, GTM, partnerships, white space | 10 min |
| 4 | [`04-ecosystem-insights.md`](./04-ecosystem-insights.md) | 10 horizontal themes about where the Stellar ecosystem is heading + 3 meta-questions for any new project | 8 min |
| 5 | [`05-builder-playbook.md`](./05-builder-playbook.md) | 90-day playbook from idea to Demo Day, checklists, common failure modes | 7 min |

**Recommended reading order:** if you have 10 minutes, read just `04-ecosystem-insights.md` and the TL;DR in `00-INDEX.md`. Otherwise `01 → 02 → 03 → 04 → 05`.

## Headline takeaways

1. **Stellar's strategic identity in 2026 is "the stablecoin chain."** Every cohort project denominates value in USDC.
2. **The launch sequence is now standardized**: SCF apply → Halborn (or Saturna) audit → mainnet at Demo Day → seed/strategic round announced on stage.
3. **>$1.5B of tokenized RWAs already on Stellar** — institutional credit/lending infrastructure on top is wide open. Alula is starting; more capacity exists.
4. **UX winning patterns**: passkey-based smart wallets (Socket Five), social/email login (Normal), chat-native (Rates), embedded SDKs. Seed-phrase UX is over.
5. **6 live SCF Dev Tooling RFPs** = highest-conversion track for experienced devs (demand pre-validated by SDF).
6. **Distribution is becoming intra-cohort**: Content DAO is the explicit distribution layer for other Stellar projects.

## Open follow-ups (queued for next sessions)

- Enumerate the **6 live SCF Dev Tooling RFPs** from the handbook.
- Get a real **Halborn audit cost/timeline** quote for a Soroban project.
- Scan earlier SCF rounds for any **agentic / x402 / M2M payment** projects (the May 2026 cohort has none — gap or opportunity?).
- Submission strategy for **Stellar APAC hackathon** — connect to n-payment topic.

## How this session was produced

```
brain-skill ingest YouTube URL
   ↓
_ingest/2026-05-29-www-youtube-com-watch/chunk-001.md (raw transcript)
   ↓
human-driven synthesis → 5 markdown files in this folder
   ↓
This README — session index
```
