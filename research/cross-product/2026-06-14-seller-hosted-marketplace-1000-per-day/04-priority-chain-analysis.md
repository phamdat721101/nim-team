# 04 · Priority chain analysis — XRPL+Flare / GOAT+Initia / Arbitrum+Sui

> User-locked priority. This file justifies the ranking and assigns each chain pair a specific role + cash line + 30-day move.

## A · Top-1: XRPL + Flare

### Why XRPL

| Driver | Detail | Source |
|---|---|---|
| Institutional anchor | RLUSD weekly net inflow $275M; 3 spot XRP ETFs $1.9B AUM in <30 days; SBI ¥10B blockchain bond Feb 2026; Yoshitaka Kitao Ripple board | 2026-06-13 XRPL APAC session |
| Empty Vietnamese ambassador slot | XRPL SEA exists, XRPL Japan + Korea + Singapore have ambassadors; Vietnamese-language XRPL ambassador slot is empty; we have 3 Substack guides + OverGuild HCMC + Cardano VN audience | 2026-06-13 XRPL APAC + 2026-06-09 XRPFi DevRel |
| Top single-play in workspace | MPT v0.26 P4 demo earns 45/45 Gstack — ties OpenLoop + Venice + arb-loop heavy as workspace top | 2026-06-12 MPT session |
| Ecosystem unlocks aligned | XLS-547 AMM v2 (4 pluggable curves), XLS-65 vault shares ARE XLS-33 MPTs, XLS-85 Token Escrow live Nov 2025, XLS-96 Confidential MPT in dev | 2026-06-08 + 2026-06-12 sessions |
| Active grant capital | Wave 9 Grants ($25-200K open), Tenity XRPL Accelerator $200K × cohort × 2/year, Hong Kong HFIP just opened Jun 8 2026 | 2026-06-13 XRPL APAC |
| Hackathon in 1 week | **XRPL Japan Community Day Jun 21 2026 ($10K demo prize)** | 2026-06-13 XRPL APAC |
| n-payment XRPL surface shipped | 9 files + ~41K LOC (`client + wallet + connection + payments + swap + treasury + vault + oracle + utils`); 36 npm versions; ~765 weekly downloads | 2026-06-11 XRPL pipeline |
| Authored standard | XLS-x402-on-XRPL drafted in 2026-06-11 session (44/45 Gstack) — first canonical XLS for agentic paid-tool envelope | 2026-06-11 Tequ playbook session |

### Why Flare

| Driver | Detail | Source |
|---|---|---|
| FAssets bridge | FXRP wraps XRP into ERC-20 → composable with arb-mem Solidity contracts | n-payment `src/flare/` 8 files |
| First-mover MCP gap | Zero operational Flare MCP in the ecosystem (only docs-MCP at dev.flare.network); we ship `flare-fxrp.phamnim.dev/mcp` first | 2026-06-12 mcp-generator |
| Direct minting | Flare native FAssets direct-minting bypasses bridge fees on XRP/BTC/DOGE | n-payment `src/flare/direct-minting.ts` |
| Active grant capital | Flare Foundation grant ~$25-50K | 2026-06-12 mcp-generator |
| n-payment Flare surface shipped | 8 files (bridge + direct-minting + gasless + x402 + state + client + abis) | n-payment v0.20+ |

### What we ship to monetize this pair

1. **Mon Jun 16 — Lighthouse seller demo:** wrap a sample XRPL agent (e.g., "RLUSD payment helper that quotes cross-currency rate via XLS-547 AMM v2") in `@phamnim/web3-webmcp`, deploy at `xrpl-helper.phamnim.dev/mcp`, register on arb-mem marketplace as `verification_tier='basic'`, list on portal.
2. **Wed Jun 18 — XRPL Japan Community Day demo build:** translator-agent + XRPL Anchor demo, 60-second flow, ready for Sat Jun 21 demo. **$10K prize achievable.**
3. **Fri Jun 20 — Wave 9 alpha submission** for $25-50K combined `web3-webmcp` + `arb-mem seller-hosted catalog` + `XLS-x402-on-XRPL` reference impl. Filed under XRPL Grants community-led initiative track.
4. **Mon Jun 23 — Tenity Cohort VIII application** (~4h, $200K full grant) — pitch deck reuses 2026-06-04 OpenX YC v2 + 2026-06-13 XRPL APAC personnel graph.
5. **Tue Jun 24 — Flare Foundation grant draft** for `flare-fxrp.phamnim.dev/mcp` first-operational-Flare-MCP claim + `web3-webmcp` Flare adapter showcase.
6. **Wed Jun 25 — DM [contact removed] (XRPL SEA Vietnam) + [contact removed] + [contact removed]** with a 15-min Loom of the seller-hosted XRPL flow + Silver-tier $50/mo signup link.

