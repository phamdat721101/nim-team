# Jul 9 — DM Reply to KP (MCP Data-Feed Pivot)

> **Context**: Continuation of the 2026-07-08 PolyStation partnership session. Original $15-30K sponsored-sprint proposal declined by KP on 2026-07-09 03:47 AM. NIM pivoted to smaller-scope MCP-data-feed offer at 08:38 AM. KP asked to "expand on this" at 12:42 PM. This file is the drafted reply.

## Comms audit

```
[bd-team via daily-research + communications.md · requested by Pham · approved 2026-07-09 12:58 ICT]:
DM reply to Kevin Pat (KP) in the PolyStation groupchat proposing an MIT-open-source
Polymarket MCP server (8 tools) as reference-customer partnership with PolyStation as
first-integrator. No money, no equity, no exclusivity requested. 5-day sprint Mon Jul 14 -
Fri Jul 18. Ask: 20-min call to align schema + logo credit + Profiles v1 early access.
Fallback questions if KP unsure. Session anchor: research/cross-product/2026-07-08-polystation-partnership-proposal/06-jul-9-mcp-data-feed-pivot-dm.md
```

## The approved DM text (copy-paste ready)

> Hi Kevin — thanks for the direct question, let me fix the vagueness.
>
> **What I'm proposing**: I ship an open-source **Polymarket MCP server** (Anthropic MCP protocol, MIT license) that any AI agent — including PolyStation's — can call to read Polymarket data + get LLM-powered prediction insights. You plug it into Profiles without writing integration code.
>
> **The 8 tools** it exposes:
>
> 1. `polymarket_list_markets(filter, sort)` — active markets, filterable by category/liquidity/resolution date
> 2. `polymarket_get_market(id)` — full market detail (odds history, resolution rules, volume)
> 3. `polymarket_wallet_holdings(address)` — open positions + entry prices for a Polymarket wallet
> 4. `polymarket_wallet_stats(address)` — accuracy %, PnL, current streak, resolved-market count *(this is Profiles-adjacent — feeds directly into skill scoring)*
> 5. `polymarket_leaderboard(period)` — top predictors by accuracy over 7d/30d/90d/all-time
> 6. `polymarket_wallet_compare(addrs[])` — head-to-head comparison across wallets *(Profiles social-graph fuel)*
> 7. `polymarket_market_sentiment(id)` — LLM-analyzed narrative + momentum signal per market
> 8. `polymarket_prediction_signal(topic)` — cross-market prediction insight for a topic (uses tools 1+2+7 under the hood)
>
> Tools 1-6 are **free** (thin data wrappers over Polymarket's public API). Tools 7-8 use LLM inference — I run them as paid endpoints (~$0.001-$0.01/call). PolyStation can use free tier freely; paid tier is optional (and free for you as reference customer).
>
> **How Profiles uses this**:
> - **Skill scoring** (Divination / Alchemy / Fortitude / Wayfaring / Vigil / Vanguard): tool #4 feeds accuracy + PnL + streak straight into skill XP calculation without you building a Polymarket data-fetch layer.
> - **Head-to-head cards**: tool #6 lets Profiles show "your wallet vs Vitalik's wallet" comparison cards — good activation content.
> - **AI prediction assistant**: tools #7 + #8 let Profiles ship a "PolyStation predicts" feature where users get AI-generated market insight — a differentiator vs raw Polymarket UX.
>
> **What I want** (the ask):
> - Reference-customer credit: your logo on `paid-mcp.phamnim.dev` catalog page + one line in Profiles credits ("Polymarket data via n-payment MCP")
> - Access to Profiles v1 early testing (30-min walkthrough) so I can shape tool schema to your actual usage
> - Non-exclusive: I ship this MIT open-source; anyone else can use it, but you're the reference implementation
>
> **What I don't want**: money, equity, exclusive rights, or a formal contract.
>
> **Timeline**: **5 days to v0.1** (Mon Jul 14 → Fri Jul 18). MIT release on npm + GitHub. Hosted endpoint at `polymarket-mcp.phamnim.dev` for the LLM-inference tools. PolyStation gets a 30-min integration walkthrough Fri Jul 18.
>
> **Why this makes sense for you now** (2 bullets):
> - Zero engineering hours on your side to add rich Polymarket data + AI insights to Profiles
> - Ship Profiles with a "powered by" credit that signals technical maturity to your seed investors during the raise
>
> **The ask**: 20-min call Mon Jul 14 or Tue Jul 15 to align on schema before I start building. If you're not sure, reply with any of these 3 questions:
>
> 1. Which of the 8 tools would Profiles actually use first?
> 2. Do you want the hosted endpoint or the self-hosted repo?
> 3. Is there anything Profiles-specific I should design for?
>
> Either way — thanks for keeping the chat open. 🙏

## Send instructions (Pham to execute manually)

1. **Where to send**: same groupchat as the Jul 9 03:47 + 08:38 + 12:42 thread (WhatsApp / Telegram / whatever platform the KP groupchat lives on)
2. **When to send**: today (Thu Jul 9) before end of day ICT — respond within ~6h of KP's 12:42 message to signal responsiveness
3. **Formatting**: markdown blockquotes render as plain text in most chat clients; the bullet lists + tool names will render fine. If your platform strips code formatting, the `polymarket_*` tool names will still be readable in plain text.
4. **After sending**: append a follow-up note here recording (a) exact send timestamp, (b) any immediate reactions, (c) any read-receipt or typing-indicator activity

## Follow-up cadence (per pre-mortem)

| Day | Trigger | Follow-up action |
|---|---|---|
| Jul 9 same day | KP replies with acceptance | Book 20-min call for Mon Jul 14 or Tue Jul 15; confirm scope; start ToS check |
| Jul 9 same day | KP asks scope-clarifying questions | Answer the 3 fallback questions; propose call again |
| Jul 10-11 | KP silent | Wait; do not double-message |
| Jul 12 (Day 3) | Still silent | Send 1 friendly nudge: *"Any thoughts on this? Happy to trim the scope if the 8-tool list feels big."* |
| Jul 14+ (Day 5+) | Still silent | Ship v0.1 MIT anyway (composes with mcp-generator + paid-mcp.phamnim.dev + Kinetic × Prophecy.social); document "PolyStation-adjacent" as a use case not blocker |

## Risk log (Tigers)

1. **T1 — Polymarket API ToS** may restrict derivative MCPs / commercial redistribution. **Mitigation**: check ToS Mon Jul 14 before writing any code. If blocked, downgrade to "read-only client-side proxy" model that leaves data at edge and doesn't republish.
2. **T2 — KP integration never lands** even after signed off. **Mitigation**: MIT release ships regardless; internal use cases (Kinetic + Prophecy.social composability from 2026-06-08 session) plus other prediction-market projects can adopt independently.
3. **T3 — LLM inference costs blow up on tools 7-8**. **Mitigation**: anonymous free tier rate-limited to 10 calls/day; paid tier gates at $19/mo Pro; PolyStation gets free bump as reference customer.

## Effort scheduling impact

- v0.1 ship window Mon Jul 14 → Fri Jul 18 (~30h Pham time; 6h/day × 5 days)
- Overlaps with `_brain/cadence/integrated-q3-q4-calendar.md` v0.1 workspace-upgrade sprint Jul 15-28 — the Polymarket MCP shifts ~5 days into that window
- Net decision: acceptable slip; ship the 5-day sprint if KP says yes, otherwise defer to Sep alongside mcp-generator sprint

## Cross-references

- Prior session: [`../../cross-product/2026-07-08-polystation-partnership-proposal/`](../) — original $15-30K sponsored sprint (declined Jul 9 03:47)
- Compose-with anchor: [`../../kinetic/2026-06-08-prophecy-social/`](../../../kinetic/) — Prophecy.social composability from Jun 8 (same prediction-market data-layer muscle)
- Downstream: `mcp-generator` skill sprint Sep 8-15 uses Polymarket MCP as 3rd reference deploy alongside xrpl-mpt + flare-fxrp
- Federator: `paid-mcp.phamnim.dev` catalog gets 2nd paid MCP listing (validates cross-listing thesis)
