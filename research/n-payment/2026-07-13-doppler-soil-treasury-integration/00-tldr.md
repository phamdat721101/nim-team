# TL;DR — Doppler + SOIL Treasury-Earning Integration

## The 2-minute version

**Today**: n-payment's `XrplTreasuryManager` (in `src/xrpl/treasury.ts`) already sweeps idle RLUSD above a `minIdleBalance` into the **native XLS-65 Single Asset Vault** via `XrplVaultClient` — a `liquid` vs `supplied` state machine with `autoYield`, `VaultIdStore` persistence, sweep-debounce, mirroring the shipped `AaveTreasuryManager`. But the native XLS-65 SAV is gated on the stalled fixCleanup3_2_0 / XLS-65-66 amendment vote (20-54%), so it's not fully live on mainnet.

**This package**: make the yield destination **pluggable** and add the two XRPFi protocols that ARE live on XRPL mainnet:

| Source | APR | Custody | Liquidity | Permissioning | Status |
|---|---|---|---|---|---|
| **native XLS-65 SAV** | market | self-custodial | vault redeem | none | ⏳ pending amendment |
| **Doppler Finance** | XRP ~3.2% / RLUSD ~8% | **CeDeFi** (Fireblocks/BitGo/Copper) | **7-day** withdrawal (batch ~01:00 UTC), auto-compound | account/CeDeFi (verify) | ✅ live |
| **SOIL Protocol** | **5-8% fixed** | **regulated funds** (ORQO, licensed EU/US) | **fixed-term lock** | **KYC/whitelist** (permissioned SAV) | ✅ live |

One new primitive — `agentTreasury.autoYield()` with a `YieldPolicy` — routes an agent's surplus earnings into the best-fit source, closing the **self-funding loop**: `paidTool()` earns RLUSD/XRP on XRPL x402 → surplus deposits into Doppler/SOIL → yield accrues → the liquid buffer funds the agent's next payments.

## The locked design (one paragraph)

Add a `YieldSource` interface (parallel to the existing `PaymentAdapter`) with `quote / deposit / requestWithdraw / claim / positions`. Ship two adapters — `adapters/xrpl-doppler.ts` and `adapters/xrpl-soil.ts` — plus a `native-sav` source wrapping the existing `XrplVaultClient`. Extend `XrplTreasuryManager` with a `YieldPolicy` engine (liquid-buffer target + allowed sources in preference order + per-source caps + rebalance threshold) driving `autoYield()`, `drawDown()`, `positions()`, `report()`. Everything behind `NPAYMENT_XRPL_TREASURY_YIELD` (default off) + per-source sub-flags.

## The 4 honest caveats (load-bearing — these shaped the design)

1. **Not trustless.** Doppler is CeDeFi (funds sit with Fireblocks/BitGo/Copper custody + off-chain execution); SOIL is regulated funds (ORQO). The adapter exposes a `custody: 'self' | 'cedefi' | 'regulated-fund'` field so the policy engine + caller can see the trust model. Default policy is conservative (caps per source).
2. **Earn-on-surplus, not instant liquidity.** Doppler has a 7-day withdrawal window; SOIL locks for a fixed term. You **cannot** just-in-time-draw from these to fund a payment. The self-funding loop is therefore **liquid-buffer-first**: keep N days of projected spend liquid in the wallet, deposit only the surplus, and pre-initiate withdrawals ahead of need. (The instant-liquidity/borrow path is XLS-66 lending — a separate future primitive, not this.)
3. **SOIL is KYC-permissioned.** As a regulated protocol using permissioned SAVs and licensed funds, SOIL likely requires the treasury owner to be an approved/whitelisted participant. A fully-autonomous agent wallet may not be able to deposit permissionlessly → SOIL degrades to **operator-assisted** (a KYC'd human/entity owns the SOIL leg) unless T0 confirms otherwise. Doppler (CeDeFi) is the more agent-integrable primary.
4. **Programmatic deposit path is unconfirmed.** Both protocols are documented + wallet-integrated (D'CENT), but a clean public SDK/REST-API for programmatic deposit is **not yet confirmed** — deposits may be direct XRPL Payments to a vault address (Doppler docs suggest this) or UI-only. **T0 is a P0 discovery gate**: confirm the wire path + permissioning per protocol before building T1-T5. If neither exposes a programmatic path, the deliverable degrades to `quote()` + generated deposit-instructions (much lower value).

## Effort + sequencing

~18 dev-days: **T0 discovery gate** (1-2d, P0) → T1 interface + Doppler adapter (3d) → T2 SOIL adapter (3d, gated on T0) → T3 `YieldPolicy` engine (4d) → T4 self-funding-loop wiring + example (3d) → T5 tests + docs + flag + release (2d). Fits a v0.27/v0.28 sprint. Composes shipped code; no new chains.

## Ship decision

**Conditional GO** — build T0 first. If T0 confirms a programmatic Doppler deposit path (even direct-Payment-to-vault), proceed T1/T3/T4 (Doppler-primary). SOIL (T2) ships as operator-assisted or degraded-quote mode depending on T0's permissioning finding. Native-SAV source ships behind its own sub-flag pending XLS-65 activation. Gstack workspace 2nd-tier; pre-mortem's dominant risk is exactly the T0 discovery outcome.
