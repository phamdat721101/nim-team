# 03 — Market position & competitor matrix

> *AutoResearch 8-segment refresh focused on the agent-payment vertical, June 2026 deltas. 12-row competitor matrix scored against HyperMove's 8 defining capabilities. Combined with the 5-frame convergence window from yesterday's 06-23 brief, the market state validates the "Q3 2026 is the exact window to ship hypermove.dev" call.*

## 1. AutoResearch refresh — 8 segments (June 2026)

### S1 — Agent payment rails

| Project | Q2/Q3 2026 update | n-payment / HyperMove fit |
|---|---|---|
| **x402 (Coinbase / Linux Foundation)** | 165M annual txns in 2026 (peaked 731K/day Dec 2025, -90% by Feb 2026); now in "post-hype, pre-utility" window | n-payment ships the only multi-chain x402 adapter (Base + Arbitrum + GOAT + XRPL + Stellar + Solana) |
| **Coinbase agentic.market** | New "Bundle" composition pattern + Featured Sellers tier added Q2 | hypermove.dev `/registry` is the cross-marketplace alternative for Mode B hosted dApps |
| **Morph Network** | AltFee HMAC scheme stable; mainnet traction in Bitget hackathon cohorts | n-payment ships `adapters/morph-x402.ts` |
| **Stellar MPP + x402** | OpenZeppelin Channels SDK reaches Mainnet Apr 2026 | n-payment ships `stellar/channels-client.ts` + `adapters/stellar-mpp.ts` |
| **SpaceRouter / SpaceCoin** | $SPACE pre-TGE; residential proxy gateway launched Q2 | n-payment ships `spacerouter/{gateway,escrow,client}.ts` |
| **Circle Nanopayments** | Gateway production; gas-free USDC live on 5 chains | n-payment ships `adapters/circle-gateway.ts` |
| **AP2 (Google / FIDO)** | Verifiable intent spec stabilizing | n-payment ships `ap2/index.ts` |
| **L402 (Lightning)** | Status: unchanged. Lightning ecosystem stays Lightning-vertical. | not integrated; opportunity-cost low |

### S2 — Agent identity & reputation

| Project | Update | HyperMove fit |
|---|---|---|
| **ERC-8004 Trustless Agents** | Deployed to 6 chains by Jun 4 (incl. Celo Mainnet + Sepolia); 8004scan integration with GOAT confirmed | n-payment v0.25 ships ERC-8004 helpers for Celo + Base + Arbitrum; HyperMove unifies with x402 via single config |
| **Skyfire KYA** | KYA spec v0.2 published Q2 | adjacent; not yet integrated, low priority |
| **Crossmint Agent Wallets** | New chain support (Sui + Stellar) Q2 | adjacent; HyperMove competes upstream of wallet primitives |
| **Visa / Mastercard Agent Pay (AP4M)** | Mastercard announced AP4M Jun 10 with 30+ partners; Ripple + RLUSD named | RLUSD-as-x402-asset adapter in n-payment already supports XRPL + 5 EVMs |
| **Catena Labs (Sean Neville)** | Regulated agent-FI charter progress; pre-license | watch-list |

### S3 — A2A commerce & marketplaces

| Project | Update | HyperMove fit |
|---|---|---|
| **Virtuals Protocol + ACP (ERC-8183)** | Arbitrum txn volume sustained Q2; ACP version stable | n-payment supports Arbitrum + agent-commerce types in `src/agent/` |
| **Olas mech.market** | Task volume growing; OLAS staking adopted | adjacent marketplace |
| **Theoriq (ChainML)** | $THQ post-launch; product traction modest | adjacent |
| **Halliday AWP** | Post-a16z funding announcement; pre-traction | adjacent |
| **Coinbase AgentKit + Bazaar** | New Bazaar discovery layer Q2 | n-payment v0.X integrates via `src/bazaar/` |

### S4 — Trading agents & DeFAI

| Project | Update | HyperMove fit |
|---|---|---|
| **Bittensor SN8 (Taoshi)** | TAO emissions sustained | not directly competitive |
| **Almanak** | DeFi-agent platform updates | not directly competitive |
| **Giza / ARMA** | Agent infrastructure updates | watch-list |
| **Brian (askbrian.ai)** | Natural-language DeFi traction | watch-list |

### S5 — DeFi agents

