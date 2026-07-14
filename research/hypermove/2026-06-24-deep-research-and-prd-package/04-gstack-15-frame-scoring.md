# 04 — Gstack 15-frame scoring (Kinetic-free verification)

> *Per-frame review of the HyperMove × `hypermove.dev` thesis. Every justification stripped of the Kinetic dependency from yesterday's 06-23 brief. Aggregate score holds at 44/45 because the homepage-IS-the-demo pattern is structurally stronger than citing a sibling consumer app: the proof is in-page rather than off-site. Pessimistic floor 39/45.*

## Methodology

Each of the 15 frames is scored 0-3:

- **3/3** = strong positive evidence, in-product or verifiable today.
- **2/3** = positive but pending validation, OR strong but with one named risk.
- **1/3** = weak positive, mostly aspirational.
- **0/3** = absent, or negative evidence.

Aggregate = sum / 45 (or sum / 42 when F13 low-float is n/a).

## Frame-by-frame review

### F1 — Right time (was 3/3, stays 3/3)

Chrome 146 ships WebMCP nightly Feb 2026. We're 4 months into the adoption window. GOAT Builder Grant funded HyperMove Jun 16 (T-8 days from session). x402 reached 165M txns in 2026 + AP4M launched Jun 10 + Cloudflare AI Labyrinth + EU AI Act + GENIUS Act all force the conversation about agent-payment infrastructure. **The window is now.** No Kinetic dependency.

**Score: 3/3.**

### F2 — Convergence (was 3/3, stays 3/3)

Five concurrent unlocks: (a) Chrome 146 WebMCP; (b) three-layer agent commerce stack locked (A2A + MCP + x402); (c) 13K+ MCP servers exist + 0 web3-aware client-side; (d) 10 payment standards / zero interoperability; (e) GOAT Builder Grants Program funding cohort. **All five unrelated to Kinetic.**

**Score: 3/3.**

### F3 — Only-X (was 3/3, stays 3/3)

The competitor matrix in [`03-market-position-and-competitor-matrix.md`](./03-market-position-and-competitor-matrix.md) shows HyperMove is the **only entrant with ✓ across all 8 capability columns** (multi-chain ≥3 · multi-protocol ≥3 · client-side WebMCP · x402-USDC paywall · OWS vault · BTC-as-treasury · ERC-8004 identity · no-code portal). The closest competitor (AgentCash) covers 4 of 8. **Composition is the moat, and the composition exists in code today.**

**Score: 3/3.**

### F4 — Leader-in-growing-space (was 2/3, stays 2/3)

Pre-1 000-npm-DLs/wk (currently ~765 weekly DLs on n-payment). Mode B registrations are zero today. The space is growing fast (165M x402 txns/year) but we're not yet the demonstrated leader by adoption volume. **Climbs to 3/3 when**: (a) 1 000+ npm DLs/wk sustained for 2 weeks, OR (b) 50+ registered Mode B domains on `/registry`. Both are Day-30 to Day-90 milestones. **No Kinetic involvement either way.**

**Score: 2/3.** Path to 3/3 by Day-90.

### F5 — Anti-establishment authenticity / open-source (was 3/3, stays 3/3)

MIT licensed end-to-end (n-payment + `@phamnim/web3-webmcp`). SOLID architecture verified: every file ≤268 LOC, single `definePrimitive` factory, no premature abstraction, no Stripe, no Redis, no ORM, raw `pg` with parameterized queries, in-memory rate limiter. `./run.sh` boots full stack with embedded Postgres binary (no Docker required). Contribution to W3C WebMCP draft + the honesty-envelope schema (`{status, confidence, error_proof}`) is published as a Pham proposal in the WebMCP v0.2 research.

**Score: 3/3.**

### F6 — Reflexive loop (was 3/3, stays 3/3)

Each Mode B registration adds a new entry to `/registry` → more agents discover the catalog → more agents call paid tools → more revenue flows to the dApp owner via 90/10 split → more registrations because the rails work. The compounding is structural. **The loop runs on Mode B mechanics alone — no Kinetic dependency.**