### XRPL+Flare cash trajectory (30-day)

| Day | Source | Amount | Probability | Weighted |
|---|---|---|---|---|
| 21 | XRPL Japan Community Day demo prize | $10 000 | 30% | $3 000 |
| 30 | 3 Vietnamese sellers @ $50/mo Silver tier signed | $150/mo | 50% | $75/mo |
| 30 | Wave 9 alpha disbursement (partial first tranche) | $5-10K | 30% | $1 500-3 000 |
| 60 | Tenity Cohort VIII admission decision | $200K | 15% | $30 000 |
| 60 | Flare Foundation grant decision | $25K | 30% | $7 500 |
| 90 | Wave 9 full disbursement (if approved) | $50-100K | 50% (post-alpha) | $25 000-50 000 |

**Top-1 30-day weighted cash floor: $4 575 + $75/mo MRR**.
**Top-1 90-day weighted cash floor: $67 075 + $75-250/mo MRR.**

## B · Top-2: GOAT + Initia

### Why GOAT

| Driver | Detail | Source |
|---|---|---|
| BTC LP yield | `agent-payment` skill ships `lend.deposit/borrow/repay` for BTC-native lending | `payment-skill` |
| Self-funding agent loop | BTC yield → repay agent's USDC bills → continue paying for compute | n-payment v0.23 pattern |
| Active grant capital | GOAT Network grants TBD; partner-discovery DMs queued | n-payment v0.23 brief |
| n-payment GOAT surface | Lending tools shipped in `agent-payment` skill | `payment-skill` |

### Why Initia

| Driver | Detail | Source |
|---|---|---|
| iUSD self-funding | 1:1 backed by AUSD (LayerZero from Eth/Arbitrum), reserves managed by VanEck + State Street, **yield flows back to ecosystem (Echelon, Cabal, InitiaDEX)** | 2026-06-07 v0.23 thesis |
| Net negative cost | Net cost of 1000 API calls over 42 days = **$0.05 NEGATIVE** (agent operates at profit) | 2026-06-07 v0.23 |
| Active grant capital | Initia Foundation grant $100K + LayerZero Mosaic $25K + Cabal/Echelon partner DMs | 2026-06-07 v0.23 |
| Cosmos-SDK first-class | First agentic SDK on Cosmos-SDK; new ProtocolType `cosmos-msgsend` | 2026-06-07 v0.23 |
| Initia appchain dev skill | `~/.kiro/skills/initia-appchain-dev/SKILL.md` already shipped; agent can build Initia apps | per skills index |

### What we ship to monetize this pair

1. **Wed Jun 25 — `agent-payment` skill GOAT BTC-LP demo** wrapped in `@phamnim/web3-webmcp`, deployed at `goat-lp.phamnim.dev/mcp`, registered on arb-mem.
2. **Thu Jun 26 — Initia Foundation grant draft + 6 PRDs from v0.23 brief** ($100K weighted at 50%).
3. **Fri Jun 27 — Cabal + Echelon + Agora outreach DMs** with the iUSD self-funding agent demo as the lighthouse use case.
4. **Mon Jun 30 — `iUSD-agent.phamnim.dev/mcp` deployed** — the world's first agentic SDK on Cosmos-SDK shipping a self-funding agent loop.

### GOAT+Initia cash trajectory (30-day)

| Day | Source | Amount | Probability | Weighted |
|---|---|---|---|---|
| 30 | Initia Foundation grant decision (alpha) | $25K | 40% | $10 000 |
| 30 | 1 Cosmos-SDK seller paying $50/mo Silver | $50/mo | 30% | $15/mo |
| 60 | LayerZero Mosaic grant decision | $25K | 30% | $7 500 |
| 90 | Initia Foundation grant full disbursement | $100K | 50% | $50 000 |

**Top-2 30-day weighted cash floor: $10 015 + $15/mo MRR.**

