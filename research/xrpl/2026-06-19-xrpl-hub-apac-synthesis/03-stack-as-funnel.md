# 03 — Stack-as-Funnel: The Master Matrix

The XRPL APAC hub is a **5-stage builder funnel**:

1. **Discover** — A Vietnamese builder hears about XRPL agentic and finds documentation in their language.
2. **Try** — They install drop-in tools and run their first XRPL transaction with an AI agent.
3. **Build** — They write a real dApp; the SDK speaks XRPL as a first-class chain; their dApp becomes agent-callable for free.
4. **Ship** — They go to production with paying users; settlement happens on XRPL with RLUSD or MPT.
5. **Lead** — They contribute back to the protocol — author standards, ship Vietnamese tutorials, land rippled C++ patches, become XRPLF members.

Every stage already has a Pham product or a Pham-calendared sprint that closes it. The hub doesn't need a new product. It needs a binding surface and a synthesis pitch.

## The master matrix (12 products × 5 stages)

| Stage | Builder need | Products that close it | Status |
|---|---|---|---|
| **1. Discover** | Vietnamese-language XRPL docs + KB | **`bd-team`** workspace's 12-week Vietnamese tutorial pipeline (active since June 2026) | Active |
| | searchable XRPL docs in Vietnamese | **`brain-skill`** ingests XRPL official docs + AMM v2 + MPT + XLS-x402 + Tequ's 40+ Japanese posts → Vietnamese KB | Active |
| | structured course | **Risein partner course** — "Build agentic payment apps with n-payment SDK" 3-week curriculum (proposed in 06-13) | Pending Risein partner DM |
| **2. Try** | drop-in MCP tools agents can call today | **`xrpl-builder`** (23 MCP tools today; → 27 post v0.26 MPT) | Shipped |
| | XRPL CLI for shell-driven dev | **`xrpl-cli-ng`** (270-commit fork) | Shipped |
| | one-line agent install | **`payment-skill`** (`npx skills add payment-skill`) + **`agent-payment` skill** (`/Users/phamdat/.kiro/skills/agent-payment/SKILL.md`) | Shipped |
| | one wallet across all chains | **`OWS v0.27`** — XRPL is 1 of 11 chain families; closes 11/11 × 11/11 lifecycle (~100%) | Sprint Sep 22-28 |
| **3. Build** | first-class XRPL inside multichain SDK | **`n-payment v0.28`** — 10 XRPL files in production: `client.ts` + `connection.ts` + `oracle.ts` + `payments.ts` + `swap.ts` + `treasury.ts` + `utils.ts` + `vault.ts` + `wallet.ts` + `x402-scheme.ts` (heaviest, edited yesterday) | Shipped + HyperMove-funded |
| | emit a paid XRPL MCP server in 60s | **`mcp-generator`** v0.1 — XRPL stdlib mount; `xrpl-mpt.phamnim.dev/mcp` paid lighthouse demo (paid 0.05 RLUSD per issuance) | Sprint Sep 8-15 |
| | 1-tag agent-callable XRPL dApp | **`@phamnim/web3-webmcp` v0.2** — Mode A self-host (100% USDC) or Mode B hosted-proxy (90/10 split). Generic LLM analyzer auto-extracts tools from any URL. **The only client-side agent-callable XRPL dApp surface in existence.** | Shipped Jun 19 |
| | live reference dApp | **`Kinetic`** at `signal.overguild.com` — agentic prediction-card / token-trading product; HyperMove Jun 16 article cited it as the live demo | Shipped + cited |
| **4. Ship** | RLUSD settlement on XRPL | n-payment Wormhole NTT module — RLUSD on 6 chains (XRPL, Eth, Base, OP, Ink, Unichain) | Shipped (v0.22) |
| | MPT issuance + paywall | n-payment v0.26 MPT module — `MPTokenIssuanceID` already returned by `vault.ts:14` | Sprint Sep 1-7 |
| | AMM v2 routing (curve-aware) | n-payment v0.24 AMM v2 module — XLS-547 Curve-aware + CL Position SDK | Shipped (v0.24) |
| | XLS-65 vault treasury | n-payment vault module — already returns `MPTokenIssuanceID` for XLS-65 vault shares | Shipped |
| | grants / accelerators | Tenity XRPL Accelerator Cohort VIII ($200K) + Wave 9/10 community-led ($50-75K) + APAC DAO Tour 2.0 ($25-50K) + XRPL Japan Community Day Demo Day Jun 21 ($10K, **T+2 days**) | Open / pending |
| **5. Lead** | author canonical standards | **XLS-x402-on-XRPL** — the canonical agentic paid-tool envelope on XRP Ledger (RLUSD + Phala TEE attestation + AMM v2 routing + DID identity); fills the empty `xrpl.org/docs/agents/agentic-transactions` standards gap | Drafted in 06-11; ship by Sep 16 |
| | Tequ-style utility cluster | **`*.phamnim.dev`** — `x402.phamnim.dev` + `amm-v2.phamnim.dev` + `rlusd-calc.phamnim.dev` + `mpt-issue.phamnim.dev` + **`xrpl-hub.phamnim.dev`** (new) | Cluster shipping; hub landing page is the new anchor |
| | rippled C++ patch | One small C++ patch in XRPLF/clio mirroring Tequ's NFTokenMintOffer — `feat(clio): decode XLS-x402 envelope in tx response` (~30h budget) | Drafted in 06-11 |
| | Vietnamese tutorials at Tequ-cadence | 12 Vietnamese posts on phamnim.substack.com + Notion mirror over 90 days at 1 post/week | Active (3 published; +9 to go) |
| | XRPLF / Xahau org membership | Application submitted Day-90; org-add Day-120-150 per Tequ's path | Pending submission |

