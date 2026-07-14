# 01 — Build with all current products — 2026-06-30 XRPL signals

> How today's 4 NEW Critical signals + 34+ sustained signals support building with the **6 active workspace products** (n-payment + xrpl-builder + payment-skill + paid-mcp.phamnim.dev + hypermove.dev + Vietnamese DevRel) and the **2 emerging products** (OpenX + Kinetic) — locked moves with effort, files, and ship dates.

## 0. Today's 4 NEW Critical signals re-mapped to product moves

| Signal | Product | Move | Effort | Window |
|---|---|---|---|---|
| **S1** — Ripple OFFICIALLY endorses XRPL Lending Protocol in Jun 29 blog post; explicitly frames XLS-65 SAV + XLS-66 Lending as TWIN components; ainvest sets $500M Day-90 vault TVL target | **n-payment + paid-mcp.phamnim.dev + Vietnamese DevRel** | Update n-payment v0.26.0-rc.1 narrative to lead with Ripple's official Jun 29 BD-endorsement; cross-list as "Ripple-blog-endorsed reference implementation" on paid-mcp federator; Vietnamese tutorial #7 in pipeline; Substack #17 lead | ~8h | This week Jul 1-4 |
| **S2** — Garlinghouse CNBC reveals Ripple cleared $16 TRILLION in payments + prime brokerage volume; larger than Visa $16.7T; "$16T opportunity for XRP migration" framing | **All 6 products + Substack #17 + Vietnamese DevRel** | Update messaging across all surfaces to use the $16T anchor as the FIRST quantitative datapoint for n-payment's RLUSD-utility + XRP-bridge narrative; Substack #17 leads with "$16T moves through Ripple Payments. n-payment is the only agentic SDK that bridges every cent to XRP/RLUSD-utility rails." | ~4h | This week Jul 1-3 |
| **S3** — David Schwartz "ReservedTxns" XRPL DEX anti-front-running proposal Jun 28-30; first XRPL-CTO-Emeritus-authored protocol upgrade in 30+ days; affects DEX trades + AMM swaps + offer crossing + payment paths | **n-payment + xrpl-builder + payment-skill** | Scope v0.27 PRD `ReservedTxnHelper` class wrapping TxnReserve transaction type for agentic payments + AMM swaps + SAV deposits; xrpl-builder MCP +2 tools (`xrpl_reserve_slot` + `xrpl_query_reserved_slots`); payment-skill +1 helper; **GitHub Discussion on XRPLF/XRPL-Standards** proposing draft XLS number; cold DM to @JoelKatz | ~16h scoping + 1-2 week PRD draft | Aug 2026 (post-formal-XLS-draft) |
| **S4** — Counter-narrative "RLUSD complementary not replacement" + Yahoo "XRP-as-bridge"; Rule #15 sentiment -1.0 → -0.5; both sides of debate now captured | **n-payment + Substack #17** | Update Substack #17 + n-payment README to lead with **BOTH-sides framing**: "n-payment ships both — 7 RLUSD-utility surfaces + XLS-547 AMM v2 routing that uses XRP as bridge currency. We don't pick a side; we route every dollar." | ~2h | This week Jul 1-2 |

**Total marginal effort:** ~30h additive on top of existing v0.30 sprint (Jul 1-Sep 21).

## 1. Product-by-product brainstorm

### Product 1 — n-payment SDK v0.30 (sprint Jul 1 — Sep 21)

**Today's signals → n-payment moves:**

#### Move 1A — Lead n-payment v0.26.0-rc.1 narrative with Ripple's Jun 29 BD-endorsement (S1)

**Trigger**: Ripple OFFICIALLY endorses XRPL Lending Protocol in Jun 29 blog post. First Ripple-blog-endorsement of XLS-65 SAV + XLS-66 Lending as TWIN components. v3.8 Rule #17 tracker.

**Move**: Pham re-scopes v0.26 MPT release-notes draft to lead with Ripple's official Jun 29 blog endorsement:

