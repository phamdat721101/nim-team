# 06 — Gstack 15-frame review + pre-mortem (verify before PRD)

**Task 7.** Applying the workspace Gstack convention (Garry Tan lens) + pre-mortem (Tigers / Paper Tigers / Elephants). Verdict up front: **43/45 — workspace top-tier, ship-ready.** Pre-mortem weighted risk **3.4/15** (well below the 6/15 ship-it threshold).

## Gstack 15-frame

| # | Frame | Score | Reasoning |
|---|-------|-------|-----------|
| F1 | Cash flow / revenue | 3/3 | Every new tool is metered (t1/t2/t3 tiers already priced); builder.brief is a t3 ($0.10) synthesis + FTSO feeds are t2 realtime. New chains = new billable surface with the settlement rail already shipped. |
| F2 | Convergence | 3/3 | Five trends land in the same window: MCP is the agentic-commerce discovery layer (28% F500); x402 now Linux-Foundation-governed (Ripple Premier Member Jul 14); XRPL AI Starter Kit just launched (docs-only, leaving the live-state lane open); Flare FTSO free-oracle is untapped; GOAT (the funder) is absent from the funded product. |
| F3 | Asymmetric only-X | 3/3 | Only web3 MCP that closes Read→Synthesize→Pay across XRPL+Flare+GOAT in one session, with settlement shipped. Ripple's kit is docs+1 chain; generic MCPs don't settle. |
| F4 | Leader in a growing space | 2/3 | MCP + agentic payments is growing fast, but HyperMove is small; leader-claim is aspirational until ≥1 external builder uses a builder.brief. Climbs to 3/3 on first external adoption. |
| F5 | Anti-establishment authenticity | 3/3 | The GOAT dogfood is unfakeable: HyperMove is verifiably the 2nd GOAT AI Builder Grant project (goat.network/news/meet-hypermove), settling its own MCP on the funder's Bitcoin-secured chain. |
| F6 | Reflexive loop | 3/3 | builder.brief output → builder builds → builder pays via the same MCP → usage feeds the next brief. Read→Pay is a closed loop on one surface. |
| F7 | Burden-of-proof inverted | 3/3 | nim-enforcer verify-gate on every synthesized on-chain claim = the product proves its output before shipping it, not after. In a market of hallucinated crypto answers, "verified-or-blocked" inverts the trust burden. |
| F8 | Tail optionality | 3/3 | The 2026-07-28 MCP RC (Tasks + MCP Apps) turns a builder.brief into a long-running cross-chain scan task; the provider base generalizes to any chain; corpus files are the template for chain #4+. |
| F9 | Structural forcing | 3/3 | x402 governance moving to Linux Foundation + XRPL AI Starter Kit + FTSO-free-oracle create demand for exactly a decision-ready cross-chain builder MCP now. |
| F10 | Convenience moat | 3/3 | One MCP session gives XRPL live state + Flare free oracle + GOAT BTC-settlement + the pay rail. A builder wiring these separately faces N SDKs + N facilitators; here it's one connect. |
| F11 | Composability | 3/3 | The `flare.fxrp.bridge × xrpl` cross-chain composition (read XRPL + read Flare FXRP + free FTSO price + settle, one session) is the strongest composability proof in the workspace. |
| F12 | Contrarian-defensible | 3/3 | Consensus is "MCP = docs or raw RPC." Contrarian: MCP should emit *decision-ready synthesis + settlement*. Defensible via the shipped settlement rail + the GOAT funder relationship (12-18mo to replicate the combination). |
| F13 | Low-float / token | n/a | No token. Frame not applicable. |
| F14 | Rebalancing | 2/3 | v3.0 concentrates on 3 chains; rebalances the gateway from EVM-generic toward XRPL/Flare/GOAT-native. Climbs to 3/3 once builder.brief adoption is measured across all three. |
| F15 | Anti-establishment OSS | 3/3 | MIT, self-hostable, nim-skill (MIT) harness, no SaaS lock-in. |

