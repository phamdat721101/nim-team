# Build with all products — XRPL + Flare — 2026-08-03

## Decision frame

**Sustained Monday primary / execution checkpoint.** FSA v1.3 (LIVE Jul 28, 6 days) + FCC STP.13 (ACCEPTED Jul 12) + XRPL three-pillar convergence (Ripple Mint + AI Starter Kit + Lending Protocol) are all confirmed and unchanged. No new data warrants reprioritization. The highest-ROI surface remains **the FSA v1.3 one-signature XRPFi composition** — this Monday the K1 Steps 1-3 (n-payment single-signature default) finish their Aug 1-3 window and execution advances to **Step 4 (HyperMove MCP)** and **Step 5 (OpenX marketplace listing)**.

## The lane (what the latest state means)

No new signals == no new direction; the thesis is **confirmed and buildable today**. XRP recovered to $1.074 (+0.49%) and FLR holds ~$0.0063, but the build case does not rest on price — it rests on two shipped primitives: (1) **FSA v1.3's one-signature collapse** of the historic multi-tx XRPL→Flare yield flow, and (2) **FCC's approved-but-trial PMW** giving Flare protocols the future ability to *hold and operate XRPL accounts* directly. Combined with XRPL's RLUSD/MPT/AI-Starter-Kit·x402 layer, this is a **fully agent-callable cross-ecosystem money + yield rail** that maps 1:1 onto the OpenX + HyperMove + n-payment stack.

## Products-in-play (how the latest state supports current products)

| Product | Role | Aug 3 support |
|---------|------|---------------|
| **n-payment** (RAIL) | 27-chain payment + yield rail | FSA v1.3 one-signature FXRP mint → vault deposit = the new XRPFi flow; Clearstar `xrpfi_clearstar_*` tool set (first-mover — no other 3rd-party SDK wired) |
| **HyperMove** (CORE) | iOS-for-agents (connectivity + platform) | **Step 4 (Aug 3-5):** expose the composed XRPL→Flare flow as one paid MCP tool — a live demo that any web3 dApp turns agent-callable in minutes |
| **OpenX** (CORE) | App Store for agents (marketplace) | **Step 5 (Aug 5-7):** list the FSA-aware "yield-optimizing agent" as a marketplace product with x402 USDC settlement |
| **payment-skill** (SDK) | One-line integration | Document the one-signature XRPFi flow so agent builders can call it without reading Flare tool docs |
| **bd-team content / Substack** (misc) | Distribution | "XRPL Credit Infrastructure" + "One-Signature XRPFi" Vietnamese posts (K5) |
| **OpenX-S** (VARIANT) | Chain-native fork | Stellar MGUSD analog — the same "settle on one chain, yield on FAssets" pattern is portable to Stellar once the XRPL/Flare play runs |

## Killer compositions (K-priority matrix)

| Priority | Composition | Products | Status | Timeline |
|----------|------------|----------|--------|----------|
| **K1** 🌟 | **FSA v1.3 one-signature flow** | n-payment + HyperMove + payment-skill | **EXECUTION — Steps 1-2 done, Step 3 (n-payment single-signature default) finishing Aug 1-3** | Step 4 Aug 3-5, Step 5 Aug 5-7 |
| **K2** | **Clearstar vault integration** | n-payment + payment-skill | Map `xrpfi_clearstar_*` tool signatures (33M+ FXRP) | Aug 1-3 carry |
| **K3** | **FCC capability gate** | HyperMove + n-payment | Monitor Songbird trial; add PMW exec on bootstrap | Weekly |
| **K4** | **Cross-ecosystem preflight** | HyperMove + n-payment | One paid MCP call: XRPL settle → FSA mint → vault yield → settle back | After K1+K2, Aug 3-5 |
| **K5** | **RLUSD Mint-aware x402** | n-payment | Ripple Mint awareness on RLUSD trustline/x402 surface | After K1 |
| **K6** | **XRPFi DeFi composition** | OpenX + HyperMove | List FSA-aware agent on OpenX; HyperMove orchestrates the composed floor | After K4, Aug 7-14 |


## K1 implementation plan (execution — Aug 3 checkpoint)

| Step | Action | Products | Timeline |
|------|--------|----------|----------|
| 1 | Read FSA v1.3 dev docs — one-signature flow | Research | DONE (Jul 31) |
| 2 | Map Clearstar vault `xrpfi_clearstar_*` tool signatures | n-payment | DONE (Aug 1) — confirm no drift before encoding |
| 3 | Update n-payment Flare tooling to single-signature default | n-payment | **Aug 1-3 (closing today)** |
| 4 | **Add FSA v1.3 awareness to HyperMove MCP** | HyperMove | **Aug 3-5 (starts today)** |
| 5 | **List FSA-aware agent on OpenX marketplace** | OpenX | Aug 5-7 |

## Product-by-product brainstorm — how the latest state builds with current products

1. **n-payment (RAIL):** The one-signature FSA flow becomes the XRPFi default. This is a concrete new `rail` — XRPL settle → FSA mint → v1.3 vault deposit — that only exists *because* FSA v1.3 shipped. Encoding it now (Step 3) makes n-payment the first SDK with Clearstar wiring, a defensible first-mover moat.
2. **HyperMove (CORE):** Step 4 turns the composition into a *demo*. A single WebMCP + paid MCP tool that does "deposit XRP, mint FXRP, earn yield" is exactly the "any dApp becomes agent-callable in 5 minutes" proof — a stronger outbound pitch than a slide.
3. **OpenX (CORE):** Step 5 lists the yield-optimizing agent, which is the App-Store-for-agents pitch: buyers hire an agent that does real XRPFi via x402 USDC. This is a marketplace listing that settles in dollars and earns royalty — Category-matching core.
4. **payment-skill (SDK):** One-signature docs lower adoption friction; every agent-builder who reads them is a potential HyperMove/OpenX integration.
5. **Content (K5):** The "one-signature XRPFi" narrative is the cleanest Asian/Vietnamese DevRel story this week — Ripple Mint + FSA v1.3 are both native-language-friendly, high-signal topics.
6. **OpenX-S (VARIANT):** Long-horizon portability — the Stellar FAssets/settlement pattern mirrors this play; keep it on the backburner until K1-K6 are proven.

## What NOT to build

- Do **not** build lending/vault dApps on XRPL until `fixCleanup3_2_0` is enabled on mainnet (single gating factor).
- Do **not** build on Flare PMW until a testable Songbird interface exists (bootstrap not started — trial phase only).
- Do **not** claim FSA v1.3 / Clearstar / Ripple Mint adoption metrics — none published since launch (Jul 28 / Jul 23).
- Do **not** conflate XRPL Lending Protocol with Flare lending (Morpho/Mystic) — distinct approaches.
- Do **not** fabricate new signals on a sustained day — no motion-faking.

## Locked recommendation

*"Aug 3 (Monday primary) is the execution checkpoint for the mapped FSA v1.3 composition: close K1 Step 3 (n-payment single-signature default, Aug 1-3 window) then advance visibility to Step 4 (HyperMove MCP FSA v1.3 awareness, Aug 3-5) and Step 5 (OpenX FSA-aware agent listing, Aug 5-7); K2 Clearstar `xrpfi_clearstar_*` (first-mover) and K3 FCC capability gate carry forward at maintained priority; the cross-ecosystem money + yield rail (XRPL settle → FSA yield → FCC PMW execute) maps 1:1 onto n-payment (RAIL) + HyperMove (CORE) + OpenX (CORE) — no new data warrants reprioritization, so the correct action is execution of the already-mapped FSA v1.3 flow, not motion-faking.*"
