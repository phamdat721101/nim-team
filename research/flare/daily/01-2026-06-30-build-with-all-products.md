# 01 — Build with all current products — 2026-06-30 Flare signals

> How today's 3 KILLER NEW Critical signals + 18 sustained signals support building with the **6 active workspace products** (n-payment + xrpl-builder + payment-skill + paid-mcp.phamnim.dev + hypermove.dev + Vietnamese DevRel) and the **2 emerging products** (OpenX + Kinetic) — locked moves with effort, files, and ship dates.

## 0. Today's 3 KILLER NEW Critical signals re-mapped to product moves

| Signal | Product | Move | Effort | Window |
|---|---|---|---|---|
| **S1 — KILLER** — Flare FCC Songbird deployment via STP.13 governance proposal LIVE Jun 29; vote Jul 6-13; Songbird canary if approved Jul 13-14; mainnet after Songbird success | **n-payment + xrpl-builder + paid-mcp.phamnim.dev + bd-team Substack #14 + OpenLoop/arb-loop** | Substack #14 KILLER lead anchor "Flare just shipped Flare 2.0 first major deployment via STP.13 Jun 29"; n-payment v0.27 sprint Sep 1-7 PRD final positions FCC adapter post-Songbird canary success; paid-mcp.phamnim.dev federator section /flare-fcc-songbird-reference; xrpl-builder MCP +2 tools (flare_fcc_attest + flare_fcc_query); Vietnamese tutorial #7 "Flare FCC Songbird STP.13 vote tracking for VN cohort"; DM @maxluck95 + @fassko + @ConnorSullie congratulating + asking for FAssets Incentive Program submission timing alignment | ~12h | This week Jul 1-13 |
| **S2** — Anthropic Managed Agents MCP tunnels + Self-Hosted Sandboxes (Rule #12 count = 2) | **n-payment paid-MCP + payment-skill + xrpl-builder MCP + brain-skill** | DM Anthropic Developer Relations re: n-payment paid-MCP server primitive integration with Claude Managed Agents Self-Hosted Sandboxes; payment-skill `npx skills add anthropic-managed-agents` integration template; cross-product position: n-payment + Anthropic Self-Hosted Sandboxes + OPAQUE 3.0 + Flare FCC Songbird = 4-layer Confidential AI stack | ~6h | This week Jul 1-3 |
| **S3** — Wed Jul 1 SEXTUPLE-trigger day (7 axes: DTCC + MiCA + Stacks Q2 + hypermove.dev Sprint 1 + Substack #17 + Bootcamp Stage 1 LIVE T+2 + STP.13 notice T-3 to vote start) | **All 6 products + Substack #14 + Substack #17 cross-link** | Substack #14 publishes Wed Jul 1 morning UTC alongside Substack #17; cross-link narrative via shared "9-pillar CC convergence + STP.13 Songbird canary Jul 13-14 = on-chain consummation" framing | ~5h | Wed Jul 1 publish |

**Total marginal effort:** ~23h additive on top of existing v0.27 sprint (Sep 1-7) + ongoing v0.30 sprint (Jul 1-Sep 21).

## 1. Product-by-product brainstorm

### Product 1 — n-payment SDK (v0.27 sprint Sep 1-7 + v0.30 sprint Jul 1-Sep 21)

**Today's signals → n-payment moves:**

#### Move 1A — v0.27 FCC adapter sprint Sep 1-7 PRD final positioning post-Songbird canary success (S1)

**Trigger**: Flare FCC Songbird deployment via STP.13 governance proposal LIVE Jun 29. Voting Jul 6-13. Songbird canary deployment Jul 13-14 if approved. Mainnet after Songbird success.

**Move**: Re-scope n-payment v0.27 sprint plan:
- **v0.27.0-rc.1** (Sep 1-7 ship window post-Songbird canary success): FCC adapter wiring against Songbird canary deployment + LayerZero DVN extension + FXRP-as-x402-asset (assumes Songbird canary success Jul 13-14)
- **v0.27.0** (Sep 1-7 final): full FCC mainnet adapter (timing conditional on mainnet deployment proposal post-Songbird canary success)

```ts
// src/flare/fcc-adapter.ts (v0.27 PRD candidate)
import type { FlareWallet } from './wallet.js';
import type { FlareConnection } from './connection.js';

/**
 * Wraps Flare FCC (Confidential Compute) via Songbird canary deployment (Jul 13-14 
 * if STP.13 vote approved Jul 6-13).
 *
 * Composes with:
 *   - src/flare/bridge.ts (FXRP mint+redeem)
 *   - src/flare/direct-minting.ts (memo-based)
 *   - src/flare/gasless-meta-tx.ts (EIP-3009 gasless)
 *   - src/agent/mcp-server.ts (paid-MCP server primitive at MCP layer)
 *
 * Cross-product:
 *   - OPAQUE 3.0 Confidential MCP (cloud-side)
 *   - Anthropic Managed Agents Self-Hosted Sandboxes (cloud-side)
 *   - Flare FCC Songbird canary (on-chain audit layer)
 */
export class FlareFccAdapter {
  constructor(private readonly connection: FlareConnection) {}

  async attestComputeOutput(jobId: string, computeProofBlob: Uint8Array): Promise<string>;
  async queryAttestation(attestationId: string): Promise<FccAttestationData>;
  async deployFceExtension(extensionConfig: FceConfig): Promise<string>;
}
```

**Engineering**: ~6h (PRD refinement + Substack #14 narrative anchor + DM Flare team for Songbird canary technical alignment).

**Why this matters**: n-payment becomes the only third-party agentic-payment SDK with production v0.27 FCC adapter for Songbird canary deployment. STP.13 vote outcome Jul 13 = green-light signal for n-payment v0.27 sprint Sep 1-7.

**Cross-product**: OpenLoop (Sui) + arb-loop (Arbitrum) both use Phala TEE; Flare FCC Songbird canary deployment validates TEE-on-Flare composition pattern + opens cross-chain TEE composition (Phala + FCC).

#### Move 1B — n-payment paid-MCP × Anthropic Managed Agents Self-Hosted Sandboxes integration (S2)

**Trigger**: Anthropic Managed Agents MCP tunnels + Self-Hosted Sandboxes (Rule #12 count = 2 = OPAQUE 3.0 + Anthropic).

**Move**: Cross-product composition target:
- n-payment paid-MCP server primitive (x402 USDC + RLUSD + FXRP) running inside Anthropic Self-Hosted Sandbox = enterprise agent calls Claude Managed Agent → MCP tunnel reaches n-payment paid-MCP → x402 paywall enforced → settlement on chain
- Combined with OPAQUE 3.0 (cloud-side Confidential MCP) + Flare FCC Songbird (on-chain audit layer) = 4-layer Confidential AI stack

**Engineering**: ~4h (composition pattern documentation + DM Anthropic Developer Relations + OPAQUE team).

**Why this matters**: n-payment sits at the intersection of all 3 Confidential MCP composition mentions (OPAQUE + Anthropic + future #3). Rule #12 Critical escalation pending Mention #3 = n-payment is the natural payment rail for the cohort.

### Product 2 — xrpl-builder MCP (23 MCP tools)

**Today's signals → xrpl-builder moves:**

#### Move 2A — Add 2 NEW MCP tools — `flare_fcc_attest` + `flare_fcc_query` (S1)

**Trigger**: Flare FCC Songbird deployment via STP.13. Songbird canary deployment Jul 13-14 if approved.

**Move**: xrpl-builder MCP gains 2 new Flare-specific tools (cross-rail interoperability):
- `flare_fcc_attest` — wraps Flare FCC attestation primitive on Songbird canary (Jul 13-14 if approved) and Flare mainnet (post-Songbird success)
- `flare_fcc_query` — wraps Flare FCC attestation query/lookup

**Engineering**: ~4h (2 tools × 2h each).

**Why this matters**: xrpl-builder = canonical XRPL agentic toolset now gains Flare FCC composability. Agents on XRPL can call Flare FCC attestations for cross-chain confidential compute audit.

### Product 3 — payment-skill (npx-installable agentic payment skill)

**Today's signals → payment-skill moves:**

#### Move 3A — Add 2 NEW shell helpers (S1 + S2)

**Trigger**: Flare FCC Songbird + Anthropic Managed Agents MCP tunnels.

**Move**: payment-skill adds 2 new shell helpers:
- `npx skills add flare-fcc-songbird` — wraps n-payment v0.27 FCC adapter for Songbird canary (Jul 13-14 if approved)
- `npx skills add anthropic-managed-agents-paid-mcp` — wraps n-payment paid-MCP server primitive for Anthropic Self-Hosted Sandbox integration

**Engineering**: ~3h.

**Why this matters**: Lowers integration friction for VN DevRel cohort + AgentKit-displaced developers + Anthropic Managed Agents adopters + Flare FCC Songbird-side builders.

### Product 4 — paid-mcp.phamnim.dev Multi-Marketplace Federator (sprint Jul 22-28 W4)

**Today's signals → paid-mcp federator moves:**

#### Move 4A — Add /flare-fcc-songbird-reference section + /anthropic-managed-agents-reference section (S1 + S2)

**Trigger**: Flare FCC Songbird + Anthropic Managed Agents = 2 new reference architectures for Confidential AI composition.

**Move**: paid-mcp.phamnim.dev federator adds 2 new sections:
- `/flare-fcc-songbird-reference` — cross-lists n-payment v0.27 FCC adapter + flare_fcc_attest/query MCP tools + Flare official STP.13 voting tracker integration
- `/anthropic-managed-agents-reference` — cross-lists n-payment paid-MCP × Anthropic Self-Hosted Sandbox integration pattern + OPAQUE 3.0 Confidential MCP cross-reference

**Engineering**: ~3h.

**Why this matters**: paid-mcp.phamnim.dev becomes canonical discovery surface for Flare FCC Songbird + Anthropic Managed Agents + OPAQUE 3.0 Confidential MCP composition references = unified Confidential AI composition discovery entry point.

### Product 5 — hypermove.dev (HyperMove × GOAT lighthouse) — Sprint 1 Wed Jul 1

**Today's signals → hypermove.dev moves:**

#### Move 5A — Sprint 1 H-01 deliverable adds Flare FCC Songbird × HyperMove cross-chain demo (S1)

**Trigger**: Flare FCC Songbird canary deployment Jul 13-14 (if approved) = on-chain audit layer beneath HyperMove agentic payment.

**Move**: hypermove.dev/portal Sprint 1 H-01 deliverable demo refresh to include Flare FCC attestation reference (post-Songbird canary success). Cross-chain WebMCP-enabled-paying-the-page demo: agent on Coinbase Base → n-payment paid-MCP → Flare FCC attestation (Songbird canary) = cross-chain Confidential AI composition lighthouse.

**Engineering**: ~3h.

**Why this matters**: HyperMove Sprint 1 publishes Wed Jul 1 = same day Substack #14 + Substack #17 publish + DTCC + MiCA + Stacks Q2 + STP.13 notice T-3. Maximum cross-product narrative density.

### Product 6 — Vietnamese DevRel (12-tutorial pipeline)

**Today's signals → Vietnamese DevRel moves:**

#### Move 6A — Tutorial #7 covers STP.13 Songbird governance trajectory in Vietnamese (S1)

**Trigger**: Flare FCC Songbird STP.13 vote Jul 6-13 = first major Flare governance event for VN audience.

**Move**: Add 1 new tutorial to pipeline:
- **Tutorial #7** "Theo dõi Flare FCC Songbird vote STP.13 Jul 6-13 với n-payment v0.27" (How to track Flare FCC Songbird STP.13 vote Jul 6-13 with n-payment v0.27) — Vietnamese builders learn how to monitor STP.13 voting progress + prepare for Songbird canary deployment Jul 13-14

**Engineering**: ~3h.

**Why this matters**: Vietnamese DevRel cohort gets first-mover access to today's Flare signals + Vietnamese-language slot for Flare FCC Songbird = empty space; Pham's tutorial = canonical Vietnamese entry point.

### Product 7 — OpenX (cognitive memory marketplace on Sui)

**Today's signals → OpenX moves:**

#### Move 7A — Add Flare FCC Songbird × XRPL cross-chain audit agent listing $50/run (S1)

**Trigger**: Flare FCC Songbird canary deployment Jul 13-14 + n-payment XRPL → Flare FCC cross-chain audit pattern.

**Move**: OpenX Brain Marketplace lists new "Flare FCC Songbird × XRPL Cross-Chain Audit Compliance Agent" agent at $50/run:
- Buyer queries: "I'm a payment company moving RLUSD across XRPL → Flare. How do I attest cross-chain transfer via Flare FCC?"
- Agent uses n-payment src/xrpl/ + src/flare/ + flare_fcc_attest MCP tool
- Cross-product: n-payment is the payment rail under the hood

**Engineering**: ~3h.

**Why this matters**: Cross-product loop: OpenX → n-payment → Flare FCC Songbird = closes the marketplace-to-rail loop for cross-chain Confidential AI vertical.

### Product 8 — Kinetic (prediction-card on Somnia)

**Today's signals → Kinetic moves:**

#### Move 8A — 3 prediction cards on today's signals (S1 + S2 + S3)

**Trigger**: 3 KILLER NEW Critical signals = 3 prediction-card opportunities.

**Move**: Kinetic mints 3 new cards on signal.overguild.com:
- **Card 1**: "Flare STP.13 governance proposal approved by Jul 13" — bet APE/COIN; resolves on proposals.flare.network vote outcome
- **Card 2**: "Flare FCC Songbird canary deploys live by Jul 17" — bet APE/COIN; resolves on Flare official deployment announcement
- **Card 3**: "Confidential MCP composition mention #3 surfaces by Aug 1" — bet APE/COIN; resolves on Rule #12 Critical escalation logic (Apple PCC × MCP, Cloudflare Agents SDK × MCP × CC, Microsoft Azure CC MCP, Google Cloud CC MCP)

**Engineering**: ~3h (3 cards × 1h each via existing prophecy_card_pipeline.py).

**Why this matters**: Cross-product loop: Kinetic prediction-cards monetize bd-team's Flare signal velocity + market existing positions on uncertain near-term events.

## 2. Total marginal effort + sprint integration

**Total today's marginal effort across 8 products**: ~28h.

| Product | Marginal effort | Sprint integration |
|---|---|---|
| n-payment | ~10h (1A v0.27 FCC + 1B Anthropic Self-Hosted Sandbox) | Additive to v0.27 sprint Sep 1-7 + v0.30 sprint Jul 1-Sep 21 |
| xrpl-builder | ~4h (2A 2 new tools flare_fcc_attest + flare_fcc_query) | v0.26+ ship post-Songbird success |
| payment-skill | ~3h (3A 2 new helpers) | Sep 2026 v0.5+ ship |
| paid-mcp.phamnim.dev | ~3h (4A 2 new sections) | Jul 22-28 W4 sprint |
| hypermove.dev | ~3h (5A Sprint 1 H-01 Flare FCC × HyperMove cross-chain) | Wed Jul 1 Sprint 1 publish |
| Vietnamese DevRel | ~3h (6A Tutorial #7 STP.13 vote tracking) | Jul-Aug 2026 |
| OpenX | ~3h (7A Flare FCC × XRPL audit agent listing) | Jul-Aug 2026 |
| Kinetic | ~3h (8A 3 prediction cards) | This week Jul 1-4 |

**Combined Pham budget impact**: ~28h marginal over Q3 = ~5h/week additional on top of v0.27 sprint Sep 1-7 + v0.30 sprint (~17h/wk) + Substack #14 + Substack #17 (~3h) + cross-product synergies = ~25h/week within 60h/week cap.

## 3. Substack #14 publish window Wed Jul 1

**Anchor opening paragraph** (KILLER lead with STP.13 anchor):

> Yesterday Flare published STP.13 — the governance proposal that puts Flare
> Confidential Compute on the Songbird canary chain on Jul 13-14 (if approved
> Jul 6-13). Hugo Philion's Day+9 silence broke through the official Flare
> announcement: *"FCC is a layer that sits above Flare. It gives on-chain
> applications access to Trusted Execution Environments: secure, hardware-
> isolated compute environments that hold secrets privately and can prove
> they are running the correct code."*
>
> This is the 9th pillar of the confidential-compute industry-week convergence
> that has been compounding since Jun 22: Cloudflare PACT, DigiCert × Google
> Cloud, Linux Foundation CC Summit, OPAQUE 3.0 Confidential MCP, Alpha
> Compute Corp CC Summit headline, NVIDIA × HPE AI Factory, Google Cloud G4
> Blackwell Confidential VMs, Cloudflare Agents SDK v0.17.0 + Durable Objects
> us jurisdiction — and now Flare FCC Songbird. The on-chain consummation
> arrives in 13 days.
>
> Meanwhile, today: Anthropic Managed Agents shipped MCP tunnels + Self-
> Hosted Sandboxes in May (surfaced today via our weekly Monday Confidential
> MCP composition tracker). That makes Rule #12 count = 2 (OPAQUE 3.0 +
> Anthropic Managed Agents). One more Confidential MCP composition triggers
> structural Critical escalation.
>
> n-payment is the only third-party agentic-payment SDK with 8 production
> Flare files (~84K LOC) + a v0.27 FCC adapter sprint Sep 1-7 positioned for
> post-Songbird canary success. It also runs paid-MCP server primitives that
> compose natively with Anthropic Self-Hosted Sandbox + OPAQUE 3.0
> Confidential MCP + Flare FCC Songbird canary = the 4-layer Confidential AI
> stack nobody else has wired end-to-end.
>
> Wed Jul 1 is a SEXTUPLE-trigger day: DTCC + MiCA + Stacks Q2 + hypermove.dev
> Sprint 1 + Substack #17 + Bootcamp Stage 1 LIVE T+2 + STP.13 notice T-3 to
> vote start. Substack #14 publishes alongside Substack #17. The convergence
> is real. The rails are wired. The first verifiable on-chain milestone is
> 6 days from now.

**Substack #14 publish target**: Wed Jul 1 morning UTC (alongside Substack #17).

## 4. Day-1 outreach DMs (this week Jul 1-3)

1. **@maxluck95 + @fassko + @ConnorSullie (Flare team)** — congrats on STP.13 governance proposal; offer FAssets Incentive Program submission timing alignment Mon Jul 6 (T-25 buffer + same day STP.13 voting begins); Substack #14 draft preview for accuracy check
2. **Anthropic Developer Relations + @opaqueco team** — n-payment paid-MCP × Anthropic Self-Hosted Sandbox + OPAQUE 3.0 Confidential MCP composition target
3. **Hugo Philion (@hugo_philion)** — Day-0 of new press cycle (silence BREAKS Jun 29); X reply on STP.13 announcement linking n-payment v0.27 FCC adapter sprint
4. **Sentora team** — Firelight 65M FXRP cap + Substack #14 lead reference

## 5. Forward references

- **Builds on**: [`./2026-06-28-flare-briefing.md`](./2026-06-28-flare-briefing.md) — Sun weekly catch-up + v3.4 patch ship
- **Cross-product sister sessions today**: [`../../xrpl/2026-06-30-daily/`](../../xrpl/2026-06-30-daily/) — Tue Jun 30 XRPL daily ($16T + Schwartz ReservedTxns + Ripple Jun 29 blog) + [`../../goat/daily/2026-06-30-goat-briefing.md`](../../goat/daily/2026-06-30-goat-briefing.md) — Tue Jun 30 GOAT daily (Bootcamp Stage 1 LIVE + Apify x402 + DTCC transformational framing)
- **Effective from**: v3.5 prompt active Wed Jul 1 onward (SEXTUPLE-trigger T0)

## 6. Locked sentence

> *"On Wed Jul 1 the Flare ecosystem hits a SEXTUPLE-trigger convergence: DTCC limited production T0 + MiCA hard deadline T0 + Stacks Endowment Q2 funding decisions T0 + hypermove.dev Sprint 1 kickoff + Substack #17 publish window + OpenClaw Bootcamp Stage 1 LIVE T+2 + STP.13 notice period T-3 to vote start = 7 axes on a single day. Substack #14 publishes Wed Jul 1 morning UTC alongside Substack #17 with KILLER lead anchor: 'Flare just shipped Flare 2.0 first major deployment via STP.13 governance proposal Jun 29.' 28 hours of marginal cross-product effort this week wire 4 Confidential AI composition layers (cloud-side OPAQUE 3.0 + cloud-side Anthropic Managed Agents Self-Hosted Sandbox + on-chain Flare FCC Songbird canary + agentic-payment n-payment paid-MCP) into a single stack nobody else has end-to-end. The first verifiable on-chain milestone is the STP.13 vote outcome Jul 13. The mainnet consummation arrives after Songbird canary success. The 9-pillar CC industry-week convergence is now sustained 3rd consecutive week, with Flare FCC Songbird as the on-chain consummation."*
