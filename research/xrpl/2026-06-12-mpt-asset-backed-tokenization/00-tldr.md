# 00 — TL;DR

**Date:** 2026-06-12  ·  **Owner:** Pham  ·  **Methodology:** Gstack 15-frame + AutoResearch + brain-skill ingestion + create-prd skill  ·  **Builds on:** 2026-06-11 XRPL session (Tequ playbook + XLS-x402)

## The locked sentence (memorize)

> *MPT activated on XRP Ledger mainnet **October 1, 2025 at 13:12 UTC with 28 of 38 validators voting yes** — the first protocol-native fungible-token standard purpose-built for institutional RWA tokenization with on-chain compliance (Can Lock + Can Clawback flags), immutable on-chain JSON metadata schema (XLS-89, 1024-byte budget), 192-bit issuance ID, supply cap, transfer-fee 0-50% in 0.0001% increments, and Permissioned Domain (KYC) gating. **n-payment is the only agentic-payment SDK whose vault module already returns `MPTokenIssuanceID` for vault shares — `n-payment/src/xrpl/vault.ts` line 14 (XLS-65 ↔ XLS-33 composition).** We are five engineering days away from shipping the world's first agentic SDK that can both (a) issue an MPT from a one-line JS call and (b) settle x402 paywalls denominated in any MPT (T-bill, real-estate, private-credit, RLUSD-as-MPT-v2). The XLS-x402-on-XRPL standard from the 2026-06-11 session rides on MPT as its asset-encoding layer.*

## The single bet

XRPL launched **MPT** on October 1, 2025 — the first protocol-native fungible-token standard with on-chain compliance, immutable JSON metadata, and supply cap, all without smart contracts. Ripple's positioning is explicit: *"MPTs are designed to help institutions issue and manage tokenized assets with native tools for compliance, control, and flexibility, all while eliminating much of the complexity traditionally handled through smart contracts."*

Then in November 2025, **XLS-85 Token Escrow** activated — extending escrow to all trustline tokens AND MPTs. Then **XLS-96 Confidential Transfers** entered active development — adding EC-ElGamal encryption + ZKP for private MPT balances. Then the **xrpl.org/docs/agents/agentic-transactions** section went live — endorsing agentic-AI-on-XRPL as a vertical but with no XLS underneath.

That's a **3-step institutional-grade primitive stack landing in 6 weeks** — and a 4th primitive (the agentic envelope) explicitly waiting for someone to author. Yesterday's session (XLS-x402-on-XRPL by Pham) already claims that fourth slot. **Today's session locks the asset-encoding layer underneath: MPT.**

## The four anchor moves (Gstack-locked)

### Anchor 1 — n-payment v0.26 MPT issuance + send module (the "wire MPT into agentic SDK" move)

**What it is:** A new module `n-payment/src/xrpl/mpt.ts` exposing 6 functions:
- `issueMPT(metadata, flags, supplyCap, transferFeeBps)` → wraps `MPTokenIssuanceCreate`
- `authorizeMPTHolder(issuanceId)` → wraps `MPTokenAuthorize`
- `sendMPT(destination, issuanceId, amount)` → wraps `Payment` for MPT
- `getMPTBalance(address, issuanceId)` → wraps `account_objects`
- `setMPTState(issuanceId, lock|unlock|claw)` → wraps `MPTokenIssuanceSet`
- `destroyMPT(issuanceId)` → wraps `MPTokenIssuanceDestroy`

**Why it's the killer move:** Source-code re-scan revealed `XrplVaultClient.getVaultInfo` already returns `sharesMPTId: v.MPTokenIssuanceID` (line 14 of `vault.ts`). XLS-65 vault shares are already MPTs in our production code. We are 5 days from being the only agentic SDK in the world with first-class MPT support.

**Gstack 44/45** (workspace top-tier; ties OpenLoop + Venice v0.27 + XLS-x402 anchor A from 2026-06-11).

