# n-payment × Doppler + SOIL — XRPL Treasury-Earning Integration PRD Package

**Date**: 2026-07-13 · **Topic**: n-payment · **Type**: implementation PRD package
**Ask**: analyze source + Gstack + AutoResearch → learn Doppler + SOIL on XRPL → design how these XRPFi yield protocols integrate as **treasury earning** in the n-payment SDK → Gstack-review + verify → detailed PRDs to implement completely.

## What this is

n-payment's `XrplTreasuryManager` already sweeps idle RLUSD into the **native XLS-65 Single Asset Vault**. This package extends it into a **pluggable multi-source yield engine** that adds **Doppler Finance** (CeDeFi, ~3.2% XRP / ~8% RLUSD, 7-day withdrawal) and **SOIL Protocol** (regulated RWA, 5-8% fixed, term-locked, permissioned) as yield destinations — turning an agent's idle earnings from `paidTool()` into a **self-funding treasury**.

## The honest headline

Both Doppler and SOIL are **live on XRPL mainnet today** (unlike the native XLS-65 vault, which is gated on a stalled amendment) — so this ships against real protocols now. But both are **CeDeFi/permissioned, not trustless**, and both are **earn-on-surplus, not instant-liquidity** (Doppler = 7-day withdrawal, SOIL = fixed-term lock). The design reflects this: **liquid-buffer-first**, yield on surplus only, withdrawals pre-initiated. A **P0 discovery gate (T0)** must confirm each protocol exposes a *programmatic* deposit path (vs wallet-UI-only) and its permissioning before T1-T5 build.

## Files

| File | What |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | 2-min summary + the locked design + honest caveats |
| [`01-source-code-context.md`](./01-source-code-context.md) | Grounded read of the shipped n-payment XRPL treasury/vault/adapter/paid-tool code |
| [`02-doppler-soil-deep-dive.md`](./02-doppler-soil-deep-dive.md) | Verified facts on Doppler + SOIL + the 3-way (native SAV / Doppler / SOIL) comparison + risk model |
| [`03-integration-architecture.md`](./03-integration-architecture.md) | `YieldSource` interface + `YieldPolicy` engine + revised self-funding loop |
| [`04-prds-and-tasks.md`](./04-prds-and-tasks.md) | Master PRD + T0-T5 sub-PRDs with file paths, acceptance criteria, tasks |
| [`05-gstack-and-pre-mortem.md`](./05-gstack-and-pre-mortem.md) | Gstack 15-frame review + 5-Tiger pre-mortem + ship decision |
| [`T0-findings.md`](./T0-findings.md) | **P0 discovery-gate template + verification checklist** — fill in before building T1-T5; per-protocol deposit-path/permissioning/withdrawal/read checks + GREEN/AMBER/RED decision rubric |

## Ship shape

- **Feature flag**: `NPAYMENT_XRPL_TREASURY_YIELD` (default off) + per-source sub-flags
- **Effort**: ~18 dev-days across T0-T5 (v0.27/v0.28 sprint window)
- **Composes**: shipped `xrpl/treasury.ts` + `xrpl/vault.ts` + `agent/paid-tool.ts` — no new chains
- **Gstack**: workspace 2nd-tier, contingent on the T0 discovery gate resolving positively

## Locked sentence

*"n-payment's XRPL treasury already auto-yields idle RLUSD into the native XLS-65 vault; this package makes the yield destination pluggable and adds the two live XRPFi protocols — Doppler (CeDeFi, ~8% RLUSD / ~3.2% XRP, 7-day withdrawal, Fireblocks/BitGo/Copper custody) and SOIL (regulated RWA, 5-8% fixed, term-locked, KYC-permissioned) — behind one `agentTreasury.autoYield()` primitive that turns an agent's paidTool earnings into a self-funding treasury. The design is liquid-buffer-first and honest about the caveats: both are CeDeFi/permissioned not trustless, both are earn-on-surplus not instant-liquidity, and a P0 discovery gate must confirm a programmatic (non-UI-only) deposit path — SOIL's KYC-gating in particular may make it operator-assisted rather than fully autonomous."*