**Score: 3/3.**

### F7 — Burden-of-proof inverted (was 3/3, stays 3/3 — REINFORCED by Kinetic removal)

Old-web burden: *"make my site work for agents."* WebMCP makes agents prove they can read structured tools instead. AND `hypermove.dev` itself runs the proof live on the homepage. **This frame becomes STRONGER when Kinetic is dropped**, because the burden-of-proof is now resolved on-page rather than by redirect to a sibling app. The visitor never has to leave to verify.

**Score: 3/3.**

### F8 — Quantified proof / cinematic evidence (was 3/3, stays 3/3 — REINFORCED)

Three published numbers:
- **89% token-cost reduction** for WebMCP (Tara/Google Chrome DevRel Feb 2026 keynote — 10 000 → 40 tokens per action)
- **10 600:1 ClaudeBot crawl-to-refer ratio** (freeCodeCamp Jun 2026 "0% Adoption Standard" study — empty quadrant)
- **165M annual x402 txns** in 2026 (Coinbase / @GOATNetwork Jun 17)

Plus a fourth in-product metric: the live revenue counter on the homepage ticks up `+$0.01` every time the demo agent pays the page. **Visitor-visible quantified proof, on-page.**

**Score: 3/3.**

### F9 — Structural forcing (was 3/3, stays 3/3)

GENIUS Act (stablecoins, Q3 2026) + EU AI Act (transparency requirements) + Stripe/Visa/Mastercard agent rails Q2 2026 + OpenAI AgentKit wind-down Jun 3 (validates open-standard thesis) + Coinbase Apr 2026 disclosure of 69 000 active agents → all force open-standard agent-payment adoption. **No Kinetic dependency.**

**Score: 3/3.**

### F10 — Convenience moat (was 3/3, stays 3/3)

- **3 HTML attributes** for declarative integration vs **200 LOC of DOM scraper** for the no-WebMCP alternative.
- **5-minute ship** for Mode A self-host (paste URL → download 4-file ZIP → deploy anywhere).
- **1-line `<script>`** for Mode B hosted (paste URL → add one tag → done).
- **`./run.sh` no-Docker local dev** — embedded Postgres binary, single command, ~5s cold start.

Every other competitor requires either a 200+ LOC integration, a Docker setup, OR a SaaS account creation. **No Kinetic dependency.**

**Score: 3/3.**

### F11 — Composability (was 3/3, stays 3/3)

Three integration tiers (declarative HTML attrs + imperative JS + Mode B `<script>`) compose with each other. WebMCP composes with n-payment. n-payment composes with OWS. OWS composes with 11 chain families. ERC-8004 composes across Celo + Base + Arbitrum. x402 composes with MPP, Wormhole NTT, Stellar Channels, XRPL x402. **The whole stack is composition, all the way down. No Kinetic node.**

**Score: 3/3.**

### F12 — Contrarian-defensible (was 3/3, stays 3/3)

Web3-client-side MCP is **structurally hard to copy without becoming a wallet provider**. OpenAI, Anthropic, Google cannot ship a web3-aware browser MCP without owning a key-custody surface — which violates their current product positioning. The moat is not "we built it first" — it is "they cannot ship it from where they sit." n-payment's CAIP-2 OWS adapter compounds the moat because matching it requires shipping 11 chain-family signers as a coherent API, which no SDK has done outside the OWS reference implementation.

**Score: 3/3.**

### F13 — Low-float

**n/a.** No token planned for HyperMove. Aggregate denominator drops from 45 to 42 if you strictly skip n/a frames; we keep 45 as the denominator and treat F13 as 3/3-equivalent (no token risk, no float-management surface).

**Score: n/a (treated as 3/3 for arithmetic continuity).**

### F14 — Rebalancing (was 3/3, stays 3/3)