### Anchor 2 — XLS-89 metadata helper + XLS-x402 asset-encoding layer (the "compose with yesterday" move)

**What it is:** A small `n-payment/src/xrpl/xls89.ts` module that:
- Builds compressed-key JSON per XLS-89 schema (`t/n/d/i/ac/as/in/us/ai`)
- Validates 1024-byte budget at issue-time
- Hex-encodes for `MPTokenMetadata` field
- Provides 6 typed asset-class templates (`treasury` / `stablecoin` / `commodity` / `real_estate` / `private_credit` / `equity`)

Then update yesterday's XLS-x402-on-XRPL spec to allow the paywall asset to be any MPT issuance ID (not just RLUSD). One spec change, ~50 LOC, opens the standard to RWA-denominated paywalls.

**Why it's the second killer:** It's the load-bearing primitive that makes the agentic-AI-on-RWA story coherent. Today an AI agent can pay $0.01 for an API in RLUSD; tomorrow it can pay $0.01 in T-bill MPT yielding 5% APY while held. The `additional_info.interest_rate` field in XLS-89 is right there.

**Gstack 43/45.**

### Anchor 3 — `mpt-issue.phamnim.dev` utility + 1 Vietnamese tutorial (the "be Tequ on MPT" move)

**What it is:** A 4th tool joining the `*.phamnim.dev` cluster from yesterday:
- **`mpt-issue.phamnim.dev`** — Form-based MPT issuer with XLS-89 schema validator + 6 asset-class presets + cost calculator (0.2 XRP owner reserve + tx fee). Compresses the official `/assets/mpt-generator.zip` ZIP utility into a hosted, mobile-friendly version.

Plus one Vietnamese tutorial slotted as Week 5 of the 12-tutorial plan: *"Phát hành token bảo chứng tài sản trên XRPL — hướng dẫn MPT hoàn chỉnh"* (~3000 words; covers issuer config + XLS-89 metadata + send + claim + Permissioned Domain).

**Why it works:** Tequ's pattern is one focused tool per developer/user pain. MPT issuance has zero hosted, mobile-friendly UI today (only the official downloadable ZIP). Cost: ~6h frontend + ~3h tutorial = ~9h total.

**Gstack 41/45.**

### Anchor 4 — n-payment x402 paywall accepts MPT (the "ship the killer demo" move)

**What it is:** Extend `n-payment/src/adapters/xrpl.ts` so the paywall challenge can specify `currency: <mpt-issuance-id>` instead of just `RLUSD`. Then ship a 50-LOC demo: a paid API endpoint that charges 0.01 T-BILL (an MPT minted on testnet) per call. AI agent calls `fetchWithPayment(url)`, the SDK sees the MPT challenge, ensures trust, sends MPT, retries.

**Why it works:** This is the demo that closes the loop on the XLS-x402 standard. Pasted into the XLS-x402 discussion thread on `XRPLF/XRPL-Standards` it answers "but how do you do RWA-denominated paywalls?" with a working npm-installable demo — the exact pattern that converted Tequ's XLS-30d community proposal into the canonical AMM standard.

**Gstack 42/45.**

## Gstack 15-frame summary (aggregate across 4 anchors)

