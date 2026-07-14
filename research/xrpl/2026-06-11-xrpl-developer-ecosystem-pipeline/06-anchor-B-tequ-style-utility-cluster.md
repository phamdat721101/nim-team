# 06 — Anchor B: `*.phamnim.dev` Tequ-style utility cluster

> Three small focused web tools at our personal subdomain, mirroring Tequ's `*.tequ.dev` pattern. Each tool solves exactly one specific developer/user pain in <1 000 LOC. No platform ambition. No token. No freemium tier. Just useful. **Gstack 41/45.**

## The Tequ-pattern lock

| Tequ utility | Pain it solves | Audience |
|---|---|---|
| `xrpl-tax.tequ.dev` | XRPL → Cryptact CSV for JP tax filing | JP retail XRP holders |
| `jed.tequ.dev` | Jed McCaleb XRP balance monitor | XRP-FUD-watchers |
| `trustline-checker.tequ.dev` | Detect scam/inactive trust line issuers | XRPL wallet users |
| `xrpeasynft.com` | 0%-fee NFT marketplace (JP-focused) | JP NFT collectors |

**The pattern is small + focused + free + native-language audience.** Each tool earns a small slice of community visibility; reputation compounds across all 4. None of them tries to be a platform.

## Our 3 utilities (the v0.1 cluster)

| URL | Pain it solves | Primary audience | Effort | Tequ analogue |
|---|---|---|---|---|
| **`x402.phamnim.dev`** | Browse paid-MCP catalog on XRPL with RLUSD price quotes + "try free" preview | XRPL agentic-AI developers (global) + Vietnamese developer audience via OverGuild | ~7h | (no direct analogue — net-new) |
| **`amm-v2.phamnim.dev`** | Simulate XLS-547 AMM v2 curves (ConstantProduct vs ConcentratedLiquidity vs StableSwap vs Binned) before activation | XRPL DeFi devs anticipating XLS-547 | ~8h | XRPSwap |
| **`rlusd-calc.phamnim.dev`** | RLUSD multichain cost + trust-line + reserve calculator (XRPL native + 5 EVM chains) | XRPL devs + RLUSD treasury holders | ~7h | xrpl-tax + trustline-checker |

**Total Anchor B: ~22h over Days 1-30.** Each tool ships in ~3 days end-to-end (design → code → deploy → tweet).

## Common architecture (reuse maximization)

All 3 tools share:
- **Hosting:** Vercel free tier (deploys via GitHub Actions on push to main)
- **Frontend:** Next.js 15 + Tailwind + shadcn/ui (matches our existing OpenX frontend stack — zero new tooling)
- **Backend:** Vercel serverless functions reading from XRPL public APIs (s1.ripple.com / xrplcluster.com / xrpl-mainnet) + our existing `xrpl-builder` MCP server when needed
- **Data:** Live from XRPL — no caching layer beyond Vercel CDN edge cache (60s TTL is enough for 99% of queries)
- **i18n:** English + Vietnamese (matches Anchor C2 audience); Japanese as Day-90 stretch goal
- **Analytics:** Plausible (privacy-first, no cookie banner, free tier; matches OpenX privacy posture)
- **License:** MIT, monorepo at `github.com/phamdat721701/phamnim-utilities/{x402,amm-v2,rlusd-calc}`

**Total shared infra cost:** $0/mo (all free tiers). At Day-90 target traffic (~800 weekly visitors total), still $0.

## Utility 1 — `x402.phamnim.dev` (paid-MCP catalog browser for XRPL)

### What it does

Single-page browseable catalog of every paid-MCP service we know about that speaks the XLS-x402 envelope (or the closest pre-XLS approximation today). Search, filter, "try free" preview, RLUSD price quote per call.

### User flow (5 screens)