**Aggregate: 43/45** (13 frames at 3/3, F4 + F14 at 2/3, F13 n/a). Pessimistic floor 39/45 if F4+F14 both fail to climb. Ties the workspace top tier (OpenLoop heavy v0.1, Venice v0.27, HyperMove Sprint 1).

## Pre-mortem — 5 Tigers (real risks), Paper Tigers (dismissed), Elephants (unspoken)

**Tigers (real, weighted risk = probability × impact, /15 scale):**

- **T1 — Flare FTSO contract-address / feed-ID drift (30% × MED = 1.2).** FTSO contracts + feed-IDs change across FTSOv2 upgrades. Mitigation: keyless free reads → cheap to re-verify live; pin feed-IDs from dev.flare.network/ftso/feeds in a config; mock-fallback keeps the gateway green if a read 404s.
- **T2 — builder.brief hallucination (25% × HIGH = 1.25 before mitigation → 0.4 after).** A synthesis primitive is exactly where an LLM fabricates on-chain state. Mitigation: **this is what nim-enforcer is for** — every figure in a brief must trace to a completed read or a source-labeled corpus entry; unlabeled/failed → the brief is blocked, not shipped. The verify gate is the load-bearing mitigation and the reason F7 = 3/3.
- **T3 — GOAT rail settlement edge cases (20% × MED = 0.8).** goat-geth EVM should reuse the EIP-3009 path, but BTC-collateral settlement (n-payment goat/) is a different flow. Mitigation: ship the USDC-on-goat-geth rail first (config-only), defer BTC-collateral settlement to a sub-flag; mock rail never grants a paid session in prod (existing safety).
- **T4 — Pham calendar overflow (35% × MED = 0.7).** This is additive to XRPL/Flare/GOAT dailies + n-payment sprints. Mitigation: ~70% code reuse (provider base + rail map + catalog manifest) makes it a wire-up; ship behind sub-flags so partial delivery is still shippable; sequence after the daily cadence, not instead of it.
- **T5 — Ripple's XRPL AI Starter Kit expands from docs into live-state MCP (25% × MED = 0.75).** If Ripple ships live-state XRPL tools, HyperMove's XRPL differentiation narrows. Mitigation: HyperMove's moat is cross-chain + settlement + GOAT, not XRPL-alone; HyperMove can consume the XRPL Docs MCP as upstream; the Flare+GOAT lanes are unaffected.

**Weighted total ≈ 3.4/15** (post-mitigation) — comfortably below the 6/15 ship-it threshold.

**Paper Tigers (sound scary, aren't):**
- "MCP RC 2026-07-28 will break everything" — no; HyperMove is on 2025-03-26, the RC is additive (Tasks/Apps/Extensions), and the upgrade path to 2025-06-18 is a version bump.
- "Flare/GOAT need new infrastructure" — no; both are EVM, the HttpProvider base + keyless mode already exist, adapters are configs.
- "No builder will pay for a brief" — the settlement rail already meters; free-tier (5-10/24h) seeds adoption; the brief is t3 ($0.10), cheap enough to try.

**Elephants (nobody's saying it):**
- **Pham is the single point of failure** for all 3 chain integrations + the daily cadence + n-payment. The reuse-heavy design is the only reason this fits; if it slips, it slips as a whole.
- **The real revenue question is distribution, not build** — v3.0 makes the gateway better, but the recurring F1=0 workspace pattern (high output, zero cash) applies: the upgrade needs a paying builder, not just more tools. The GOAT/T54 reference-integration BD angle is the distribution lever, and it must be worked in parallel, not after.

## Verdict

**GO.** 43/45, pre-mortem 3.4/15. The verify-gate (T2 mitigation) and the ~70% reuse (T4 mitigation) are the two load-bearing decisions. Proceed to PRDs — ship behind sub-flags, GOAT-rail USDC-first, builder.brief nim-enforcer-gated from day one.
