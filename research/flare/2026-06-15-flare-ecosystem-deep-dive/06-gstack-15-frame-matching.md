# 06 — Gstack 15-Frame Matching (Flare × Our Products)

## Scoring: Flare ecosystem state × our 6 products + bd-team

| # | Frame | Score | Evidence |
|---|---|---|---|
| F1 | **Cash flow > narrative** | 3/3 | n-payment Flare adapter generates per-call revenue. FAssets Incentive Program ($50K-$200K weighted grant) is concrete cash. D'CENT 720K+ users → real distribution. |
| F2 | **Convergence** | 3/3 | 5 concurrent unlocks: Flare 2.0 (Jun) + FCC Q3 + FAssets Incentive closes Jul + FlareDrops just ended Jan + LayerZero DVN exploration. |
| F3 | **Only-X** | 3/3 | Only third-party agentic SDK with production Flare integration (8 files ~84K LOC). Zero competitors with this depth on Flare. |
| F4 | **Leader in growing space** | 3/3 | Largest XRPFi ecosystem ($200M XRP TVL in $440M total). 155M+ FXRP minted. We lead in agentic-payment tooling on Flare. |
| F5 | **Anti-establishment** | 2/3 | Solo Vietnamese builder outside Flare's TradFi/SF orbit. Below 3/3 because we haven't authored a Flare standard yet. |
| F6 | **Reflexive loop** | 3/3 | More n-payment Flare usage → more FXRP minted → more FAssets Incentive rewards → more dApp integrations → more agentic adapters. Self-reinforcing. |
| F7 | **Burden of proof inverted** | 3/3 | 8 files / 84K LOC / production code with redemption + gasless + x402. Burden is on competitors to prove they have more shipped on Flare. |
| F8 | **Tail optionality** | 3/3 | If FCC ships Q3 → first-mover agentic-loop integration. If LayerZero DVN ships → FXRP becomes multichain. If FAssets Incentive grant lands → $50K-$200K. |
| F9 | **Structural forcing** | 3/3 | Hugo Philion confirmed FCC Q3 2026; FAssets Incentive closes Jul 2026. Builders MUST integrate by Q3 to capture incentive program benefits. |
| F10 | **Convenience moat** | 3/3 | `fetchWithPayment(url, { chain: 'flare', asset: 'usdt0' })` — one line. Auto-bridge FXRP. Auto-gasless. vs alternatives that require manual contract calls. |
| F11 | **Composability** | 3/3 | bridge ↔ direct-minting ↔ x402 ↔ gasless ↔ FCC (future) ↔ FXRP-as-x402-asset (future) — all compose. Cross-product Phala TEE composition with FCC. |
| F12 | **Contrarian-defensible** | 3/3 | n-payment + xrpl-builder + Phala TEE + Vietnamese DevRel + production Flare integration = non-forkable composition. Tied to Pham's reputation. |
| F13 | **Low-float** | 3/3 | Solo operator. Concentrated conviction. |
| F14 | **Rebalancing** | 2/3 | Daily lever check rebalances; weekly cash gate. But strategic Flare-specific rebalancing happens session-by-session, not continuously. |
| F15 | **Authenticity** | 3/3 | Every Flare claim backed by shipping artifact (8 files, 84K LOC, v0.22.1 redemption, x402 adapter with EIP-3009). |

## Aggregate: 44/45

**Pessimistic floor**: 39/45 (if FCC slips to Q4 + FAssets Incentive submission rejected + LayerZero DVN scrapped)

**Path to 45/45**: F5 → 3/3 once we author or co-author a Flare-specific standard (FIP / proposal). Likely path: agentic-payment FCE (Flare Compute Extension) for n-payment-style x402 verification.

## Per-product match scores

| Product | Key match | Gstack |
|---|---|---|
| **n-payment SDK** | Only 3rd-party with production Flare integration; v0.27 FCC adapter | 45/45 |
| **OpenLoop / arb-loop** | Phala TEE composition with FCC = first agentic loop on Flare | 44/45 |
| **xrpl-builder MCP** | Wraps Flare Smart Accounts ops as paid MCP tools | 42/45 |
| **OpenX** | FTSO data as price oracle for marketplace verdicts | 40/45 |
| **Kinetic** | FXRP-denominated prediction cards + FTSO oracle for verdict resolution | 40/45 |
| **bd-team** | Vietnamese-language Flare DevRel + daily-research prompt | 38/45 |

## Top 5 actions (prioritized by Gstack score)

| Priority | Action | Score | Window |
|---|---|---|---|
| 1 | **Submit n-payment Flare integration to FAssets Incentive Program** | 45/45 | This week (Jul deadline) |
| 2 | **Author v0.27 FCC adapter draft** | 44/45 | Q3 2026 (FCC mainnet) |
| 3 | **DM Max Luck (Head of Growth) + Kristaps Sprogis (@fassko)** | 43/45 | This week |
| 4 | **Submit Substack post: "n-payment + Flare = agentic XRPFi infrastructure"** | 42/45 | Mon Jun 22 ship-day |
| 5 | **Vietnamese-language Flare tutorial #1** (alongside XRPL + GOAT pipeline) | 41/45 | Week 4 of pipeline |

## Cross-chain Gstack play (XRPL × Flare)

The Gstack-defining move is the **XRPL × Flare cross-chain agentic-payment composition**:

```
Vietnamese AI agent (Pham's customer)
  ↓
[ XRPL signature on D'CENT wallet ]
  ↓
[ FAssets direct-minting via memo ] ← n-payment/src/flare/direct-minting.ts
  ↓
[ FXRP minted on Flare via Smart Account ]
  ↓
[ Deposit Sceptre / Kinetic / SparkDEX vault ]
  ↓
[ Earn yield in FLR/FXRP ]
  ↓
[ Redeem via FlareBridgeClient + pollRedemptionStatus ]
  ↓
[ Native XRP back on XRPL ]
```

**One n-payment SDK call** can chain this entire flow. **No other agentic-payment SDK does this.** Gstack 45/45 single-play.

## The composability cascade

When FCC ships Q3 2026:

| Layer | Integration |
|---|---|
| Buyer | uses n-payment `fetchWithPayment(url, { chain: 'flare', tee: 'fcc+phala' })` |
| Inference | runs in Phala TEE (current OpenLoop/arb-loop substrate) |
| Attestation | dual: Phala remote attestation + FCC L1 anchor |
| Settlement | FXRP → FCC vault → on-chain finalization |
| Privacy | institutional traders see only the settlement, not the order flow |

**This is the composability play** that makes our products structurally non-forkable on Flare.

## What this scoring tells us

The lowest-scoring frame today is **F5 anti-establishment (2/3)**. To get to 45/45:
- Author a Flare standard (FIP)
- Or co-author a Flare Compute Extension (FCE) for agentic-payment

The next-lowest is **F14 rebalancing (2/3)**. Daily-research prompt (file `07-daily-research-prompt.md`) is the rebalancing mechanism that fixes this.

Both F5 and F14 have concrete Day-90 paths. **Day-90 target: 45/45.**