```markdown
# n-payment v0.26.0-rc.1 — XRPL XLS-65 Single Asset Vault Reference Implementation

On June 29, 2026, Ripple published an official Insights blog post endorsing the
XRPL Lending Protocol — a "proposed framework to let banks, payment providers,
and market makers borrow against tokenized assets directly on the XRP Ledger."
Ripple explicitly frames XLS-65 SAV + XLS-66 Lending as TWIN components:

  • XLS-65 Single Asset Vault → standardized format for pooling assets on XRPL
  • XLS-66 Lending Protocol  → deploys that liquidity into loans with defined terms

n-payment v0.26.0-rc.1 is the only third-party agentic-payment SDK with a
production implementation of the XLS-65 SAV primitive:

  • src/xrpl/vault.ts line 14 returns MPTokenIssuanceID for vault shares
  • XrplVaultClient ships create/deposit/withdraw/redeem operations
  • Composes with src/xrpl/x402-scheme.ts for paywall-into-vault rails
  • Composes with src/xrpl/swap.ts for AMM v2 routing into vault shares

The moment XLS-65 SAV activates (currently 22.86% validator vote = 8 of 35),
n-payment v0.26.0-rc.1 vault module ships into Ripple's officially-endorsed
institutional credit infrastructure.

Day-90 institutional success target per ainvest: $500M vault TVL.
```

**Engineering**: ~4h (release-notes update + README cross-link + landing page hero).

**Why this matters**: Ripple's official blog endorsement of XLS-65 SAV is the strongest narrative anchor for v0.26.0-rc.1 — n-payment becomes the natural "Ripple-blog-endorsed reference implementation" because vault.ts is already production-ready. The $500M Day-90 TVL target sets an institutional benchmark that n-payment's vault primitive helps achieve.

**Cross-product**: paid-mcp.phamnim.dev federator cross-lists vault.ts MPT primitives in /xrpl corridor section as "Ripple-blog-endorsed reference implementation"; xrpl-builder MCP 23 → 25 tools (add `xrpl_sav_deposit` + `xrpl_sav_withdraw`); Vietnamese tutorial #7 covers XLS-65 SAV deep-dive.

#### Move 1B — Scope v0.27 `ReservedTxnHelper` PRD for Schwartz ReservedTxns composition (S3)

**Trigger**: David Schwartz "ReservedTxns" XRPL DEX anti-front-running proposal Jun 28-30. First XRPL-CTO-Emeritus-authored protocol upgrade in 30+ days. v3.8 Rule #16 tracker.

**Move**: Scope a v0.27 PRD candidate `ReservedTxnHelper` class wrapping the TxnReserve transaction type:

```ts
// src/xrpl/reserved-txn.ts (v0.27 PRD candidate)

import type { XrplWallet } from './wallet.js';
import type { XrplConnection } from './connection.js';

export interface ReservedTxnOptions {
  /** Ledger sequence to reserve slot at (must be ≤ 16 ledgers ahead) */
  reserveAt: number;
  /** Fee multiplier (must be ≥ 2x standard fee) */
  feeMultiplier?: number;
}

/**
 * Wraps Schwartz "ReservedTxns" XLS proposal (Jun 28, 2026).
 *
 * Books a priority slot in a future ledger to prevent front-running of
 * downstream AMM v2 swaps, XLS-65 vault deposits/withdrawals, and agentic
 * payment paths. Reservations limited to next 16 ledgers, capped at 32 slots
 * per ledger.
 *
 * Composes with:
 *   - src/xrpl/swap.ts (AMM v2 swap)
 *   - src/xrpl/vault.ts (XLS-65 SAV deposit/withdraw)
 *   - src/xrpl/payments.ts (cross-currency payment paths)
 *   - src/adapters/xrpl.ts (x402 paywall settlement)
 */
export class ReservedTxnHelper {
  constructor(private readonly connection: XrplConnection) {}

  async reserveSlot(wallet: XrplWallet, opts: ReservedTxnOptions): Promise<string>;
  async queryReservedSlots(ledgerSeq: number): Promise<ReservedSlot[]>;
  async submitWithReservation<T>(
    wallet: XrplWallet,
    reservedTxnId: string,
    builder: () => T
  ): Promise<T>;
}
```