| Project | Update | HyperMove fit |
|---|---|---|
| **Mozaic / dHEDGE / Sommelier / Enzyme** | Vault TVL flat to slightly down Q2 | not directly competitive (Pham's DeFi-agent product is a separate research track) |

### S6 — Intent / MEV / Solver

| Project | Update | HyperMove fit |
|---|---|---|
| **Anoma** | Intent architecture v2 launched Q1 | adjacent; HyperMove ships intent-style x402 via `ap2/` |
| **CoW / UniswapX / Across** | Solver competition stable | not directly competitive |

### S7 — Portfolio management

Out of scope this session.

### S8 — Theses & VC

| Source | Update | HyperMove fit |
|---|---|---|
| **a16z crypto** | "$1000 in 24h" agent-economy thesis sustained; June 2026 Substack drop | HyperMove ships the closest production-grade SDK to the thesis |
| **Tiger Research Payments 3.0** | New report Apr 2026 | n-payment is the only multi-protocol SDK in the report's "8 standards" table |
| **Messari Q2 2026 agent-economy** | Coverage of x402 + ERC-8004 + AP2 | n-payment is the only consumer SDK speaking all three |
| **CoinFund decentralized-AI thesis (Brookman)** | "Harness is the missing product category" — Jun 11 podcast | HyperMove is a *payment-harness*, not a trading-harness — clear category fit |

## 2. Three-layer agent commerce stack (Q2 2026, locked)

| Layer | Standard | Owner | HyperMove role |
|---|---|---|---|
| **Discovery / Coordination** | Google A2A | Google | HyperMove `/registry` cross-links A2A-compatible MCPs |
| **Tool surface** | Anthropic MCP | Anthropic / OSS | HyperMove `@phamnim/web3-webmcp` is the only client-side web3-aware MCP SDK in this layer |
| **Settlement** | Coinbase / Cloudflare / Linux Foundation x402 | Coinbase + LF | HyperMove n-payment is the only multi-chain, multi-protocol consumer/provider SDK in this layer |

**Strategic implication**: HyperMove sits at the **intersection of layer 2 and layer 3**, where 13K+ MCP servers on GitHub speak the tool-surface side but **zero** speak both web3-client-side AND multi-chain payment-settlement simultaneously.

## 3. Competitor matrix — 12 rows × 8 capabilities

Scoring: ✓ = ships in production · ◐ = partial / docs-only · ✗ = not in product.

| Competitor | Multi-chain (≥3) | Multi-protocol (≥3) | Client-side WebMCP | x402-USDC paywall | OWS-style vault | BTC-as-treasury | ERC-8004 identity | No-code portal |
|---|---|---|---|---|---|---|---|---|
| **HyperMove (n-payment v0.29.1 + WebMCP v0.3)** | ✓ (27) | ✓ (14) | ✓ (browser-native) | ✓ | ✓ (CAIP-2 11 families) | ✓ (PegBTC/just-in-time) | ✓ (Celo/Base/Arb) | ✓ (`/portal`) |
| **Coinbase x402 + AgentKit** | ◐ (Base + Solana) | ◐ (x402 only) | ✗ (server-side MCP only) | ✓ | ✗ | ✗ | ✗ | ✗ |
| **AgentCash** | ✓ (5 EVMs + Solana) | ◐ (x402 only) | ✗ | ✓ | ◐ (SIWX, not OWS) | ✗ | ✗ | ◐ (docs only) |
| **BlockRun** | ✓ (4 EVMs) | ✓ (x402 + ClawRouter MIT) | ✗ | ✓ | ✗ | ✗ | ✗ | ◐ (admin only) |
| **MoonPay Agent SDK / OWS** | ✓ (11 families via OWS) | ◐ (USDC-Base via MoonPay) | ✗ | ◐ | ✓ (OWS standard) | ✗ | ✗ | ✗ |
| **Skyfire KYA** | ◐ (Base + 2 others) | ✗ | ✗ | ◐ | ✗ | ✗ | ◐ | ✗ |
| **Crossmint Agent Wallets** | ✓ (8 chains) | ✗ | ✗ | ✗ | ◐ (MPC vault) | ✗ | ✗ | ✓ (no-code wallets) |
| **Stripe Machine Payments** | ✗ (fiat / Stripe rails only) | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |
| **Olas mech.market** | ◐ (Gnosis + Base) | ◐ | ✗ | ◐ | ✗ | ✗ | ✓ | ◐ |
| **Theoriq (ChainML)** | ◐ (Base + Arb) | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| **Halliday AWP** | ◐ | ◐ (AWP-style) | ✗ | ◐ | ✗ | ✗ | ✗ | ✗ |
| **Virtuals Protocol ACP** | ◐ (Arbitrum only) | ✗ | ✗ | ✗ | ✗ | ✗ | ◐ | ✓ |
| **PayKit / Tempo** | ◐ | ◐ | ✗ | ◐ | ◐ | ✗ | ✗ | ✗ |

**Read of the matrix**: HyperMove is the **only entrant with ✓ in all 8 columns**. The closest competitor (AgentCash) covers 4 of 8. The next closest (Coinbase x402) covers 3 of 8. The structural moat is *composition of primitives nobody else has fully composed*, not a single feature.

## 4. Empty-quadrant analysis

Three empty-quadrant wedges hypermove.dev fills that **no competitor occupies**:

### 4.1 Web3 client-side MCP

Every existing MCP server is server-side + pull-only. WebMCP is the client-side spec (Chrome 146 native, Feb 2026 launch). `@phamnim/web3-webmcp` is the only SDK that ships both client-side primitives AND a server-side companion emitter, AND wires the `payment.x402` primitive directly into a multi-chain payment client.

### 4.2 Multi-rail agent payments

n-payment is the only SDK speaking x402 + MPP + Stellar Channels + XRPL x402 + Cosmos MsgSend + Soroban + Wormhole NTT + LayerZero OFT + Skip + Circle Gateway from one config. The closest alternative is to glue 3-5 single-protocol libraries by hand, which is exactly the *"hundreds of lines of boilerplate"* problem the canonical HyperMove article calls out.

### 4.3 Mode A 100% self-host vs Mode B 90/10 hosted-proxy

Every other paid-MCP service makes the dApp owner choose one. WebMCP v0.2 ships both with **identical code on the dApp side** — the difference is whether the `<script>` is a self-hosted IIFE bundle (Mode A) or a `https://hypermove.dev/h/<domain>/webmcp.js` reference (Mode B). The dApp owner can switch with zero code change. **Nobody else ships both.**

## 5. Why `hypermove.dev` is the right consolidation domain (not n-payment.dev or web3-webmcp.dev)

| Option | Verdict | Reason |
|---|---|---|
| `n-payment.dev` | reject | Single-product domain. Doesn't capture the WebMCP composition story. Doesn't carry the grant-funded brand recognition. |
| `web3-webmcp.dev` | reject | Single-product domain. Doesn't capture the payment-settlement story. Awkward grammatically. |
| `phamnim.dev` | reject | Personal domain. Doesn't carry the product narrative. Already used as the cluster-parent (`x402.phamnim.dev`, `amm-v2.phamnim.dev`). |
| `agent-payments.dev` | reject | Too generic. Defensibility is weak. Likely already taken. |
| `bitcoin-payments.dev` | reject | Excludes the multi-chain story. Misses the LayerZero / Wormhole NTT angle. |
| **`hypermove.dev`** | **LOCK** | Carries the GOAT-funded brand recognition (the article gave us the name for free). Composable with the "Move" semantic (moving capital). Short. Memorable. Available. Doesn't lock into one chain (despite the GOAT funding context). |

## 6. What this matrix changes for the PRD package

The competitor matrix tells us **which features to over-invest in for differentiation** and **which to under-invest in for parity**:

- **Over-invest** in Mode B hosted-proxy (Sprint 3) — only HyperMove ships both modes. This is the strongest single moat.
- **Over-invest** in the homepage live-agent cinematic (Sprint 2) — only HyperMove can run the demo in-page because only HyperMove ships client-side WebMCP. AgentCash + BlockRun can't show their flow on their own marketing site.
- **Over-invest** in the no-code `/portal` wizard (Sprint 2) — Stripe Machine Payments + Virtuals ACP + AgentCash have onboarding wizards but **none paste-a-URL-and-get-a-paid-MCP** in 5 minutes.
- **Parity-only** in ERC-8004 helpers (Sprint 1 docs) — Olas already ships ERC-8004; matching is enough.
- **Parity-only** in the 5-minute quickstart docs (Sprint 1) — Coinbase + AgentCash have quickstarts; we just need to be at least as clean.
- **Defer** ERC-8004 cross-chain identity bridge to v2 (post-Day-30) — the Celo Connect Day-90 angle covers this.
- **Defer** Multi-language SDK ports (Python, Rust, Go) to v2 — n-payment's TypeScript-first MIT distribution is enough for Day-90.

## 7. Predictions (90 days)

| Prediction | Confidence | Falsifier |
|---|---|---|
| At least 1 of (Coinbase, AgentCash, BlockRun) ships a copycat "Mode A/Mode B dual install" by Day-60 | medium | None of them ships within 60 days |
| Chrome 146 stable ships WebMCP late Q3 (Sep-Oct 2026) | medium | Chrome 146 stable lands without WebMCP |
| GOAT Network announces the 3rd Builder Grant by Day-30 | medium-high | No 3rd grant by Day-30 |
| At least 1 dApp on the Coinbase AgentKit marketplace registers Mode B on hypermove.dev by Day-90 | low-medium | Zero AgentKit dApps on `/registry` by Day-90 |
| Anthropic Skills Catalog features at least one HyperMove-generated MCP by Day-180 | low | No Anthropic feature by Day-180 |
| Stripe Machine Payments adds a "crypto rail" partner integration by Q4 2026 | low | Stripe stays fiat-only through Q4 |

End of market position & competitor matrix.