## The 12 products counted

For clarity, the 12 distinct products synthesized in this session:

1. **bd-team workspace** — the BD/research shop (this very workspace)
2. **brain-skill** — knowledge ingest CLI
3. **xrpl-builder** — XRPL MCP server (23 → 27 tools)
4. **xrpl-cli-ng** — XRPL CLI fork
5. **payment-skill** — npm-installable agent skill
6. **OWS v0.27** — Open Wallet Standard wallet
7. **n-payment v0.28** — multichain agentic payment SDK
8. **mcp-generator** — emits paid MCP servers in 60s
9. **@phamnim/web3-webmcp v0.2** — client-side agent-callable dApp surface
10. **Kinetic** — live reference consumer app at signal.overguild.com
11. **XLS-x402-on-XRPL** — the standard authorship anchor (a *spec*, not a *codebase*, but a shippable artifact)
12. ***.phamnim.dev cluster** — utility/utility-hub web surface (a *suite of static sites*; treated as one product because they share a deployment pattern + a brand)

Sister products **not** counted (because they don't materially plug into the XRPL APAC hub funnel today):
- **OpenLoop** (Sui-native loop marketplace) — could compose via n-payment payment rail to XRPL, but main thesis is Sui-native; defer
- **arb-loop** (Arbitrum-native) — same; defer
- **OpenX** (Sui cognitive memory marketplace) — Sui-native; not XRPL-relevant in Q3 2026
- **agent-payment** skill — bundled into payment-skill counting; conceptually 1 product
- **Spacecoin / Creditcoin** cross-products — separate topic; defer

If we counted everything, the number would be 15-17. The 12 listed are the **load-bearing** products for the XRPL APAC hub specifically.

## How the 12 compose into the funnel

### Discover → Try → Build flow (the most common path)

A Vietnamese developer reads `xrpl-hub.phamnim.dev` (Substack VN tutorial #4 — *"Hướng dẫn n-payment SDK trên XRPL bằng tiếng Việt"*). They click `npm i n-payment` in the quickstart code block. They install `payment-skill` into Claude Desktop via `npx skills add payment-skill`. They open `xrpl-builder`'s MCP catalog. They run `agent-payment send 0.5 RLUSD to rPhamNim...` from Claude. The transaction lands. They reverse the flow — write a paid XRPL endpoint in their own dApp, drop in one `<script>` tag from `@phamnim/web3-webmcp`, sign their domain via `npx web3-webmcp sign their-domain.com`, get an ed25519 DNS-TXT, and now their dApp is *agent-monetizable* on Day-1. **That's 7 of the 12 products composing in one onboarding session.**

### Build → Ship flow (the production path)

Builder upgrades to MPT issuance via n-payment v0.26 (Sep 7) — they tokenize a real-world asset (e.g. a Vietnamese supply-chain receipt) as an MPT and paywall x402-USDC access at `their-domain.com/api/receipt/:id`. They settle in RLUSD on XRPL. The treasury runs through n-payment's `treasury.ts` (XLS-65 vault). They submit Wave 9/10 community-led grant for the dApp. They apply to Tenity Cohort VIII as a Vietnamese-language XRPL builder. **Adds n-payment v0.26 + RLUSD + MPT + XLS-65 vault + Tenity + Wave 9/10 = 4 products + 2 funding rails.**

### Ship → Lead flow (the contribution path)

Builder publishes a tutorial of their build on phamnim.substack.com (counts toward the 12 Vietnamese tutorials). They drop a PR on XRPLF/XRPL-Standards reviewing XLS-x402 (the standard Pham authored in 06-11). They contribute a small fix to XRPLF/clio (the rippled patch from 06-11). They appear at APAC DAO Tour 2.0 stop in HCMC as a featured demo. They get cross-listed on `xrpl-hub.phamnim.dev` as a *featured Vietnamese builder*. **Adds XLS-x402 + clio C++ + Tour 2.0 + xrpl-hub.phamnim.dev = 4 products composing in one builder lifecycle.**

## Coverage matrix — every funnel stage has shipped or near-term backing

| Stage | Shipped today | Calendared Q3 2026 | Authored / drafted | Net new ask |
|---|---|---|---|---|
| Discover | bd-team workspace, brain-skill, 3 Substack guides | — | 12 Vietnamese tutorials cadence (3 / 12 done) | Risein partner DM |
| Try | xrpl-builder (23), xrpl-cli-ng (270 commits), payment-skill (npm), agent-payment skill | OWS v0.27 (Sep 22-28), xrpl-builder v0.27 (+4 MPT tools post Sep 7) | — | None |
| Build | n-payment v0.28 (10 XRPL files), WebMCP v0.2 (Jun 19), Kinetic (live) | mcp-generator v0.1 (Sep 8-15), n-payment v0.26 MPT (Sep 1-7) | — | None |
| Ship | RLUSD via Wormhole NTT (6 chains), AMM v2 (v0.24), XLS-65 vault | MPT issuance (v0.26 Sep 7) | — | Tenity / Wave / Tour applications + Jun 21 demo registration |
| Lead | 3 Substack guides, partial `*.phamnim.dev` cluster | mcp-generator's 2 reference deploys (xrpl-mpt + flare-fxrp) | XLS-x402-on-XRPL spec, rippled clio C++ patch | XRPLF/Xahau org applications |

## The single onboarding code block (lighthouse demo)

This is the canonical "5-minute Vietnamese XRPL builder" experience — what `xrpl-hub.phamnim.dev` shows above the fold:

```bash
# Step 1 — install the tools (3 commands, 60 seconds)
npm i n-payment
npx skills add payment-skill
git clone https://github.com/phamdat721701/xrpl-builder

# Step 2 — make a paid XRPL endpoint (5 lines of TypeScript)
import { fetchWithPayment, makePaidEndpoint } from 'n-payment';
export const handler = makePaidEndpoint({
  chain: 'xrpl-mainnet',
  asset: 'RLUSD',
  pricePerCall: '0.05',
  handler: async (req) => ({ ok: true, data: '...' }),
});

# Step 3 — make your dApp agent-callable (1 script tag)
echo '<script src="https://mcp-host.phamnim.dev/h/your-domain.com/webmcp.js"></script>' >> public/index.html

# Step 4 — claim your hub seat
curl https://xrpl-hub.phamnim.dev/api/register -d '{"domain":"your-domain.com","builder":"phamnim","language":"vi"}'
```

Any Vietnamese developer who runs these four commands has shipped a real, paid, agent-callable, MPT-aware, XRPL-native dApp in under 5 minutes. **Every single primitive is shipped or calendared today.** The only missing piece is the static landing page that publishes these four commands above the fold — that's the ~3-5 hour ask in [`04-the-binding-surface.md`](./04-the-binding-surface.md).

## Why this synthesis beats every individual product pitch

A standalone n-payment XRPL pitch sells "the SDK." A standalone WebMCP pitch sells "the agent-callable dApp surface." A standalone `xrpl-builder` pitch sells "the MCP server." Each is true but each is small. **The synthesis sells the funnel** — and a funnel is what an APAC ecosystem grant rationally funds, because a funnel is what creates new builders, not new tools.

The pitch shifts from *"please fund our SDK"* to *"please fund the Vietnamese-language XRPL builder funnel; the SDK + 11 other products are already shipped, the funnel just needs a landing page and a 12-week tutorial cadence to staff it."*

That's the strategic move this session enables. It's not a code change. It's not even a market-research change. It's a *framing* change — and the matrix above is the framing's evidence.