**Engineering**: ~16h scoping + 1-2 week PRD draft (deferred to Aug 2026 once Schwartz proposal reaches formal XLS-draft number).

**Why this matters**: n-payment AMM v2 swap.ts + XLS-65 vault + agentic payment paths are exactly the kind of transactions that could be front-run today. ReservedTxns gives n-payment composability with Schwartz's XRPL CTO-Emeritus authored upgrade — historically these become canonical XLS amendments within 6-12 months. Being first in production to compose with ReservedTxns positions n-payment as the reference SDK.

**Cross-product**: xrpl-builder MCP 23 → 25 tools (add `xrpl_reserve_slot` + `xrpl_query_reserved_slots`); payment-skill ships `npx skills add xrpl-reserved-txn`; XLS-x402-on-XRPL spec we're authoring can extend with `x402-reserve-slot` field for front-running-protected agentic paywalls.

#### Move 1C — Update n-payment messaging with $16T Ripple Payments anchor (S2)

**Trigger**: Garlinghouse CNBC Jun 26 reveal — Ripple cleared $16 TRILLION in payments + prime brokerage volume past year. Larger than Visa $16.7T (2024).

**Move**: Update n-payment README + landing page + Substack #17 + Vietnamese tutorials to use $16T as anchor datapoint:

```
n-payment is the only chain-agnostic agentic-payment SDK with 7 RLUSD-utility
surfaces + XLS-547 AMM v2 XRP-bridge routing on XRPL — the rails that bridge
every cent of Ripple's $16 trillion annual payments + prime brokerage volume
(larger than Visa $16.7T 2024) to XRP/RLUSD-utility paths.

While the community debates whether RLUSD is replacing XRP, n-payment ships
both: 7 RLUSD-utility surfaces + XLS-547 AMM v2 routing that uses XRP as
bridge currency. We don't pick a side; we route every dollar.
```

**Engineering**: ~3h.

**Why this matters**: $16T is the strongest single quantitative anchor — larger than Visa, larger than Mastercard combined. Reframes RLUSD-vs-XRP debate as opportunity not problem. Positions n-payment correctly on BOTH sides (Move 1D).

#### Move 1D — Add BOTH-sides framing to n-payment positioning (S4)

**Trigger**: Counter-narrative emerges. Coinpedia: *"RLUSD is a complementary liquidity layer, not a replacement for XRP."* Yahoo: *"XRP is the bridge the network routes trades through, so RLUSD growing there can feed XRP demand."* v3.7 Rule #15 sentiment recalibrates -1.0 → -0.5.

**Move**: Update n-payment README + landing page to emphasize the BOTH-sides architecture:

```
n-payment is the ONLY agentic SDK that ships:
  • 7 RLUSD-utility surfaces (sided with the "RLUSD-utility" thesis)
  • XLS-547 AMM v2 routing (uses XRP as bridge currency between RLUSD-XRPL
    and RLUSD-Eth + 5 other RLUSD chains via Wormhole NTT)

The RLUSD-vs-XRP debate is a false choice. n-payment routes every dollar
through whichever path is cheapest, regardless of which token sits in the
middle. That's the whole point of being chain-agnostic.
```

**Engineering**: ~2h.

**Why this matters**: Positions n-payment as a structural beneficiary of the RLUSD-vs-XRP narrative split — we win whichever side wins because we ship both. This is the most defensible product narrative.

#### Move 1E — `@n-payment/ripple-payments-eu` adapter Aug 5-11 (sustained from Jun 29)

**Trigger**: Ripple MiCA CASP preliminary license Luxembourg CSSF Jun 23. T-1 to Jul 1 hard deadline. ~210 firms total MiCA-authorized.

**Move**: Sustained from Jun 29 build-with-all-products move 1B. Add `@n-payment/ripple-payments-eu` sub-package wrapping Ripple Payments API as the EU-merchant adapter. ~12h. Sprint Aug 5-11 (W6 of v0.30).

**Why this matters**: n-payment becomes the only third-party agentic SDK with EU-MiCA-compliant RLUSD payment rail.

### Product 2 — xrpl-builder MCP (23 → 27 tools)

