# 01 — Build with all current products — 2026-06-29 XRPL signals

> How today's 4 NEW Critical signals + 32 sustained signals support building with the **6 active workspace products** (n-payment + xrpl-builder + payment-skill + paid-mcp.phamnim.dev + hypermove.dev + Vietnamese DevRel) and the **2 emerging products** (OpenX + Kinetic) — locked moves with effort, files, and ship dates.

## 0. Today's 4 NEW Critical signals re-mapped to product moves

| Signal | Product | Move | Effort | Window |
|---|---|---|---|---|
| **S1** — XLS-65 SAV at 22.86% leads XLS-66d Lending at 20% by 1 validator | **n-payment** | Split v0.26 MPT module: ship v0.26.0-rc.1 with vault-only primitives on XLS-65 activation; defer XLS-66d Lending integration to v0.27 | ~6h | Aug 15 (post-XLS-65 activation if pace sustains) |
| **S2** — Ripple MiCA CASP Luxembourg + T-2 to Jul 1 hard deadline + 30 EEA countries | **n-payment + paid-mcp.phamnim.dev** | Add Ripple Payments API EU-merchant adapter as `@n-payment/ripple-payments-eu` sub-package; cross-list in paid-mcp federator's EU corridor section | ~12h | Aug 5-11 (W6 sprint alongside @n-payment/onramp-coinflow) |
| **S3** — "Every Ripple win runs on RLUSD" community narrative | **All 6 products** | Update messaging: lead with **"7 RLUSD-utility surfaces"** across all surfaces (Substack, hypermove.dev, paid-mcp.phamnim.dev, n-payment README, xrpl-builder, Vietnamese tutorials) | ~3h | This week |
| **S4** — RLUSD dominance dropped to 94.02% (Rule #6 escalation; non-RLUSD XRPL stablecoin growth) | **xrpl-builder + n-payment** | Add MXNB + JPYSC + other non-RLUSD XRPL stablecoin support to xrpl-builder MCP (23 → 27 tools); n-payment Mento corridor pattern reused for XRPL multi-stable | ~10h | Sep 7 (v0.26 MPT module) |

**Total marginal effort:** ~31h additive on top of existing v0.30 sprint.

## 1. Product-by-product brainstorm

### Product 1 — n-payment SDK v0.30 (sprint Jul 1 — Sep 21)

**Today's signals → n-payment moves:**

#### Move 1A — Split v0.26 MPT module on XLS-65 vs XLS-66d ship-window decoupling (S1)

**Trigger**: XLS-65 SAV at 22.86% (8 of 35) leads XLS-66d Lending at 20% (7 of 35) by 1 validator. v3.7 Rule #13a tracker.

**Move**: Pham re-scopes v0.26 MPT module sprint plan:
- **v0.26.0-rc.1** (Aug 15 ship window if XLS-65 activates first): vault-only primitives (`src/xrpl/vault.ts` line 14 already returns MPTokenIssuanceID; just needs SAV deposit + withdraw + share calc UI helpers)
- **v0.27.0** (Sep 7 ship window if XLS-66d activates 1-2 weeks later): full lending integration (borrow + repay + collateral mgmt + liquidation)

**Engineering**: ~6h to refactor PRD into 2 sub-PRDs + split the integration tests + tag the existing `vault.ts` as v0.26.0-rc.1-ready.

**Why this matters**: today's XLS-65 1-validator-ahead lead is the first concrete datapoint that the SAV primitive activates first. n-payment is the only third-party SDK in production with XLS-65 vault.ts ready. **Shipping v0.26.0-rc.1 with vault-only primitives on XLS-65 activation gives n-payment a 1-2 week first-mover window** before any other agentic SDK can integrate XLS-66d Lending.

**Cross-product**: xrpl-builder MCP 23 → 25 tools (add `xrpl_sav_deposit` + `xrpl_sav_withdraw`); payment-skill ships `npx skills add xrpl-sav-vault`.

#### Move 1B — Ripple Payments EU-merchant adapter `@n-payment/ripple-payments-eu` (S2)

**Trigger**: Ripple MiCA CASP preliminary license Luxembourg CSSF Jun 23. T-2 to Jul 1 hard deadline. 30 EEA countries. Combined with EMI license (Jan 2026), Ripple is end-to-end compliant for stablecoin payments in 30 EEA countries.

**Move**: Add new sub-package `@n-payment/ripple-payments-eu`:
```ts
import { RipplePaymentsAdapter } from '@n-payment/ripple-payments-eu';

const ripple = new RipplePaymentsAdapter({
  apiKey: process.env.RIPPLE_PAYMENTS_API_KEY,
  jurisdiction: 'EU-EEA',  // covers 30 EEA countries
  asset: 'RLUSD',
});

// Pay an EU merchant in RLUSD-XRPL via Ripple Payments rail
await ripple.payMerchant({
  merchantId: 'EU-merchant-id',
  amount: 100,
  asset: 'RLUSD',
});
```

**Engineering**: ~12h.
- New `packages/n-payment-ripple-payments-eu/` package.
- Wraps Ripple Payments API (currently the only EU-MiCA-compliant stablecoin payment API).
- Routes RLUSD-XRPL settlement through Ripple's Luxembourg CASP infrastructure.
- Reuses existing OWS wallet + policy engine + audit log from n-payment core.

**Why this matters**: n-payment becomes the only third-party agentic SDK with EU-MiCA-compliant RLUSD payment rail. Every EU merchant integrating Ripple Payments via the v0.30 federator (paid-mcp.phamnim.dev) gets this adapter as a one-line integration.

**Cross-product**: paid-mcp.phamnim.dev federator adds an EU-merchant corridor section showing tools that accept RLUSD via Ripple Payments; Substack #17 lead emphasizes the THREE-axis Jul 1 convergence.

#### Move 1C — Lead n-payment positioning with "7 RLUSD-utility surfaces" (S3)

**Trigger**: "Every Ripple win runs on RLUSD" community thesis Jun 28-29.

**Move**: Update n-payment README + landing page + Substack #17 + Vietnamese tutorial #5 to lead with the **7 RLUSD-utility surfaces**:

```
n-payment is the only chain-agnostic agentic-payment SDK with 7 RLUSD-utility surfaces:

1. XRPL T54-canonical x402 paywall  →  src/adapters/xrpl.ts + src/xrpl/x402-scheme.ts
2. XRPL AMM v2 RLUSD swap            →  src/xrpl/swap.ts (XLS-547 curve-aware routing)
3. XRPL XLS-65 vault (RLUSD shares)  →  src/xrpl/vault.ts (MPTokenIssuanceID ready)
4. Wormhole NTT RLUSD multichain     →  src/wormhole/* (6 chains: XRPL + Ethereum + Base + Optimism + Ink + Unichain)
5. RLUSD-as-x402-asset on EVM        →  src/adapters/rlusd-exact.ts
6. RLUSD treasury management         →  src/xrpl/treasury.ts (auto-sweep + balance + swap)
7. RLUSD self-verifier middleware    →  src/middleware.ts (idempotent payment verification)

While the community debates whether RLUSD is replacing XRP, n-payment is the only
agentic SDK that already ships every RLUSD-utility primitive on the chain.
```

**Engineering**: ~3h.
- Update README.md (~30 LOC change).
- Update package.json description.
- Update Substack #17 outline.
- Add Vietnamese tutorial #5 (XRPL RLUSD utility deep-dive in Vietnamese).

**Why this matters**: positions n-payment correctly on the right side of the narrative shift. Differentiates from competitors (Stripe ACS, Circle Agent Stack, Coinbase x402) that ship 0-2 RLUSD-utility surfaces.

#### Move 1D — Non-RLUSD XRPL stablecoin support (S4)

**Trigger**: RLUSD dominance dropped 99.01% → 94.02% Day-1 of v3.6 = first below-canonical-band in 5 months. Likely MXNB + JPYSC + other non-RLUSD XRPL stablecoin growth.

**Move**: Add MXNB (peso) + JPYSC (yen) + future non-USD XRPL stablecoins to n-payment XRPL asset registry (similar to existing Mento corridor pattern):

```ts
// New file: src/xrpl/non-usd-stablecoins.ts
export const XRPL_NON_USD_STABLECOINS = {
  MXNB: {
    issuer: 'rfTGfRSeWWmZxoz...', // Bitso MXNB issuer
    decimals: 6,
    region: 'LatAm',
    pair: 'MXN/USD',
    description: 'Mexican peso stablecoin on XRPL Permissioned DEX (Bitso)',
  },
  JPYSC: {
    issuer: 'r...JPYSC-issuer',
    decimals: 6,
    region: 'Japan',
    pair: 'JPY/USD',
    description: 'Japan trust-bank yen stablecoin (SBI Group + Startale)',
  },
  // future: BRL, EUR, GBP, KRW, INR, etc.
};

// New helper: convert any XRPL non-USD stablecoin to RLUSD via Permissioned DEX
export async function swapToRLUSD(asset: 'MXNB' | 'JPYSC', amount: number): Promise<RlusdAmount> {...}
```

**Engineering**: ~10h.
- New `src/xrpl/non-usd-stablecoins.ts` registry.
- New `XrplMultiStableSwapClient` (~200 LOC).
- Updated XRPL adapter to handle non-RLUSD stablecoin payment routes.
- 5 new tests in `tests/xrpl-non-usd-stablecoins.test.ts`.

**Why this matters**: positions n-payment for the LatAm + Japan + future non-USD XRPL stablecoin demand. xrpl-builder MCP gets 23 → 25 tools (`xrpl_mxnb_pay` + `xrpl_jpysc_pay`).

### Product 2 — xrpl-builder MCP (23 → 27 MCP tools)

**Today's signals → xrpl-builder moves:**

#### Move 2A — Add 4 NEW MCP tools (sub-products of Moves 1A + 1D)

| Tool | What it does | Used by |
|---|---|---|
| `xrpl_sav_deposit` | Deposit asset into XLS-65 Single Asset Vault, get MPT shares | Anthropic Claude / Cursor / Kiro agents that want to lock RLUSD/XRP into a vault for yield |
| `xrpl_sav_withdraw` | Withdraw asset from XLS-65 SAV by burning MPT shares | Same |
| `xrpl_mxnb_pay` | Pay an XRPL account in MXNB (Mexican peso stablecoin) | LatAm agents |
| `xrpl_jpysc_pay` | Pay an XRPL account in JPYSC (Japan trust-bank yen stablecoin) | Japan agents |

**Engineering**: ~4h (per-tool: ~1h tool definition + handler + test).

**Why this matters**: xrpl-builder gains MCP tool count parity with payment-skill (which Pham has been heavily extending). Every Anthropic / Cursor / Kiro agent that adds xrpl-builder gets immediate access to all 4 new primitives. Ship to `paid-mcp.phamnim.dev` federator on Day-1.

#### Move 2B — Update xrpl-builder positioning to lead with "MCP tools for RLUSD-utility + non-USD XRPL stablecoins + agentic settlement"

**Trigger**: S3 narrative shift.

**Move**: Update xrpl-builder README + npm description:

```
xrpl-builder is the Model Context Protocol (MCP) server framework for
XRP Ledger development. 27 tools for RLUSD utility, non-USD XRPL
stablecoins (MXNB + JPYSC), XLS-65 SAV, AMM v2 swaps, treasury management,
and agentic-payment settlement via x402.
```

**Engineering**: ~1h.

### Product 3 — payment-skill (npx installable agentic payment skill)

**Today's signals → payment-skill moves:**

#### Move 3A — Add 3 NEW skills as installable shell helpers

| Skill | What it does |
|---|---|
| `pay-rlusd-eu-merchant.sh` | Pay an EU merchant in RLUSD-XRPL via Ripple Payments (T-2 to Jul 1 MiCA deadline; uses `@n-payment/ripple-payments-eu`) |
| `pay-mxnb-corridor.sh` | Pay an XRPL account in MXNB (LatAm corridor) |
| `pay-xrpl-sav-deposit.sh` | Deposit asset into XLS-65 SAV (yield-bearing primitive) |

**Engineering**: ~3h (per-skill ~1h shell script + JSON contract + test).

**Why this matters**: payment-skill becomes the install-once-use-anywhere primitive for RLUSD-utility + non-USD XRPL stablecoins + SAV deposit. Every Anthropic / Cursor / Kiro agent that `npx skills add payment-skill` gets immediate access.

**Cross-product**: Paid-MCP servers ship via `paid-mcp.phamnim.dev` federator on Day-1; xrpl-builder MCP tools call these skills directly.

### Product 4 — `paid-mcp.phamnim.dev` Multi-Marketplace Federator (sprint W4 Jul 22-28)

**Today's signals → paid-mcp.phamnim.dev moves:**

#### Move 4A — Add EU corridor section to federator catalog (S2)

**Trigger**: Ripple MiCA + 30 EEA countries.

**Move**: Federator catalog at `paid-mcp.phamnim.dev/eu` lists all paid tools that accept RLUSD via Ripple Payments. The marketplace federator becomes the canonical discovery layer for EU-MiCA-compliant agentic payments.

**Engineering**: ~6h.
- New `app/eu/page.tsx` (Next.js 14 route).
- Filter logic for tools with `acceptsRipplePayments: true` flag in their PaidToolDef.
- EU-merchant onboarding flow via `@n-payment/ripple-payments-eu`.

**Cross-product**: Substack #17 leads with the THREE-axis Jul 1 convergence; n-payment v0.30 W6 ship integrates with `@n-payment/onramp-coinflow` for the buyer-side flow.

#### Move 4B — Add XRPL-utility corridor section (S3)

**Trigger**: 7 RLUSD-utility surfaces narrative.

**Move**: Federator catalog at `paid-mcp.phamnim.dev/xrpl` lists all paid tools that use XRPL T54 x402 + RLUSD + AMM v2 + XLS-65 SAV + Wormhole NTT. Becomes the canonical XRPL agentic-payment marketplace.

**Engineering**: ~6h.

#### Move 4C — Lighthouse: cross-list 10 reference tools on Day-1 (S1+S2+S3+S4 combined)

Pham seeds the federator with 10 tools from existing workspace, including:
- `xrpl-builder-quote-tool` (RLUSD quote, $0.01/call)
- `payment-skill-helper` ($0.001/call)
- `n-payment-mcp-server` ($0.005/call)
- `ows-wallet-config-tool` ($0.005/call)
- `xrpl-mpt-issuer-tool` ($0.05/call) — **NEW MOVE TODAY**: re-stub this as `xrpl-sav-vault-deposit-tool` if v0.26.0-rc.1 ships with vault-only primitives
- `xrpl-mxnb-pay-tool` ($0.001/call) — **NEW MOVE TODAY**
- `xrpl-jpysc-pay-tool` ($0.001/call) — **NEW MOVE TODAY**
- `xrpl-rlusd-eu-merchant-tool` ($0.005/call) — **NEW MOVE TODAY**
- `flare-fxrp-bridge-tool` ($0.05/call)
- `goat-btc-lending-tool` ($0.01/call)

**Engineering**: ~3h (already-planned in v0.30 W5 sprint; 4 NEW tools added today reuse the same publishing pattern).

### Product 5 — `hypermove.dev` BD-facing surface (Sprint 1 launch Aug 1)

**Today's signals → hypermove.dev moves:**

#### Move 5A — Refresh hero with THREE-axis Jul 1 convergence narrative

**Trigger**: DTCC + MiCA + XLS Lending Jul 1 alignment.

**Move**: Update `hypermove-app/src/app/page.tsx` hero with:

```
HyperMove + n-payment: the only agentic-payment SDK with end-to-end
coverage of the THREE-axis Jul 1 convergence —
• DTCC tokenization (RLUSD-XRPL bridge via Wormhole NTT 6 chains)
• MiCA EU regulatory unlock (Ripple Payments rail via @n-payment/ripple-payments-eu)
• XRPL Lending Protocol (XLS-65 SAV vault.ts ready Day-1; XLS-66d Lending v0.27)
```

**Engineering**: ~2h.

#### Move 5B — Add `/eu` and `/xrpl-utility` showcase routes

**Engineering**: ~4h (sub-pages cross-linking to paid-mcp.phamnim.dev/eu and /xrpl).

### Product 6 — Vietnamese DevRel (12-post tutorial pipeline)

**Today's signals → Vietnamese DevRel moves:**

#### Move 6A — Add Vietnamese tutorial #5: "XRPL RLUSD utility deep-dive — 7 surfaces n-payment ships today"

**Engineering**: ~3h (write + translate + publish on phamnim.substack.com).

#### Move 6B — Add Vietnamese tutorial #6: "Ripple MiCA + EU stablecoin rails for Vietnamese builders deploying in EU markets"

**Engineering**: ~3h.

**Why this matters**: Vietnamese builders deploying to EU markets via Ripple Payments need a Vietnamese-language explainer. Pham occupies the empty Vietnamese-language XRPL ambassador slot identified in Jun 13 + Jun 19 sessions.

### Product 7 — OpenX (emerging — cross-product link via x402 paid agents)

**Today's signals → OpenX moves:**

#### Move 7A — OpenX agents publish their paid endpoints via paid-mcp.phamnim.dev federator

**Trigger**: S3 7-RLUSD-utility-surfaces narrative + S2 MiCA EU unlock.

**Move**: OpenX onboards EU-MiCA-compliant agents that publish their endpoints via `paid-mcp.phamnim.dev/eu`. Cross-listing pattern same as v0.30 federator design.

**Engineering**: ~4h to add OpenX as a target in `paidTool().publishTo([])`.

#### Move 7B — OpenX hospital vertical (per Jun 25 v3 services firm) — EU clinic adoption opens via MiCA + Ripple Payments

**Trigger**: S2 MiCA EU unlock.

**Move**: OpenX Health (EU edition) — Belgian / Dutch / Irish / German clinics integrate via Ripple Payments + RLUSD on XRPL. Compliance audit export uses n-payment AuditLog Merkle chain (v030 G1 PR Hardening).

**Engineering**: ~8h proposal + 1 LOI pitch.

### Product 8 — Kinetic (emerging — cross-product link via XRPFi cards)

**Today's signals → Kinetic moves:**

#### Move 8A — Kinetic prediction cards on today's 4 XRPL signals

**Trigger**: today's signals.

**Move**: Kinetic generates 4 prediction cards:
- *"Will XLS-65 SAV activate before XLS-66d Lending?"* (currently 1-validator lead suggests YES)
- *"Will Ripple announce ≥1 EU bank/fintech RLUSD integration by Jul 13 institutional showcase?"* (T-14 days)
- *"Will the RLUSD-replacing-XRP narrative escalate to Critical sentiment by Jul 6 monthly first-Mon retro?"*
- *"Will non-RLUSD XRPL stablecoin share % climb above 10% by Day-30?"*

**Engineering**: ~4h (Kinetic content engine + on-chain swipe registry already shipped per Jun 8 v2 plan).

**Why this matters**: Kinetic prediction cards become a real-time XRPL signal-betting market. Cross-product with n-payment (Bedrock LLM paid calls for card generation routed via n-payment).

## 2. 30-day cross-product sprint with effort table

| Date | Move | Product | Hours | Cumulative |
|---|---|---|---|---|
| Mon Jun 30 | 1C — Lead with 7 RLUSD-utility surfaces (Substack outline + README update) | n-payment + all | 3h | 3h |
| Tue Jun 30 | DTCC + MiCA T-1 ad-hoc briefing | (research) | 2h | 5h |
| Wed Jul 1 | DTCC T0 + MiCA T0 + Substack #17 publish | (publish + research) | 4h | 9h |
| Thu Jul 2 | 2B — xrpl-builder positioning update | xrpl-builder | 1h | 10h |
| Fri Jul 3 | In-cadence briefing + 1B kickoff (Ripple Payments adapter scaffold) | n-payment | 4h | 14h |
| Mon Jul 6 | First v3.7 weekly Monday Rule #14 sweep | (research) | 1h | 15h |
| Wed Jul 8 | 1A — v0.26 MPT split refactor PRD | n-payment | 4h | 19h |
| Fri Jul 10 | 6A — Vietnamese tutorial #5 outline | Vietnamese DevRel | 1h | 20h |
| Sun Jul 12 | DTCC T-1 ad-hoc briefing | (research) | 2h | 22h |
| Mon Jul 13 | **DTCC institutional showcase + ad-hoc briefing** | (research) | 4h | 26h |
| Wed Jul 15 | 1B — Ripple Payments adapter implementation kickoff | n-payment | 4h | 30h |
| Fri Jul 17 | 2A — `xrpl_sav_deposit` MCP tool (1 of 4) | xrpl-builder | 1h | 31h |
| Mon Jul 20 | 6A — Vietnamese tutorial #5 publish | Vietnamese DevRel | 2h | 33h |
| Wed Jul 22 | W4 starts: G2 publishTo + 7 marketplace adapters per n-payment v0.30 plan | n-payment + paid-mcp | (already in plan) | — |
| Fri Jul 24 | 2A — remaining 3 MCP tools | xrpl-builder | 3h | 36h |
| Mon Jul 27 | Day-30 v3.7 retro vs v3.6 baseline | (meta) | 1h | 37h |
| Wed Jul 29 | 1D — non-USD XRPL stablecoin registry (MXNB + JPYSC) | n-payment | 6h | 43h |
| Fri Jul 31 | 3A — 3 NEW skill shell scripts | payment-skill | 3h | 46h |
| Mon Aug 3 | 4A — EU corridor section in paid-mcp federator | paid-mcp.phamnim.dev | 6h | 52h |
| Wed Aug 5 | 5A — hypermove.dev hero refresh | hypermove.dev | 2h | 54h |
| Fri Aug 7 | 4B — XRPL-utility corridor section | paid-mcp.phamnim.dev | 6h | 60h |
| Mon Aug 10 | 6B — Vietnamese tutorial #6 publish | Vietnamese DevRel | 3h | 63h |
| Wed Aug 12 | 5B — hypermove.dev /eu and /xrpl-utility routes | hypermove.dev | 4h | 67h |
| Fri Aug 14 | 7A — OpenX cross-listing target | OpenX | 4h | 71h |
| **TOTAL** | | | **~71h additive** | over 6 weeks (Jun 30 — Aug 14) |

**Within Pham's 60h/week budget** (~12h/week = 24% of weekly allocation). This is **additive** to the existing v0.30 sprint (~17h/week per n-payment session) — combined ~29h/week ≤ 60h/week cap.

## 3. The signal-cascade graph (today's 4 NEW signals × 8 products)

```
   ┌────────────────────────────────────────────────────────────────────────────┐
   │  TODAY'S 4 NEW CRITICAL SIGNALS                                            │
   ├────────────────────────────────────────────────────────────────────────────┤
   │  S1 XLS-65 SAV leads XLS-66d Lending by 1 validator (22.86% vs 20%)        │
   │  S2 Ripple MiCA CASP Luxembourg T-2 to Jul 1 30 EEA countries              │
   │  S3 "Every Ripple win runs on RLUSD" community thesis 6+ sources           │
   │  S4 RLUSD dominance dropped 99.01% → 94.02% Rule #6 escalation             │
   └────────────────────────────────────────────────────────────────────────────┘
                                       │
        ┌──────────────┬───────────────┼────────────────┬────────────────┐
        │              │               │                │                │
        ▼              ▼               ▼                ▼                ▼
   ┌──────────┐  ┌──────────┐  ┌──────────────┐  ┌──────────┐  ┌──────────┐
   │n-payment │  │xrpl-     │  │payment-skill │  │paid-mcp  │  │hypermove │
   │SDK v0.30 │  │builder   │  │              │  │.phamnim  │  │.dev      │
   │          │  │MCP       │  │              │  │.dev      │  │          │
   ├──────────┤  ├──────────┤  ├──────────────┤  ├──────────┤  ├──────────┤
   │1A v0.26  │  │2A 4 NEW  │  │3A 3 NEW      │  │4A EU     │  │5A Hero   │
   │split     │  │MCP tools │  │skill scripts │  │corridor  │  │refresh   │
   │1B EU adp │  │2B README │  │              │  │4B XRPL   │  │5B /eu +  │
   │1C messag │  │          │  │              │  │corridor  │  │/xrpl-util│
   │1D non-USD│  │          │  │              │  │4C 10     │  │routes    │
   │stables   │  │          │  │              │  │lighthouse│  │          │
   └──────────┘  └──────────┘  └──────────────┘  └──────────┘  └──────────┘
        │                            │
        ▼                            ▼
   ┌──────────┐               ┌──────────────┐
   │Vietnamese│               │OpenX +       │
   │DevRel    │               │Kinetic       │
   │tutorials │               │              │
   ├──────────┤               ├──────────────┤
   │6A #5 RLU │               │7A OpenX +    │
   │SD util   │               │  EU clinic   │
   │6B #6 EU  │               │  vertical    │
   │MiCA      │               │8A Kinetic    │
   │          │               │  4 cards     │
   └──────────┘               └──────────────┘
```

## 4. Cross-product compounding effect

Today's 4 NEW signals support cross-product moves that **compound** each other:

| Compounding pair | Why |
|---|---|
| **Move 1B + Move 4A** | `@n-payment/ripple-payments-eu` adapter is integrated into `paid-mcp.phamnim.dev/eu` corridor. Every EU merchant onboarding via the federator gets the adapter as a one-line integration. Federator becomes a thicker product. |
| **Move 1A + Move 2A + Move 3A** | XLS-65 SAV split → 4 NEW MCP tools in xrpl-builder + 3 NEW skill scripts in payment-skill. xrpl-builder gains 4 tools; payment-skill gains 3 helpers. Both publish to paid-mcp.phamnim.dev on Day-1 of XLS-65 activation. n-payment vault.ts ships into 2 paid distribution channels simultaneously. |
| **Move 1C + Move 5A + Move 6A** | 7 RLUSD-utility surfaces narrative aligns n-payment + hypermove.dev + Vietnamese tutorials. Substack #17 leads with this single sentence; all 3 surfaces reinforce it. |
| **Move 1D + Move 7A** | Non-USD XRPL stablecoins (MXNB + JPYSC) → OpenX agents can publish LatAm/Japan-region paid services that accept MXNB/JPYSC via xrpl-builder MCP `xrpl_mxnb_pay` / `xrpl_jpysc_pay`. Cross-product agent-marketplace surface area expands. |
| **All moves combined** | Daily v3.7 prompt-driven research → 4 NEW signals captured Jun 29 → 12 product moves locked → 71h additive engineering over 6 weeks → 8 product surfaces each gain 2-4 new primitives → paid-mcp federator catalog density increases → n-payment SDK weekly DLs accelerate. **The bd-team workspace research cadence directly compounds the n-payment commercial sprint.** |

## 5. Q3 unified pipeline impact

Today's 4 NEW signals add to the workspace Q3 unified pipeline:

| Pipeline source | Pre-Jun 29 | Post-Jun 29 (today) | Delta |
|---|---|---|---|
| n-payment v0.30 sprint (per Jun 29 deep-dive) | $130-280K weighted | unchanged | 0 |
| **Move 1B — Ripple Payments EU-merchant adapter pipeline** | not in plan | **+$30K weighted (Q3 EU pilot $50-200K @ 15% prob)** | +$30K |
| **Move 4A — EU corridor section** | not in plan | **+$10K weighted** | +$10K |
| **Move 1A — v0.26.0-rc.1 XLS-65 vault-only ship** | $25K weighted via XRPL Grants | **+$15K weighted via accelerated ship-window** | +$15K |
| **Move 2A + 3A — 4 NEW MCP tools + 3 NEW skills** | $0 direct | **+$5K weighted via paid-mcp federator rake** | +$5K |
| **Move 6A + 6B — Vietnamese tutorials #5+#6** | $5K weighted via OverGuild | **+$5K weighted** | +$5K |
| **Total Q3 impact from today's session** | | | **+$65K weighted** |

**Combined Q3 unified pipeline (n-payment session + today's session): ~$195-345K weighted EV** (up from $130-280K Jun 29 morning).

## 6. Recommended Day-1 actions (Mon Jun 29 PM / Tue Jun 30)

If only one thing gets done today: **publish the 7 RLUSD-utility surfaces narrative as a Twitter thread** (~30 min). This positions n-payment correctly on the right side of the "Every Ripple win runs on RLUSD" narrative shift before the Wed Jul 1 DTCC + MiCA T0 convergence.

Full Day-1 list (~3.5h):
1. **Twitter thread**: 7 RLUSD-utility surfaces narrative (~30 min)
2. **DM Ripple Europe DevRel** — Sergio Borrego if active, asking about Ripple Payments API for third-party SDKs targeting EU merchants (~15 min)
3. **Update n-payment README** with 7-surface positioning (~30 min)
4. **Open `payment/n-payment/docs/v030/PRD-ripple-payments-eu-adapter.md`** scaffolding Move 1B (~45 min)
5. **Update Substack #17 outline** with THREE-axis Jul 1 convergence + 7 RLUSD-utility surfaces narrative + XLS-65 leads XLS-66d (~30 min)
6. **Reserve `paid-mcp.phamnim.dev/eu` and `/xrpl` route paths** in the Next.js scaffold (~30 min)
7. **Update bd-team workspace README** with this session row (~15 min)

## 7. Forward links

- Today's daily report: [`./00-daily-report.md`](./00-daily-report.md)
- Today's v3.7 prompt patch: [`./PROMPT-UPGRADE-2026-06-29.md`](./PROMPT-UPGRADE-2026-06-29.md)
- n-payment full architecture + revenue deep-dive (Mon Jun 29 sister session): [`../../n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/`](../../n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/)
- n-payment v0.30 sprint plan: [`../../n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/05-locked-revenue-plays-and-30-60-90.md`](../../n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/05-locked-revenue-plays-and-30-60-90.md)
- Last XRPL hub APAC synthesis: [`../2026-06-19-xrpl-hub-apac-synthesis/`](../2026-06-19-xrpl-hub-apac-synthesis/)
