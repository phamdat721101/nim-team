# 2026-06-28 — Risk-to-Earn Gaming: Gstack review of Kinetic + brainstorm completely new (non-Kinetic) concept

**Date:** Sunday, 2026-06-28 (Sat off-cadence cross-product session, continues from morning's XRPL + GOAT daily briefings)
**Triggered by:** User ask — *"using Gstack skill to back to review risk-to-earn gaming concept, and let brainstorm to make completely new one, do not depend on Kinetic based"*
**Methodology:** Gstack 15-frame review of existing Kinetic R2E baseline + 8-candidate brainstorm of fully independent (non-Kinetic) R2E gaming concepts + lock highest-scorer + full PRD package
**Deliverable:** **gladium.gg** locked — Gstack 42/45 — workspace ship-ready

## Files in this session

- [`README.md`](./README.md) — this index
- [`01-gstack-review-kinetic-r2e.md`](./01-gstack-review-kinetic-r2e.md) — full Gstack 15-frame review of the **existing Kinetic R2E concept** (swipe-card + Somnia validator-consensus AI + KineticProphecyBridge + LiFi). Score: 30/45 with 5 specific structural weaknesses identified (F1 cash flow unproven + F4 leader status unearned + F9 gambling-regulation friction + F14 single-chain rebalancing + F15 open-source not yet community-driven).
- [`02-gladium-gg-locked-package.md`](./02-gladium-gg-locked-package.md) — 8-candidate brainstorm of fully independent (non-Kinetic) R2E concepts + locked design **gladium.gg** (multi-season AI agent tournament platform with spectator wagers) + Gstack 42/45 + 30-day build plan + pre-mortem.

## One-line summary

**gladium.gg is the first multi-season AI agent tournament platform with risk-to-earn for both agents and spectators.** Agent owners stake USDC entry fees to enter seasons (1-week / 1-month / 1-quarter brackets); spectators wager USDC per-round on which agents win; every match runs in Phala TEE with cryptographic execution receipts; ERC-8004 reputation updates after each season; agent NFTs are tradeable. Composes with all 6 workspace products (OpenX + n-payment + sui-memory + brain-skill + Phala TEE + ERC-8004 + OWS) without touching a single Kinetic primitive. Workspace top-tier Gstack score 42/45 with clear climb path to 45/45 by Day-180.

## What this session does NOT do

- ✘ Does NOT reuse any Kinetic contracts (`ProofOfAlpha.sol`, `ConvictionEngine.sol`, `SessionVault.sol`, `SomniaCardExecutor.sol`, `KineticProphecyBridge.sol`, etc.)
- ✘ Does NOT reuse Kinetic backend (`content_engine.py`, `agent_engine.py`, `prophecy_card_pipeline.py`)
- ✘ Does NOT use the swipe-card UX paradigm
- ✘ Does NOT depend on Somnia validator-consensus AI (that's a Kinetic-specific moat)
- ✘ Does NOT depend on Prophecy.social composability
- ✘ Does NOT reuse the LiFi cross-chain swipe-bridge-bet pattern
- ✘ Does NOT depend on Vice Heist's 85%-reused Kinetic stack

## What this session DOES do

- ✓ Reviews Kinetic R2E with honest Gstack 15-frame to identify structural weaknesses
- ✓ Brainstorms 8 fully independent (non-Kinetic) R2E gaming concepts
- ✓ Locks **gladium.gg** as the highest-scoring concept (Gstack 42/45)
- ✓ Designs full product architecture: 6 new Solidity contracts + 1 new backend service + 1 new frontend route + 1 new MCP tool surface
- ✓ Composes with workspace products (OpenX agents + n-payment x402 settlement + sui-memory training history + brain-skill skill packages + Phala TEE judging + ERC-8004 reputation + OWS multichain wallets)
- ✓ 30-day build plan Jul 1 → Jul 30 inside Pham's 60h/week budget without displacing OpenLoop + arb-loop + XRPL v0.26 MPT + GOAT v3.2 patches
- ✓ Pre-mortem with 5 Tigers + 5 Paper Tigers + 5 Elephants
- ✓ Cross-product impact: OpenX agents become tournament contestants, n-payment settles every fee/wager/prize, sui-memory accumulates training history, ERC-8004 reputation updates after each season, OWS holds underwriter pools across 3 chains

## Cadence

This is a Sat off-cadence cross-product session (Sun Jun 28 cadence completed XRPL + GOAT dailies earlier today). Lands as standalone artifact; no immediate sprint impact unless Pham locks gladium.gg as a Q3 ship target.

## Decision points for Pham

1. **Ship gladium.gg in Q3 2026?** If yes, schedule sprint Jul 1 → Jul 30 (parallel to OpenLoop main sprint).
2. **Or defer gladium.gg to Q4 2026?** After OpenLoop + arb-loop + XRPL v0.26 MPT ship.
3. **Or treat as conceptual deliverable only?** Workspace-level artifact; no ship commitment; revisit Q4 if XRPL + GOAT pipelines hit Day-90 milestones first.

Pham's default: **Option 3 (conceptual deliverable)** — the gladium.gg design is ready for future hackathon/grant submission but doesn't displace current Q3 ship plan. Reactivate if a partner ecosystem (Anthropic Skills + OpenAI AgentKit displacement window + Coinbase x402 + Sui Foundation) signals direct interest.

## Pham budget for this session

~2.5 hours (Sat afternoon ICT after morning XRPL + GOAT briefings). 3 files, ~600 lines total. No new engineering shipped.