## C · Top-3: Arbitrum + Sui

### Why Arbitrum

| Driver | Detail | Source |
|---|---|---|
| arb-mem already shipped on Arbitrum Sepolia | 49 surfaces, 7 arbloop contracts, gasless onboarding via PRD-19 relayer | 2026-06-10 PRD-19 |
| Fhenix CoFHE on Arbitrum | The privacy primitive for FHE-wrapped key custody; uniquely non-forkable (<5 teams in production) | 2026-06-12 arb-loop v0.0 |
| Active grant capital | Arbitrum Foundation grant $25-30K | 2026-06-12 arb-loop |
| EVM ecosystem | Bridges to Optimism + Base + Ethereum mainnet; AgentCash + BlockRun + x402scan are all EVM-first | various |

### Why Sui

| Driver | Detail | Source |
|---|---|---|
| fhe-ai-context already shipped | Sister monorepo to arb-mem; just migrated to Supabase Jun 14 | source-code recon |
| Walrus + Seal + MemWal + Atoma + PTB + Mysticeti = 6 native primitives | Sub-cent gas portable-memory substrate; only stack composing all 6 | 2026-06-12 portable memory session |
| Sui Overflow 2026 Walrus track | Jun 21 deadline, $70K pool | 2026-06-01 Sui Overflow gap analysis |
| OpenLoop v0.1 PRD ready | 6 Sui Move modules drafted, sprint Jul 1-30 | 2026-06-11 OpenLoop |

### What ships in this priority slot

The marketplace platform itself. **This is the foundation, not the cash priority.** Move 5%-take revenue from buyer flows lives here. Move all marketing for "the marketplace" to live here too.

### Arbitrum+Sui cash trajectory (30-day)

| Day | Source | Amount | Probability | Weighted |
|---|---|---|---|---|
| 30 | 5%-take from buyer x402 calls (assume 1000 calls/day × $1 avg) | $50/day = $1 500/mo | 20% (depends on buyer adoption) | $300/mo |
| 60 | Arbitrum Foundation grant decision | $25K | 30% | $7 500 |
| 90 | Sui Overflow Walrus track win (post-Jun 21 deadline) | $10K | 30% | $3 000 |
| 90 | 50 active Silver sellers × $50/mo (the marketplace tier itself) | $2 500/mo MRR | 30% | $750/mo |

**Top-3 30-day weighted cash floor: $300/mo MRR.**

## D · Combined cash trajectory (all 3 chain pairs stacked)

| Day | Cumulative cash floor (weighted) | Cumulative MRR (weighted) |
|---|---|---|
| 30 | $14 590 | $390/mo |
| 60 | $24 590 + $14 750 ride-along (Tenity + Mosaic) | $1 050/mo |
| 90 | $77 090 + $25-50K Wave 9 + $50K Initia + $7 500 Arbitrum + $3 000 Sui | $5 000/mo + $25K Wave 9 + $50K Initia |

**Day-30 honest cash floor: ~$15K weighted across all three chain pairs. Plus ~$390/mo MRR.**

This is **closer to $500/day than $1000/day** at Day-30 — but the path to $1000/day = $30K MRR is visible at Day-90 if Wave 9 + Initia + 100+ sellers all materialize. The 30-day action list ([`08-30-day-action-list.md`](./08-30-day-action-list.md)) optimizes for the higher end of these probability curves.

## E · The chain-rail priority encoded into the seller wizard

When a seller clicks "Onboard" on `arb-mem`, the new wizard shows the rails in this exact order (Mon Jun 16 ship target):

```
Step 3 — Pick your settlement rail:
  ⚡ XRPL — RLUSD, sub-cent fees, MPT-aware [PRIORITY]
  ⚡ Flare — USDC.e, FXRP wraps, EVM compatible [PRIORITY]
  ----
  🟠 GOAT — BTC LP yield, self-funding agent loops
  🟠 Initia — iUSD, Cosmos-SDK first-class
  ----
  🔵 Arbitrum — USDC, x402, Fhenix CoFHE privacy
  🔵 Sui — USDC, PTB, Walrus + MemWal portable memory
  ----
  Other (Base, Solana, Ethereum, Celo, Stellar) [FOLD]
```

The default-selected rail is XRPL — the visual hierarchy enforces the priority and shapes seller onboarding decisions toward our top-1 cash line.
