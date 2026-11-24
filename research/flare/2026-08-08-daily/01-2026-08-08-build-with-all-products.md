# Build with all products — Flare — 2026-08-08

## Decision frame

**Signal-rich recovery day.** The single new Flare signal that reshapes the build posture:
1. **FXRP collateral in Sentora's RLUSD vault on Morpho (Aug 3)** — FXRP (Flare-wrapped XRP) now backs a **RLUSD-denominated** vault on Morpho, a live on-chain proof that XRP collateral flows into **RLUSD yield on Flare**.

This is the Flare-native half of the cross-ecosystem "settle on XRPL in RLUSD → yield on Flare" rail the workspace has been building toward. It does not change the FSA v1.3 one-signature execution, but it adds a **new, buildable RLUSD yield surface** on top of the existing stack.

## The lane (what the latest state means)

The most important read: **RLUSD — the settlement asset OpenX/HyperMove charge x402-per-query in — now has an on-chain yield home on Flare.** FXRP collateralizes an RLUSD vault on Morpho, so XRP holders can earn **RLUSD-denominated** yield on Flare. Any surface that gives RLUSD a yield role is **directly Core-supporting**. The Flare-side money rail is now:
**FXRP collateral → Sentora RLUSD vault on Morpho → RLUSD yield → settle back to XRPL.** Combined with the running FSA v1.3 one-signature flow, Flare now has **two** live XRPFi yield rails, both denominated in assets the Core settles.

## Products-in-play (how the latest state supports current products)

| Product | Role | Aug 8 support |
|---------|------|---------------|
| **n-payment** (RAIL) | 27-chain payment + yield rail | **K1:** add FXRP→RLUSD (Sentora/Morpho) vault as a new RLUSD yield surface on the XRPFi rail |
| **HyperMove** (CORE) | iOS-for-agents (connectivity + platform) | **K1 demo:** "collateralize FXRP → earn RLUSD" as one paid MCP tool |
| **OpenX** (CORE) | App Store for agents (marketplace) | List a RLUSD-yield agent (settles in USDC/RLUSD via x402) |
| **payment-skill** (SDK) | One-line integration | Document the FXRP→RLUSD vault flow so agent-builders can call it |
| **bd-team content / Substack** (misc) | Distribution | "FAssets now yields in RLUSD (Sentora/Morpho)" — clean DevRel story |
| **OpenX-S** (VARIANT) | Stellar-native fork | FAssets/settlement pattern portable; backburner until proven |

## Killer compositions (K-priority matrix)

| Priority | Composition | Products | Status | Timeline |
|----------|------------|----------|--------|----------|
| **K1** 🌟 | **FXRP→RLUSD vault (Sentora/Morpho)** | n-payment + HyperMove + payment-skill | NEW — map vault as RLUSD yield surface; agent-callable MCP demo | Aug 10-14 |
| **K2** 🌟 | **FSA v1.3 one-signature flow** | n-payment + HyperMove + OpenX | CARRY — Steps 4-5 (HyperMove MCP awareness, OpenX listing) | Aug 10-18 |
| **K3** | **Clearstar vault integration** | n-payment | CARRY — `xrpfi_clearstar_*` tool set (first-mover) | carry |
| **K4** | **FCC capability gate** | HyperMove + n-payment | CARRY — Songbird trial; add PMW exec on bootstrap | weekly |
| **K5** | **RLUSD Mint-aware x402** | n-payment | CARRY — Ripple Mint awareness on the RLUSD trustline/x402 surface | after K1 |
| **K6** | **XRPFi DeFi composition** | OpenX + HyperMove | CARRY — list FSA/RLUSD-yield agent; HyperMove orchestrates composed floor | after K1 |

## K1 implementation plan (NEW — today's build delta)

| Step | Action | Products | Timeline |
|------|--------|----------|----------|
| 1 | Read Sentora/Morpho FXRP-collateral RLUSD vault docs + Morpho adapter | Research → n-payment | Aug 10 |
| 2 | Map vault as a new RLUSD yield surface on the XRPFi rail | n-payment | Aug 10-12 |
| 3 | Expose "collateralize FXRP → earn RLUSD" as one paid MCP tool on HyperMove | HyperMove | Aug 12-14 |
| 4 | List a "RLUSD-yield agent" on OpenX after the K1 tool ships | OpenX | Aug 14-18 |
| 5 | Update n-payment Flare tooling docs for one-signature + FXRP→RLUSD vault | n-payment | Aug 10-14 |

## Product-by-product brainstorm
1. **n-payment (RAIL):** FXRP→RLUSD vault is a concrete new `rail` segment (FXRP collateral → Morpho → RLUSD yield) that only exists because Flare/Morpho shipped it. Encoding it (K1) keeps n-payment the SDK that wires the RLUSD-yield loop — a first-mover moat beside FSA v1.3.
2. **HyperMove (CORE):** A single paid MCP tool that does "collateralize FXRP, earn RLUSD yield" is the "any dApp → agent-callable in minutes" proof.
3. **OpenX (CORE):** A RLUSD-yield agent settles in dollars via x402 — a Category-matching listing that earns royalty.
4. **payment-skill (SDK):** Documenting the FXRP→RLUSD flow lowers adoption friction; every agent-builder who reads it is a potential HyperMove/OpenX integration.
5. **Content:** "FAssets now yields in RLUSD" is a clean Flare/XRPFi DevRel narrative.
6. **OpenX-S (VARIANT):** FAssets/settlement pattern is portable to Stellar later; backburner until K1/K2 prove out.

## What NOT to build
- Do **not** build on Flare PMW until a testable Songbird interface exists (trial phase only).
- Do **not** claim Sentora-vault TVL/APY details — metrics not yet read/published (honest source-labeling).
- Do **not** conflate the FXRP→RLUSD vault with XRPL's own Lending Protocol (distinct approaches).
- Do **not** fabricate new signals on the carry items — FSA/Clearstar/FCC unchanged.

## Locked recommendation

*"Aug 8 adds a buildable Flare surface: FXRP collateral in Sentora's RLUSD vault on Morpho (Aug 3) confirms FXRP now yields RLUSD — so add the FXRP→RLUSD vault as a new RLUSD yield surface on n-payment's rail and expose it as one paid HyperMove MCP tool (K1), then list a RLUSD-yield agent on OpenX (K6) once the tool ships; FSA v1.3 one-signature Steps 4-5, Clearstar, and the FCC gate carry forward — under honest source-labeling of the unread vault metrics.*"