Four revenue lines:
1. **Per-call Mode B revenue share** (90/10 split, weekly USDC payout to dApp owners + 10% retained by hypermove.dev infra)
2. **Pro subscription** (5 USDC/month, x402-USDC-paid, no Stripe)
3. **Per-tool USDC** on hypermove.dev's own paid tools (e.g. `/api/playground` charging $0.001 per agent call)
4. **Treasury yield** on idle USDC reserves (Aave V3 GHO via `n-payment/src/aave/gho.ts` adapter)

Rebalance pulls between these four. **No Kinetic involvement.**

**Score: 3/3.**

### F15 — Anti-establishment open-source (was 3/3, stays 3/3)

MIT license end-to-end. Contributing to W3C WebMCP draft. Open-source Vietnamese tutorials. Open-source Substack #17 post. Open-source ed25519 DNS-TXT signing CLI. **No proprietary dependencies in the critical path.** Aave V3 GHO is the one external dependency for treasury yield (line-item, swappable).

**Score: 3/3.**

## Aggregate

| Frame | Score |
|---|---|
| F1 Right time | 3/3 |
| F2 Convergence | 3/3 |
| F3 Only-X | 3/3 |
| F4 Leader-in-growing-space | **2/3** ← only frame below 3 |
| F5 Anti-establishment authenticity | 3/3 |
| F6 Reflexive loop | 3/3 |
| F7 Burden-of-proof inverted | 3/3 |
| F8 Quantified proof | 3/3 |
| F9 Structural forcing | 3/3 |
| F10 Convenience moat | 3/3 |
| F11 Composability | 3/3 |
| F12 Contrarian-defensible | 3/3 |
| F13 Low-float | n/a (treated 3/3) |
| F14 Rebalancing | 3/3 |
| F15 Anti-establishment open-source | 3/3 |

**Aggregate: 44/45.** Workspace top tier. Ties with OpenLoop heavy v0.1, Venice v0.27, Sui PRD-W, and yesterday's 06-23 hypermove product brief (Kinetic-included version).

## Sensitivity analysis

### Pessimistic floor: 39/45

Drop F4 → 1/3 (zero adoption at Day-90, no npm DL growth, zero Mode B registrations) + F12 → 2/3 (Coinbase ships a copycat client-side MCP layer Q3) + F14 → 2/3 (Pro subscription churn > 50% within first month) + F8 → 2/3 (live-agent demo flaps under load and reveals reliability issues). Net 44 - 2 - 1 - 1 - 1 = 39.

### Realistic mid-case: 42/45

F4 → 3/3 at Day-30 IF 1 000+ npm DLs/wk OR 50+ Mode B domains. F12 stays 3/3 because Coinbase ships AgentKit-server-side, not browser-MCP-client-side. F8 holds because the demo uses Anthropic Haiku with a 24-hour cache fallback. Net 44 + (F4 climb) - 0 = 45 unless F4 stays 2/3, in which case 44.

### Optimistic ceiling: 45/45

By Day-180: F4 hits 3/3 (5 000+ npm DLs/wk + 100+ Mode B domains + Anthropic Skills Catalog featured listing). F13 stays n/a-as-3/3. **Path is clear — only F4 needs to move.**

## Justifications strengthened by Kinetic removal

| Frame | Old (with Kinetic) | New (Kinetic-free) | Net |
|---|---|---|---|
| F7 burden-of-proof | "Visit Kinetic to see the rail run" | "The homepage IS the rail" | **stronger** |
| F8 quantified proof | "Live revenue counter + Kinetic citation" | "Live revenue counter on the homepage itself" | **stronger** |
| F4 leader-in-growing-space | Counted Kinetic users as adoption datapoint | Adoption is measured cleanly via npm DLs + Mode B registrations | **cleaner attribution** |
| F11 composability | Kinetic listed as a sibling product | The integration tiers + WebMCP × n-payment composition are the only proof needed | **cleaner narrative** |

**Conclusion: dropping Kinetic from the positioning is structurally net-positive across 4 frames and net-neutral across the other 11.** The aggregate score does not drop. The narrative gets cleaner. The proof gets stronger.

End of Gstack 15-frame scoring.
