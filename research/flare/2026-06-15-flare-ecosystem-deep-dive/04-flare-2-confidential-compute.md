# 04 — Flare 2.0 + Confidential Compute (Q3 2026)

## What "Flare 2.0" means

Flare 2.0 is the **packaged narrative** for the network's next phase: post-FlareDrops, post-FAssets-launch, with Confidential Compute (FCC) as the architectural unlock for institutional DeFi.

Three layers:

1. **Confidential Compute** — TEE-based compute infrastructure for private institutional transactions
2. **Modular DeFi** — FAssets v1.3+ as the asset layer (FXRP / FBTC / FDOGE) compatible with existing dApps
3. **Cross-chain expansion** — LayerZero DVN exploration to extend FAssets beyond XRPL

## Confidential Compute (FCC) — the architectural detail

**Definition** (per dev.flare.network/fcc/overview):

> *"FCC provides infrastructure for building custom, secure TEE integrations through a system of Flare Compute Extensions (FCE); useful for dealing with private data."*

**Components**:
- **TEE substrate** — Trusted Execution Environments (Intel SGX or AMD SEV-class hardware)
- **Flare Compute Extensions (FCE)** — composable extensions for specific computation patterns
- **Attestation** — verifiable proofs that computation ran inside a genuine TEE
- **Bridge to public smart contracts** — output committed to Flare L1 via standard transactions

**Use case (per Hugo Philion)**:

> *"A system that allows institutions to trade and lend using XRP-backed assets without exposing their activity to the public."*

The headline use case is **private compliant DEXs for XRPL RWAs**. Institutions trade tokenized treasuries, bonds, real estate via FXRP on Flare DEXs, but their order flow + positions stay private until settlement.

## Why this matters for our products

### OpenLoop + arb-loop already use Phala TEE

Both products use Phala Confidential AI Cloud as the default inference backend:
- **OpenLoop** (Sui-native): Atoma + Phala + Venice + Bedrock
- **arb-loop** (Arbitrum): Phala (default) + Bedrock + Venice + others

Phala provides the **same TEE primitive** Flare uses. This means:

| What we already have | What FCC adds |
|---|---|
| Phala TEE attestation for AI inference | FCC attestation for L1-anchored compute |
| Off-chain TEE proof | On-chain Flare-anchored proof |
| Sui Move object / EAS attestation | FCC attestation natively on Flare L1 |

**The integration**: an OpenLoop/arb-loop iteration that needs to settle on Flare can use FCC as the on-chain attestation surface. Same TEE provider; Flare-native verification.

### "First-and-only" claim possible

When FCC ships Q3 2026, we can ship:

> **The first agentic-loop product whose iterations are TEE-attested via Phala AND finalized via Flare Confidential Compute on EVM**.

No other team has both Phala TEE composition AND production Flare integration AND agentic-loop primitive. We do.

## FCC integration paths for our SDK

### Path A — n-payment v0.27 FCC adapter (recommended)

- New file `src/flare/fcc.ts` (~600 LOC)
- Reads FCC attestation from Flare L1
- Verifies TEE proof matches Phala TEE proof from prior agentic call
- Attaches dual-attestation header `X-Payment-Attestation: phala+fcc`
- Used by paid MCP servers serving Flare-targeted requests

### Path B — OpenLoop v0.2 / arb-loop v0.2 FCC settlement

- Loop iterations finalize on Flare (instead of pure Sui / pure Arbitrum)
- IterationReceipt object carries FCC attestation
- Buyer can verify TEE proof end-to-end on Flare Systems Explorer

### Path C — Kinetic prediction-card resolution via FCC

- Verdict resolution runs in TEE (Phala)
- Resolution attestation finalized on FCC (Flare L1)
- BTC/XRP-denominated cards settled via FXRP

## FCC vs Chainlink Confidential Compute

| | Flare FCC | Chainlink CC |
|---|---|---|
| Launched | Q3 2026 (planned) | Late 2025 |
| Substrate | Flare L1 + FCEs | Chainlink CCIP + LINK |
| Privacy guarantee | TEE attestation on Flare | TEE attestation on multiple chains |
| Native asset | FLR | LINK |
| Cross-chain story | LayerZero DVN (exploring) | CCIP (live) |
| Audience focus | XRPL RWA institutions | Generic enterprise contracts |

**Differentiator**: FCC is XRPL-native via FAssets. For RWA tokenization on XRPL specifically, FCC has direct rails (FXRP, FBTC, FDOGE) where Chainlink doesn't.

## Competitive risk

If we wait too long on FCC integration:
- Sentora, Hex Trust, or another institutional partner ships first
- Flare Foundation may pick that as the canonical reference, leaving us as "compatible third-party"

**Mitigation**: ship FCC reference integration as v0.27 the week FCC mainnet activates. Pre-position with Hugo Philion + Max Luck DMs in July 2026.

## Q3 2026 sprint window for our v0.27 FCC integration

Tentative window: **Sep 1-7, 2026** (after arb-loop main sprint Aug 30 + n-payment v0.26 MPT Sep 7 + before mcp-generator Sep 8-15). 6 days of evening blocks ≈ 30 hours total.

Deliverables:
1. `src/flare/fcc.ts` adapter (~6h)
2. FCC attestation verification helper (~4h)
3. n-payment paid-MCP gateway aware of FCC (~6h)
4. Reference deployment (~6h)
5. Documentation + Vietnamese tutorial (~4h)
6. Submission to Flare Foundation (~2h)
7. Substack post + DM rollout (~2h)

If FCC mainnet slips past Sep, slot v0.27 deeper into Q4 2026.

## What success looks like

By Day 90 (mid-Sep 2026):
- v0.27 ships FCC adapter
- Substack #N publishes deep-dive
- Vietnamese tutorial #M added to pipeline
- Flare Foundation acknowledges (likely retweet from `@FlareDevHub`)
- 1+ enterprise pilot conversation triggered
- Submission to FAssets Incentive Program (if window still open) or successor program