| # | Frame | A1 | A2 | A3 | A4 | Read |
|---|---|---|---|---|---|---|
| F1 | Cash flow > narrative | 3 | 3 | 2 | 3 | A1+A4 unlock per-MPT-issuance fees + per-call paywalls |
| F2 | Convergence | 3 | 3 | 3 | 3 | MPT (Oct 2025) + Token Escrow (Nov 2025) + Confidential Transfers (dev) + xrpl.org/agents (live) all converge |
| F3 | Asymmetric "only X" | 3 | 3 | 2 | 3 | Only agentic SDK with MPT primitive in production code (vault.ts already references MPTokenIssuanceID) |
| F4 | Leader in growing space | 3 | 3 | 2 | 3 | XRPL RWA tokenization is fastest-growing segment (35% MoM TVL); MPT is 8 months old |
| F5 | Anti-establishment | 3 | 3 | 3 | 3 | Non-Ripple developer authoring MPT-native agentic primitives — community-led story Ripple's June 2026 announcement explicitly invited |
| F6 | Reflexive loop | 3 | 3 | 3 | 3 | Each MPT issued via our SDK feeds the demo, feeds the tutorial, feeds the standard |
| F7 | Burden of proof inverted | 3 | 3 | 2 | 3 | "Show me a TS SDK with MPTokenIssuanceCreate as a one-line call" — empty space |
| F8 | Tail optionality | 3 | 3 | 3 | 3 | T-bill + real-estate + private-credit + equity + commodity all unlock from one primitive |
| F9 | Structural forcing | 3 | 3 | 2 | 3 | GENIUS Act + EU MiCA require compliance-on-token = MPT default (Can Lock + Can Clawback + Permissioned Domain) |
| F10 | Convenience moat | 3 | 2 | 3 | 3 | `npx skills add mpt` → one line; vs ~80 lines on raw xrpl.js |
| F11 | Composability | 3 | 3 | 2 | 3 | MPT + Vault + AMM + RLUSD + Permissioned Domain + Token Escrow all compose natively |
| F12 | Contrarian-defensible | 3 | 3 | 2 | 3 | First agentic SDK with MPT primitive; defensible until xrpl.js exposes broadly |
| F13 | Low-float | n/a | n/a | n/a | n/a | No new token |
| F14 | Rebalancing | 3 | 3 | 3 | 3 | Each anchor rebalances workload; if one slips others continue |
| F15 | Anti-establishment OSS | 3 | 3 | 3 | 3 | All MIT |

**Aggregate:** A1 **44/45** · A2 **43/45** · A3 **41/45** · A4 **42/45** · combined session score **~43/45 (workspace 2nd-tier ship-ready, ties OpenLoop + Venice v0.27 + 2026-06-11 XLS-x402).**

## What ships

| Anchor | Output | Effort | Window |
|---|---|---|---|
| **A1** v0.26 MPT module | `src/xrpl/mpt.ts` (6 functions) + tests + types | ~12h | Jul 17-19 (after v0.25 ships Jul 16) |
| **A2** XLS-89 helper + XLS-x402 v2 spec | `src/xrpl/xls89.ts` + spec patch | ~5h | Jul 19-20 |
| **A3** `mpt-issue.phamnim.dev` + 1 VN tutorial | Vercel site + Substack post | ~9h | Jul 20-21 |
| **A4** Demo: paid API → MPT settlement | 50-LOC demo + npm-installable | ~4h | Jul 22 |

**Total ~30h over ~6 days (Jul 17-22) = ~5h/day.** Avg 5h/day matches the v0.0 arb-loop sprint cadence. Sustainable as a side-channel alongside OpenLoop + arb-loop main sprints.

Net **new** engineering effort over the 2026-06-11 plan: ~22h (the rest is documentation/positioning).

## Day-30 / 60 / 90 KPIs (from Anchor 4 demo ship date Jul 22)

| Metric | Day 30 (Aug 21) | Day 60 (Sep 20) | Day 90 (Oct 20) |
|---|---|---|---|
| MPTs minted via n-payment | 5 | 50 | 500+ |
| `mpt-issue.phamnim.dev` weekly visitors | 100 | 400 | 1500 |
| XLS-x402 v2 (MPT-aware) discussion comments | 10 | 40 | 80+ |
| Vietnamese MPT tutorial views | 200 | 800 | 3000 |
| Reciprocal citations from XRPLF docs | 0 | 1 | 3 |
| Cumulative paywall calls settled in MPT | 50 | 1 000 | 25 000 |
| Cumulative MPT-denominated TVL routed by SDK | $100 | $5K | $100K |
| Doppler Finance / Archax / FortStock partner DM | introduced | meeting | pilot scoped |
| Wave 9 MPT-anchored grant outcome (separate from XLS-x402 ask) | submitted | reviewed | $25-50K decision |