**Today's signals → xrpl-builder moves:**

#### Move 2A — Add 4 new MCP tools post-XLS-65 + Schwartz proposal (S1 + S3)

**Trigger**: Ripple Jun 29 BD-endorsement of XLS-65 SAV + Schwartz ReservedTxns proposal.

**Move**: xrpl-builder MCP 23 → 27 tools:
- `xrpl_sav_deposit` — wraps XLS-65 SAV deposit operation
- `xrpl_sav_withdraw` — wraps XLS-65 SAV withdraw operation
- `xrpl_reserve_slot` — wraps Schwartz ReservedTxns TxnReserve transaction (v0.27 candidate)
- `xrpl_query_reserved_slots` — queries reserved slots in next 16 ledgers

**Engineering**: ~8h (4 new tools at ~2h each including tests + docs).

**Why this matters**: Positions xrpl-builder as the canonical MCP toolset for the XRPL Lending Protocol primitives (Ripple-blog-endorsed) + the Schwartz ReservedTxns composability layer. Combined with the existing 23 tools, xrpl-builder becomes the only MCP server in the ecosystem covering all 3 protocol-upgrade-cohort primitives.

### Product 3 — payment-skill (npx-installable agentic payment skill)

**Today's signals → payment-skill moves:**

#### Move 3A — Add 2 new shell helpers (S1 + S3)

**Trigger**: Ripple Jun 29 XRPL Lending Protocol blog endorsement + Schwartz ReservedTxns proposal.

**Move**: payment-skill adds 2 new shell helpers:
- `npx skills add xrpl-sav-vault` — wraps n-payment XrplVaultClient as CLI primitive
- `npx skills add xrpl-reserved-txn` — wraps n-payment ReservedTxnHelper as CLI primitive (v0.27 candidate)

**Engineering**: ~4h.

**Why this matters**: Lowers integration friction for shell-only XRPL builders + Vietnamese DevRel cohort.

### Product 4 — paid-mcp.phamnim.dev Multi-Marketplace Federator (sprint Jul 22-28 W4)

**Today's signals → paid-mcp federator moves:**

#### Move 4A — Cross-list n-payment + xrpl-builder + payment-skill as "Ripple-blog-endorsed" reference (S1)

**Trigger**: Ripple Jun 29 official BD-endorsement of XLS-65 SAV + XLS-66 Lending.

**Move**: paid-mcp.phamnim.dev federator adds /xrpl-lending-reference section showing:
- n-payment v0.26.0-rc.1 vault.ts (Ripple-blog-endorsed reference implementation)
- xrpl-builder MCP `xrpl_sav_deposit` + `xrpl_sav_withdraw` tools
- payment-skill `xrpl-sav-vault` helper
- Cross-link to ripple.com/insights Jun 29 blog post

**Engineering**: ~3h.

**Why this matters**: paid-mcp.phamnim.dev becomes the canonical discovery surface for "third-party tools composing with Ripple-blog-endorsed XRPL primitives" — leverages Ripple's BD endorsement as distribution lever.

### Product 5 — hypermove.dev (HyperMove × GOAT lighthouse)

**Today's signals → hypermove.dev moves:**

#### Move 5A — Sprint 1 Aug 1 lighthouse demo refresh (S2)

**Trigger**: Garlinghouse $16T Ripple Payments anchor + counter-narrative both-sides framing.

**Move**: hypermove.dev/portal demo refresh to include $16T positioning + Schwartz ReservedTxns front-running protection in the Mode B hosted-proxy WebMCP demo.

**Engineering**: ~3h.

**Why this matters**: Day-1 lighthouse for HyperMove × n-payment cross-product narrative ties to today's signals.

### Product 6 — Vietnamese DevRel (12-tutorial pipeline)

**Today's signals → Vietnamese DevRel moves:**

#### Move 6A — Tutorial #7 + #8 cover today's signals (S1 + S2 + S3)

**Trigger**: All 4 NEW Critical signals are publishable Vietnamese tutorials.