```
Screen 1 — Landing
  Hero: "Browse paid AI tools on XRP Ledger. Pay with RLUSD."
  CTA: "Browse the catalog →"
  Footer: small note "Built by @phamnim · powered by XRPL · MIT"

Screen 2 — Catalog
  Search bar + filters (category, max price, TEE-required y/n)
  Card grid: each card = one MCP service with title, 1-line desc,
    per-call RLUSD price, "try free" button, TEE provider badge

Screen 3 — Service detail
  Full description (markdown rendered)
  Code snippets in 3 languages (TypeScript via n-payment, Python via xrpl-py, raw XRPL JSON-RPC)
  Live last-7-days call count (read from XRPL via service operator's account)
  TEE attestation provenance link (Phala / Atoma / Aizel / Bedrock)

Screen 4 — Try free
  WalletConnect / Privy / Xaman wallet picker
  Submit a sample request — free tier (rate-limited, no payment)
  See attested response + signing-address verification

Screen 5 — How it works
  Walks through the XLS-x402 envelope (links to Anchor A's discussion thread)
  Inline diagram of request → payment → attestation → receipt
  "Build your own" CTA → links to npm i n-payment + GitHub repo
```

### Data sources

- **Catalog content:** static JSON file in repo (Day 1 ships with ~10 entries — our own n-payment + OpenX + 8 hand-curated services from xrpl-builder's tool list)
- **Live call counts:** Vercel function reads `account_tx` for each service's XRPL account, filters by Memo type `x402-receipt`, counts last 7 days
- **RLUSD price:** RLUSD/USD = 1.00 (canonical) for v0.1; fetch from CoinGecko if depeg
- **TEE attestation verification:** for Phala-attested services, fetch the Phala-cloud attestation endpoint for the signing-address

### Why it works (Gstack reasoning)

- **F2 convergence:** xrpl.org agentic-transactions section is live but has no catalog → empty space
- **F6 reflexive loop:** every page links to Anchor A (XLS-x402) which links to n-payment which links to Anchor C2 tutorials
- **F10 convenience moat:** "one URL, one answer" — buyer types `x402.phamnim.dev`, sees catalog in <1 second
- **F11 composability:** any new XLS-x402-compliant service auto-shows up if we add their entry to the JSON catalog (PR-based discovery)

### Day-30 success criteria

- 10+ catalog entries live
- 50+ unique weekly visitors
- 5+ "try free" submissions executed
- One DM thread with @_tequ_ or @dangell7 acknowledging the tool

## Utility 2 — `amm-v2.phamnim.dev` (XLS-547 curve simulator)

### What it does

Interactive simulator for XLS-547 AMM v2 curves. Buyer/dev plugs in pool parameters, picks a curve (ConstantProduct / ConcentratedLiquidity / StableSwap / Binned), and sees:
- Implied price as a function of pool state
- Slippage curve at varying trade sizes
- Cost vs realized output for a $X trade
- LP fee accumulation projections
- Side-by-side comparison of all 4 curves on the same trade

**Why now:** XLS-547 is in draft (May 26 2026, Angell + Thpt). Spec is public on `XRPLF/XRPL-Standards/discussions/547`. **No simulator exists today.** First-mover wins the canonical visualization tool — same pattern as Tequ's XRPSwap was the first XRPL token swap UI.

### Tequ analogue

`XRPSwap` (Tequ's TS pinned repo) — XRPL token swap UI. Our `amm-v2.phamnim.dev` is the same shape (small, focused, XRPL-DEX-adjacent) but addresses the next-generation curve before activation.

### User flow (3 screens)

```
Screen 1 — Curve picker
  4 cards: ConstantProduct, ConcentratedLiquidity, StableSwap, Binned
  Each card has a 1-line description + "explore →"
  Footer: "Specification: XLS-547 by Denis Angell + Roman Thpt"

Screen 2 — Simulator
  Pool params on left (asset A, asset B, total liquidity, curve params)
  Trade input on right (amount in, asset direction)
  Live chart: price curve, slippage, output amount
  Tabs to switch curves while keeping the same pool state

Screen 3 — Compare
  Same trade size + pool state across all 4 curves
  Bar chart: realized output, LP fees earned, slippage %
  "Best for your trade: <curve>" recommendation
```

### Data sources

- **Curve math:** implemented client-side in TS (no server roundtrip). All 4 curve formulas from XLS-547 spec
- **Live RLUSD/XRP/USDC pool data:** once XLS-547 activates (target Q4 2026 or later), fetch real pool state from XRPL via `amm_info`. Pre-activation: synthetic example pools loaded from JSON
- **Comparison benchmarks:** Uniswap v2/v3 + Curve Stable + Trader Joe LB published formulas, cited inline

### Composability with Anchor A

XLS-x402 references XLS-547 in its "settlement section" — when XLS-547 activates, an x402 request can specify which curve to route through. **`amm-v2.phamnim.dev` becomes the canonical "pick your curve" UI for x402 buyers.**

### Day-30 success criteria

- 4 curves correctly simulated (validated against published reference impls)
- 30+ unique weekly visitors
- 1 mention from Angell or Thpt (the XLS-547 authors) acknowledging the tool

## Utility 3 — `rlusd-calc.phamnim.dev` (RLUSD multichain calculator)

### What it does

Single-page tool that answers 4 questions for an RLUSD user/dev:
1. **How much will the trust line cost?** (XRPL: 2 XRP base reserve + 0.2 XRP per trust line)
2. **How does trust-line cost compare across chains?** (XRPL native vs the 5 EVM chains via Wormhole NTT)
3. **What's the cheapest RLUSD send corridor for $X amount?** (XRPL Payment vs Ethereum mainnet vs Base vs Optimism vs Ink vs Unichain)
4. **Is this RLUSD issuer the canonical one?** (subsumes Tequ's `trustline-checker.tequ.dev` pattern)

### Tequ analogue

`xrpl-tax.tequ.dev` (small focused calculator) + `trustline-checker.tequ.dev` (issuer validation) — combined into one page.

### User flow (1 screen + drilldowns)

```
Screen — RLUSD calculator
  Top: "Calculate the cheapest way to send RLUSD"
  Input: amount in USD + source chain + destination chain
  Output (live, ~1s):
    - Total cost (gas + protocol fees)
    - Path: native vs Wormhole NTT bridge corridor
    - Trust-line cost on destination (if XRPL)
    - Recommendation: "Cheapest: <corridor> at $<x>"
  Below the fold:
    - "Is your issuer canonical?" lookup widget (issuer address input)
    - Educational section: "What's a trust line?" / "How does Wormhole NTT work?"
    - Code snippets in 3 languages (TS/Python/raw)
```

### Data sources

- **Gas oracles:** Etherscan + Arbiscan + Optimistic Etherscan + Base scan + n-payment's existing chain registry
- **XRPL fees:** live from `server_state` (≈10 drops typical)
- **Wormhole NTT routing cost:** read from our existing `n-payment/src/wormhole/ntt-client.ts`
- **Canonical RLUSD issuer:** hardcoded `rMxAZJSjAuJBwbsfFVgUyAfGJzaH71kkqr` for XRPL; lookup table for the 5 EVM chains (from `n-payment/src/wormhole/deployments.ts`)

### Why it works (Gstack reasoning)

- **F1 cash flow:** funnels users to n-payment SDK ("Want to do this in code? `npm i n-payment`")
- **F3 asymmetric "only X":** no other RLUSD multichain calculator exists today
- **F10 convenience moat:** one URL, one answer — beats hand-calculating across 6 chain explorers
- **F11 composability:** consumes n-payment's wormhole + xrpl + flare modules; no new infra needed

### Day-30 success criteria

- 50+ unique weekly visitors
- 1+ user reports they used the corridor recommendation in production
- 1+ inbound DM asking about RLUSD/Wormhole NTT integration → routes to n-payment SDK lead-gen

## Why these 3 utilities (and not 4 or 2)?

**Why not a 4th?**
- A 4th tool (e.g., XLS-96 Confidential Transfer simulator, or a Lending Protocol vault calculator) would push effort to ~30h and overlap timelines with Anchor A's 28h
- 3 tools is exactly Tequ's pattern at year 2-3 of his journey (he had `jed.tequ.dev` + `xrpl-tax.tequ.dev` + `trustline-checker.tequ.dev` before adding `xrpeasynft.com`)
- 4th utility logged for Day-90+ (likely Lending Protocol-related once activation lands)

**Why not 2?**
- 2 tools doesn't sufficiently demonstrate the *cluster* pattern; community visibility comes from breadth across distinct user journeys
- The 3 utilities cover 3 distinct buyer personas (developer / DeFi user / treasury holder) — drops one and we lose 33% of audience surface

## Cross-utility composition (the cluster compounds)

Each tool links to the other two in its footer + "related tools" section. A buyer who lands on `rlusd-calc.phamnim.dev` to compute trust-line cost discovers `x402.phamnim.dev` to find paid services to use the RLUSD with, then `amm-v2.phamnim.dev` to understand the AMM routing layer. **3 tools → 3-deep funnel into our SDK.**

Header navbar (shared component) on all 3 sites:
```
[ phamnim utilities ]   x402   amm-v2   rlusd-calc   ·   docs   ·   github
```

## Pipeline integration

| Anchor A artifact | How Anchor B utility supports it |
|---|---|
| XLS-x402 discussion thread | `x402.phamnim.dev` is the live demo of the spec — every comment can cite the running tool |
| n-payment v0.25 reference impl | `rlusd-calc.phamnim.dev` is a non-trivial consumer of v0.22+v0.24+v0.25 modules |
| Wave 9 grant submission | All 3 utilities live = "shipping community public goods" credibility |
| Community AMA | Demo flow: open `x402.phamnim.dev`, click "try free" on an entry, show the XLS-x402 envelope live |

## Risks specific to Anchor B

| Risk | Severity | Mitigation |
|---|---|---|
| Tools don't get traffic (<10 weekly visitors each) | Medium | Cross-link aggressively from Anchor A discussion thread + our 12 Vietnamese tutorials + DMs to @_tequ_ + Angell + Thpt |
| Vercel free tier hits limits | Low | Day-90 target ~800 weekly visitors total = well under free tier |
| XLS-547 spec changes mid-build, breaking `amm-v2.phamnim.dev` simulator | Low | Track XRPLF/XRPL-Standards/discussions/547 weekly; design simulator to be spec-version-aware |
| Our RLUSD canonical-issuer hardcode goes stale | Low | Re-deploy on issuer rotation event (very rare; RLUSD is multi-year stable) |
| User trusts the tool then we go offline | Medium | Open-source the entire monorepo so anyone can self-host; Vercel uptime SLA acceptable for our scale |

## Day-30 / 60 / 90 KPIs (cluster aggregate)

| Metric | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Total weekly unique visitors (3 sites) | 100 | 350 | 800 |
| Catalog entries (`x402.phamnim.dev`) | 10 | 25 | 50 |
| Curve simulator runs (`amm-v2.phamnim.dev`) | 50 | 250 | 800 |
| RLUSD calculator queries (`rlusd-calc.phamnim.dev`) | 100 | 500 | 1 500 |
| Inbound n-payment SDK lead from utilities | 3 | 12 | 30 |
| @_tequ_ / Angell / Thpt acknowledgment of any utility | 0 | 1 | 2+ |

## Critical insight (the single sentence)

> *Three small tools at `*.phamnim.dev` — `x402.phamnim.dev` (paid-MCP catalog) + `amm-v2.phamnim.dev` (XLS-547 curve simulator) + `rlusd-calc.phamnim.dev` (RLUSD multichain calculator) — exactly mirror Tequ's `*.tequ.dev` cluster pattern, ship in 22h total, address 3 distinct empty-space tooling gaps from `02-` of this session, and compound directly into the Anchor A standards-authorship credibility loop.*