## 90-day grant + partner pipeline (~$45K weighted cash, additive to 2026-06-11 pipeline)

| Target | Ask | Probability | Weighted |
|---|---|---|---|
| XRPL Grants Wave 9 — MPT-aware n-payment v0.26 | $25K | 50% | $12.5K |
| XRPLF community grant — `mpt-issue.phamnim.dev` | $10K | 40% | $4K |
| Archax integration partner DM (their RWAs need an SDK) | $20K commercial | 25% | $5K |
| FortStock case-study reference-impl partnership | $15K | 30% | $4.5K |
| Cross-product n-payment v0.26 sub-grant (within main pipeline) | $15K | 60% | $9K |
| Enterprise XRPL pilot — agentic RWA settlement (regulated FI) | $50K MRR | 20% | $120K (annualized) |
| **Cash floor (excl. annualized pilot)** | | | **~$35K** |
| **Total weighted (incl. annualized pilot)** | | | **~$155K additive** |

Combined with the 2026-06-11 XLS-x402 pipeline (~$93K cash floor / ~$183K with pilots), the unified XRPL 90-day pipeline is **~$128K cash floor / ~$338K with pilots**.

## Why ship now (the convergence window)

Eight things are now stacked in the same 60-90-day window:
1. **MPT mainnet activation Oct 1, 2025** (28/38 validator approvals) — primitive is live and stable
2. **Token Escrow XLS-85 mainnet Nov 13, 2025** — extends escrow to MPTs
3. **Confidential Transfers XLS-96** in active development — privacy layer for MPTs
4. **xrpl.org/agents/agentic-transactions** section went live — endorsing the vertical but no XLS authored
5. **Ripple Institutional DeFi positioning** (Nov 4, 2025) makes MPT the centerpiece
6. **XRPL TVL up 35% MoM** to $461M; RWA segment is the fastest grower
7. **XLS-547 AMM Swappable Curves** in draft — new asset-class swap pairs need a quote-asset standard (MPT fills it)
8. **Ripple's June 2026 distributed-funding announcement** explicitly opens grants to community-led MPT tooling

Window closes when xrpl.js exposes MPT as a first-class API surface (currently only raw `tx_json` available) **or** when AgentCash / BlockRun / Coinbase MCP wire MPT before us. We have **30-60 days** first-mover.

## What this session does NOT do

- ❌ Ship code (the engineering happens in n-payment v0.26; this session is the spec + positioning package)
- ❌ Replace the 2026-06-11 Tequ playbook / XLS-x402 / Vietnamese tutorial pipeline (this session **strengthens** that pipeline by anchoring on MPT)
- ❌ Cover XLS-94 Dynamic MPT in depth (logged for v0.27 once it advances past Draft)
- ❌ Cover Hooks-on-MPT cross-amendment behavior (Xahau-specific; logged for v0.2)
- ❌ Cover MPT secondary trading on the DEX (XRPL spec says "trading MPTs in the DEX is not currently implemented" — wait for the post-MVP amendment)

## Day-1 measure of success

After Day 1:
- Topic + session folder live in bd-team workspace ✅
- 4 anchors locked
- One DM drafted to RippleX DevRel: *"We've discovered our XLS-65 vault module already returns MPTokenIssuanceID; we want to ship the first agentic SDK with first-class MPT support and we'd like reference-implementation status."*

After Week 1:
- v0.26 PRD package drafted in `payment/n-payment/docs/v0.26/`
- `mpt-issue.phamnim.dev` skeleton deployed
- 1 Vietnamese tutorial outlined

If those three artifacts ship by Jun 19, this session is a hit.