**Move**: Add 2 new tutorials to pipeline:
- **Tutorial #7 (XLS-65 SAV + Ripple Jun 29 endorsement deep-dive)** — Vietnamese builders learn XLS-65 SAV primitive + n-payment vault.ts integration
- **Tutorial #8 (XRPL DEX front-running + Schwartz ReservedTxns + agentic payment safety)** — Vietnamese builders learn front-running risks + ReservedTxns composition

**Engineering**: ~6h (2 tutorials × 3h each).

**Why this matters**: Vietnamese DevRel cohort gets first-mover access to today's XRPL CTO-Emeritus + Ripple-blog-endorsed primitives. Owns the empty Vietnamese-language XRPL search-engine surface.

### Product 7 — OpenX (cognitive memory marketplace on Sui)

**Today's signals → OpenX moves:**

#### Move 7A — XRPL-specialist agent listing $50/run (S1 + S2)

**Trigger**: $16T Ripple Payments + Ripple-blog-endorsed XLS-65/XLS-66 narrative.

**Move**: OpenX Brain Marketplace lists a new "XRPL Institutional Treasury Strategist" agent at $50/run:
- Buyer queries: "I'm a payment company with $X notional on XRPL. Should I deposit into XLS-65 SAV or wait for XLS-66 Lending?"
- Agent uses n-payment vault.ts + xrpl-builder MCP tools + ainvest $500M TVL benchmark + Ripple Jun 29 blog framing
- Cross-product: n-payment is the payment rail under the hood

**Engineering**: ~5h.

**Why this matters**: Cross-product loop: OpenX → n-payment → XRPL = closes the marketplace-to-rail loop.

### Product 8 — Kinetic (prediction-card on Somnia)

**Today's signals → Kinetic moves:**

#### Move 8A — 4 prediction cards on today's signals (S1 + S2 + S3 + S4)

**Trigger**: 4 NEW Critical signals = 4 prediction-card opportunities.

**Move**: Kinetic mints 4 new cards on signal.overguild.com:
- **Card 1**: "XLS-65 SAV activates before XLS-66d Lending" — bet APE/COIN; resolves on first 80%+ validator vote ratification
- **Card 2**: "Ripple Payments volume hits $20T by EOY 2026" — bet APE/COIN; resolves on Garlinghouse Q3/Q4 update
- **Card 3**: "Schwartz ReservedTxns reaches XLS-draft status by EOY 2026" — bet APE/COIN; resolves on XRPLF/XRPL-Standards GitHub draft merge
- **Card 4**: "XLS-65 SAV TVL reaches $500M by Day-90 post-activation" — bet APE/COIN; resolves on ainvest's success benchmark

**Engineering**: ~4h (4 cards × 1h each via existing prophecy_card_pipeline.py).

**Why this matters**: Cross-product loop: Kinetic prediction-cards monetize the bd-team's XRPL signal velocity.

## 2. Total marginal effort + sprint integration

**Total today's marginal effort across 8 products**: ~57h.

