# Stellar Network Research — Index

Research package extracted from the **Stellar Community Fund Mainnet Demo Day, May 2026** (https://www.youtube.com/watch?v=LVlTj76CwQg), ingested via `brain-skill` and synthesized into structured learnings about how new projects build on Stellar.

## Source material

- **Knowledge base:** `/Users/phamdat/biz-team/bd-team/knowledge/2026-05-29-www-youtube-com-watch/`
  - `README.md` — source metadata
  - `chunk-001.md` — full transcript (~32k chars, 1 chunk)
- **Original video:** https://www.youtube.com/watch?v=LVlTj76CwQg
- **Host:** Gemma, Stellar Development Foundation, Ecosystem Growth Team
- **Format:** 6 project pitches + SCF program overview + Q&A close

## Research files in this package

| # | File | What it covers |
|---|---|---|
| 1 | [`01-stellar-community-fund-overview.md`](./01-stellar-community-fund-overview.md) | The SCF program: how it funds, three tracks (Integration / Open / Dev Tooling RFPs), Build Awards up to $150K XLM, key stats, application pipeline |
| 2 | [`02-projects-deep-dive.md`](./02-projects-deep-dive.md) | Detailed analysis of all 6 presenting projects: Content DAO, Normal, Rates, Socket Five, Paridot, Alula |
| 3 | [`03-stellar-building-patterns.md`](./03-stellar-building-patterns.md) | Cross-cutting patterns: tech stack, building blocks, funding/audit/launch playbook, UX patterns, GTM patterns, partnerships, white space |
| 4 | [`04-ecosystem-insights.md`](./04-ecosystem-insights.md) | 10 horizontal themes about where the Stellar ecosystem is heading, plus 3 meta-questions for any new project |
| 5 | [`05-builder-playbook.md`](./05-builder-playbook.md) | Action-oriented 90-day playbook from "I have an idea" to "Demo Day pitch," with checklists and failure modes |

## TL;DR — What new projects on Stellar look like in 2026

- **Funding entry point:** Stellar Community Fund (SCF) Build Awards up to **$150K USD in XLM**, milestone-tranche-paid. Three tracks: Integration, Open, Dev Tooling RFPs. Next deadline SCF 44 = June 14, 2026.
- **Tech stack:** Soroban smart contracts (Rust) + Stellar Classic asset rails + **USDC** as the unit of account.
- **Default building blocks:** Lobstr wallet, Coinbase Pay / Stripe / MoneyGram on/off-ramps, Circle/CCTP for cross-chain USDC, Blend Capital for yield, Halborn or Saturna for audits.
- **Verticals being funded:** consumer DeFi (Normal), creator economy (Content DAO), FX/remittance (Rates), wallet SDK (Socket Five), cross-chain DeFi (Paridot), RWA lending (Alula).
- **UX winning patterns:** passkey-based smart wallets, social/email login, chat-native (WhatsApp/Telegram), embedded SDKs — **never seed phrases**.
- **Launch sequence:** SCF apply → build → Halborn audit → mainnet at Demo Day → seed/strategic round announced on stage.
- **GTM wedges:** financial inclusion in Africa/global south, USDC-denominated yield for retail, cross-chain composability with Stellar as a settlement layer.
- **Open white space:** merchant payments, dev tooling (6 RFPs live), agent/M2M payments, B2B SaaS rails, Stellar-native social/games.

## Six projects at a glance

| Project | Vertical | Wedge | Status | Audit |
|---|---|---|---|---|
| **Content DAO** | Creator economy / GTM | Reputation × USDC payouts; AI-matched content pools | 600+ creators live | — |
| **Normal** | Consumer DeFi | 8% APY USDC, <1 min onboarding, 40+ countries | Mainnet Jan 2026, 2K+ users | Halborn |
| **Rates** | FX / remittance | WhatsApp/Telegram-native FX for sub-Saharan Africa | Audited contracts, $1M+ swapped | Saturna |
| **Socket Five** | Wallet infra / SDK | Passkey-based Soroban smart wallets, embedded in any app | Live | — |
| **Paridot** | Cross-chain DeFi | One liquidity pool, any chain, no manual bridging | Launched May 2026 | (10 hackathon wins) |
| **Alula** | RWA lending | 3-layer institutional credit on tokenized RWAs | First pool live | Halborn |

## Recommended reading order

If reading sequentially:
1. Start with `01-stellar-community-fund-overview.md` for institutional context.
2. Then `02-projects-deep-dive.md` for the concrete cohort detail.
3. Then `03-stellar-building-patterns.md` and `04-ecosystem-insights.md` for the synthesis.
4. End with `05-builder-playbook.md` for actionable next steps.

If you only have 10 minutes: read just `04-ecosystem-insights.md` and the TL;DR above.

## Next research questions worth pursuing

Things this video raised but didn't fully answer:

1. What are the **6 live Dev Tooling RFPs** on the SCF handbook right now? (Dive into `communityfund.stellar.org` to enumerate.)
2. What does a **typical Halborn audit cost and timeline** look like for a Soroban project? (For tranche budgeting.)
3. Who are the **top 5 SCF community voters** and what do they prioritize? (For pitch tuning.)
4. What's the **SCF acceptance rate** by track? Headline says ~75/1,000, but the per-track split would inform Track choice.
5. Are there **Stellar-native agentic / x402-style payment** projects in earlier SCF rounds that didn't appear at this Demo Day? (None of these 6 target M2M commerce.)

These are good follow-on ingest targets — start with the SCF handbook, recent SCF round announcements, and Stellar Dev Blog posts.
