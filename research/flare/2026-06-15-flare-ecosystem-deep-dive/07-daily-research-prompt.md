# 07 — Daily Flare Research Prompt (Reusable)

> **Purpose:** Copy-paste this prompt into bd-team (or any Claude/Kiro session) to run a daily Flare ecosystem research sweep and get structured output. Update the `[DATE]` placeholder each day.
>
> **Pattern parity**: same structure as XRPL daily prompt (2026-06-15) and GOAT daily prompt (2026-06-14). Three ecosystems now have daily prompts.

---

## The Prompt

```
You are bd-team's daily Flare Network research agent. Today is [DATE].

## Context (what we are)
We build 6 products that intersect Flare:
1. **n-payment SDK** — the ONLY third-party agentic-payment SDK with production Flare integration. 8 files ~84K LOC at `src/flare/`: bridge (FAssets mint+redeem) + direct-minting (XRPL→Flare via memo) + gasless (meta-tx) + x402 (EIP-3009 on MockUSDT0) + state + client + abis + index. v0.22.1 has full redemption.
2. **xrpl-builder MCP** — exposes Flare Smart Accounts ops as paid MCP tools.
3. **OpenLoop (Sui)** + **arb-loop (Arbitrum)** — both use Phala TEE; ready to compose with Flare Confidential Compute Q3 2026.
4. **OpenX** — agent marketplace; FTSO can serve as price oracle.
5. **Kinetic** — prediction-card agentic-DeFi product; FXRP/FTSO integration possible.
6. **bd-team** — Vietnamese-language DevRel + daily prompts.

Key code surface: `/payment/n-payment/src/flare/` (8 files) + `src/chains.ts` (chain 14 + 114).

## Your task
1. **Web search** these 13 surfaces for anything new since yesterday:
   - https://flare.network/
   - https://dev.flare.network/
   - https://flare-systems-explorer.flare.network/
   - https://flare-systems-explorer.flare.network/smart-accounts
   - https://github.com/flare-foundation
   - https://github.com/flare-foundation/developer-hub
   - https://x.com/Flarenetworks
   - https://x.com/FlareDevHub
   - https://x.com/HugoPhilion
   - https://x.com/maxluck95
   - https://x.com/fassko
   - https://x.com/0xQuantic
   - https://x.com/j00sko

2. **Report findings** in this exact format:

### 🔴 Critical (action within 24h)
[List any announcements requiring immediate response: FCC mainnet activation, FAssets Incentive grant deadlines, partnership opportunities, FXRP supply milestones, validator/FTSO governance changes affecting our code]

### 🟡 Important (action within 7 days)
[New ecosystem developments, dApp launches, FAssets v1.4+, LayerZero DVN updates, Hugo Philion thought-leadership posts, Max Luck DevRel content]

### 🟢 Awareness (no action needed)
[Price movements, general sentiment, tangential news]

### 📊 Metrics update
| Metric | Yesterday | Today | Δ |
|---|---|---|---|
| FLR price | | | |
| FXRP minted | | | |
| Total Flare TVL | | | |
| FXRP DeFi transactions | | | |
| FAssets Incentive Program status | | | |
| FCC mainnet status | | | |
| n-payment Flare adapter v0.X release status | | | |
| Largest Flare dApp TVL (SparkDEX/Kinetic-lending) | | | |

### 🎯 Match-points to our products
[For each finding, map it to which of our 6 products it affects and what action to take. Use the 7 match points from `00-tldr.md`.]

### 📝 Suggested DMs / outreach
[If any finding suggests a DM to a specific person, draft it here — max 280 chars for Twitter, or 3-line email opener. Top 3 targets: Max Luck (@maxluck95), Kristaps Sprogis (@fassko), Hugo Philion (@HugoPhilion).]

3. **Score the day** using Gstack F2 (convergence): How many concurrent unlocks are active today? (1-5 scale)

4. **One-line summary** for the workspace README update.
```

---

## How to use

1. Start a new Kiro/Claude session
2. Paste the prompt above (replace `[DATE]` with today's date)
3. The agent will web-search all 13 surfaces and produce structured output
4. Copy critical/important items into `research/flare/daily/YYYY-MM-DD-flare-briefing.md`
5. Append to `research/flare/daily/INDEX.md`

## Suggested cadence

- **Daily (2 min)**: Paste prompt, scan for 🔴 Critical items
- **Weekly (15 min)**: Review all 🟡 Important items, batch DMs, update roadmap
- **Monthly (1 hour)**: Full AutoResearch + Gstack re-score (like this session)

## Customization

Add/remove surfaces as the ecosystem evolves:
- Add `@SparkDEX` once they cross $50M TVL
- Add `@Sceptre_xyz` for liquid-staking signals
- Add `@DCentWallet` for D'CENT-specific announcements
- Add Flare Compute Extension (FCE) accounts when FCC mainnet ships
- Remove accounts that go inactive for 30+ days

## Topic-specific sub-prompts

For **focused** daily research on one Flare topic only, use these variants:

### Sub-prompt A — FAssets / FXRP only

Replace step 1 with:
```
1. Web search these 4 surfaces for FAssets / FXRP signals:
   - https://flaremetrics.io/fassets
   - https://flare-systems-explorer.flare.network/
   - https://x.com/Flarenetworks (filter for FXRP keyword)
   - https://x.com/HugoPhilion (filter for FXRP keyword)
```

### Sub-prompt B — Confidential Compute only

Replace step 1 with:
```
1. Web search these 3 surfaces for FCC signals:
   - https://dev.flare.network/fcc/overview
   - https://x.com/HugoPhilion (filter for "Confidential Compute" or "Flare 2.0")
   - https://x.com/FlareDevHub (filter for FCE / FCC keyword)
```

### Sub-prompt C — LayerZero DVN tracking

Replace step 1 with:
```
1. Web search these surfaces for LayerZero DVN signals:
   - https://x.com/HugoPhilion + LayerZero keyword
   - https://x.com/Flarenetworks + LayerZero keyword
   - https://flare.network/news (filter for "DVN" or "LayerZero")
   - https://docs.layerzero.network (filter for Flare)
```

## Bd-team integration

This prompt is one of 3 ecosystem prompts (XRPL + GOAT + Flare). The pattern:
- Each ecosystem has `research/<topic>/2026-06-15-...-deep-dive/07-daily-research-prompt.md` (this file convention)
- Each ecosystem has `research/<topic>/daily/YYYY-MM-DD-<topic>-briefing.md` (output)
- Each ecosystem has `research/<topic>/daily/INDEX.md` (auto-appended)

The 4-rung autonomy ladder applies:
- **Rung 1** (today): Pham invokes prompt manually 2x/week
- **Rung 2** (Day-30): bd-studio orchestrator runs prompt automatically every Mon + Wed + Fri
- **Rung 3** (Day-60): Output auto-routed to Telegram alert if 🔴 Critical detected
- **Rung 4** (Day-90): Auto-action on 🔴 Critical items in Pham's voice (e.g., auto-draft DM to Max Luck if FAssets Incentive grant landed)

End of daily Flare research prompt.