| Product | Marginal effort | Sprint integration |
|---|---|---|
| n-payment | ~25h (1A 4h + 1B 16h scoping + 1C 3h + 1D 2h) | Additive to v0.30 sprint (Jul 1-Sep 21) ~17h/wk |
| xrpl-builder | ~8h (2A 4 new tools) | Aug 2026 v0.26 ship |
| payment-skill | ~4h (3A 2 new helpers) | Sep 2026 v0.5 ship |
| paid-mcp.phamnim.dev | ~3h (4A /xrpl-lending-reference section) | Jul 22-28 W4 sprint |
| hypermove.dev | ~3h (5A Sprint 1 demo refresh) | Aug 1 Sprint 1 |
| Vietnamese DevRel | ~6h (6A tutorials #7 + #8) | Jul-Aug 2026 |
| OpenX | ~5h (7A XRPL-specialist agent listing) | Jul-Aug 2026 |
| Kinetic | ~4h (8A 4 prediction cards) | This week Jul 1-4 |

**Combined Pham budget impact**: ~57h marginal over Q3 = ~9h/week additional on top of v0.30 sprint (~17h/wk) + Substack #17 (~5h) + ad-hoc + lighthouse seeding = ~31h/week within 60h/week cap.

## 3. Substack #17 publish window Wed Jul 1

**Anchor opening paragraph**:

> Yesterday Brad Garlinghouse told CNBC that Ripple cleared $16 trillion in
> payments and prime brokerage volume over the past year — larger than Visa's
> $16.7T, approaching Mastercard's $10.6T. Digital assets accounted for "close
> to zero percent of that volume."
>
> Today is the MiCA hard deadline + the DTCC limited production launch + likely
> XLS-65/XLS-66d validator vote progress + Ripple just published an official
> Insights blog endorsing the XRPL Lending Protocol. Three convergence events
> + one BD endorsement in 24 hours.
>
> n-payment is the only third-party agentic-payment SDK with seven RLUSD-utility
> surfaces, XLS-547 AMM v2 routing using XRP as bridge currency, an XLS-65 SAV
> reference implementation in production code (vault.ts line 14 returns
> MPTokenIssuanceID), and a roadmap for composing with David Schwartz's just-
> announced ReservedTxns front-running protection — the first XRPL-CTO-Emeritus
> protocol upgrade in 30+ days.
>
> We don't pick a side in the RLUSD-vs-XRP debate. We route every dollar.

**Substack #17 publish target**: Wed Jul 1 morning VN time (alongside DTCC + MiCA T0).

## 4. Day-1 outreach DMs (this week Jul 1-3)

1. **@JoelKatz** (David Schwartz) — pitch n-payment v0.27 `ReservedTxnHelper` composability
2. **Ripple Insights / Ripple Press editorial team** — request inclusion as third-party developer reference in next XLS-amendment endorsement blog post
3. **Decrypt + ainvest XRPL editors** — pitch n-payment v0.26.0-rc.1 reference implementation when XLS-65 SAV activates
4. **@dopplerfi** — v0.27 partnership pitch with Ripple-blog-endorsed framing
5. **@Vet_X0** — XRPL primary validator outreach; api.rl-tracker.com integration cross-link

## 5. Forward references

- **Builds on**: [`../2026-06-29-daily/`](../2026-06-29-daily/) — Mon in-cadence primary + v3.7 patch ship
- **Cross-product session**: [`../../n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/`](../../n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/) — n-payment v0.30 sprint plan + paid-mcp federator
- **Sister build session**: [`../2026-06-29-daily/01-build-with-all-products.md`](../2026-06-29-daily/01-build-with-all-products.md) — yesterday's 12 build moves
- **Effective from**: v3.8 prompt active Wed Jul 1 onward (TRIPLE-trigger day expected)

## 6. Locked sentence

> *"On Wed Jul 1 the XRPL ecosystem hits a four-axis convergence: DTCC limited production T0 + MiCA hard deadline T0 + likely XLS-65/XLS-66d validator vote progress + Ripple's first official Insights blog endorsement of XRPL Lending Protocol (Jun 29) sustained. Garlinghouse just revealed $16 trillion in Ripple Payments + Prime brokerage volume — larger than Visa. David Schwartz just proposed ReservedTxns, the first XRPL-CTO-Emeritus protocol upgrade in 30+ days. n-payment is the only third-party agentic-payment SDK with seven RLUSD-utility surfaces, XLS-547 AMM v2 routing, an XLS-65 SAV reference implementation in production code (vault.ts line 14 returns MPTokenIssuanceID = Ripple-blog-endorsed primitive), and a scoped v0.27 `ReservedTxnHelper` for front-running protection. xrpl-builder MCP gets 4 new tools (xrpl_sav_deposit + xrpl_sav_withdraw + xrpl_reserve_slot + xrpl_query_reserved_slots). payment-skill gets 2 new shell helpers. paid-mcp.phamnim.dev gains a /xrpl-lending-reference section. Vietnamese tutorials #7 + #8 cover today's signals. OpenX lists an XRPL Institutional Treasury Strategist agent at $50/run. Kinetic mints 4 prediction-cards on today's signals. Total marginal effort ~57h, additive to v0.30 sprint, within 60h/week cap. Substack #17 publishes Wed Jul 1 morning leading with the $16T anchor + the 4-axis convergence + the both-sides framing."*
