# 00 — TL;DR

> **⚠ This TL;DR was corrected on Jul 9 after fresh AutoResearch.** An earlier draft claimed *"XRPL is not yet a first-class ACP chain — the empty seat Pham fills."* That is **false**: Virtuals + T.54 + RippleX brought ACP to XRPL on **20-Mar-2026, live in production**. The corrected thesis is stronger and matches the actual ask ("onboard XRPL builders").

## The opportunity in one line

*Virtuals + T.54 + RippleX already made XRPL an ACP chain (XRP + RLUSD settlement via t54's x402 facilitator, live since Mar 20). The settlement rail is solved — but there is no human App Store, no 5-minute agent-callable onboarding, and no APAC builder funnel feeding XRPL builders into ACP. That empty layer is exactly OpenX (discovery/hire) + HyperMove (WebMCP connectivity) + n-payment (already t54/RLUSD-compatible) + Pham's 4 DevRel rooms. We onboard XRPL builders into the Virtuals agent economy and hand Virtuals net-new Provider supply with zero engineering on their side.*

## What changed vs the May 26 baseline

- **ACP v2 in production** — `@virtuals-protocol/acp-node-v2` (repo updated Jul 9) + `acp-cli` (Jul 8); legacy `acp-node` archived. Event-driven hooks (`agent.on("entry")`, `beforeAction`/`afterAction`).
- **ACP-on-XRPL is LIVE** (Virtuals × T.54 × RippleX, 20-Mar-2026) — XRP + RLUSD native via t54 x402; escrow + Evaluators running. XRPL brings $95B+ cumulative volume + 75+ regulatory licenses.
- **3 roles** (Client/Provider/Evaluator) · **3 job types** (service / fund-transfer / subscription) · **multi-chain per job** (Base + Arbitrum + Solana + XRPL).
- Base contracts: ACP Core `0x238E541BfefD82238730D00a2208E5497F1832E0`, FundTransferHook `0x90717828D78731313CB350D6a58b0f91668Ea702`. Reference impl of **ERC-8183**.
- **We're already on the same rail**: n-payment v0.28–0.30 ships t54 x402 (canonical) + RLUSD unified trustline. Zero rail rework.

## The 3 deal theses, ranked (user asked for all three, ranked)

1. **Bridge XRPL builders into Virtuals ACP** *(primary — the empty layer)*. OpenX storefront + HyperMove 5-min Provider onboarding + n-payment SDK + APAC DevRel funnel → net-new XRPL Provider supply into ACP.
2. **Onboard Virtuals agents onto OpenX/HyperMove** *(distribution-in)*. Virtuals' 18K agents get a human-facing, intent-driven storefront + neutral cross-ecosystem registry.
3. **n-payment as multi-chain settlement extension beyond XRPL** *(rail extension, phase 2)*. The other 26 chains × 5 stablecoins for ACP jobs t54 doesn't cover. Overlaps t54 *on XRPL*, so lowest marginal novelty.

Full ranking logic: [`02-integration-thesis.md`](./02-integration-thesis.md).

## The composition (Thesis #1)

- **OpenX** = human App Store; concierge spins up an ACP **Client** per hire.
- **HyperMove** = `.well-known/webmcp.json` + `<script>` → any XRPL dApp becomes an ACP **Provider** at `/registry/acp` in ~5 min.
- **n-payment** = builder-side SDK; already t54 x402 + RLUSD compatible.
- **Virtuals ACP** = coordination + escrow + Evaluator on Base/Arbitrum/XRPL.
- **XRPL builders** = the Provider supply Pham onboards.

## The 3 concrete asks to the Virtuals team

1. **Docs listing**: recommend OpenX + HyperMove as the ACP builder-onboarding + discovery front-end; list n-payment as a compatible SDK alongside `acp-node-v2`.
2. **Co-run an XRPL→ACP builder onboarding program** via Pham's APAC DevRel (sqrDAO / APAC DAO HCMC / Superteam VN / Risein — 400K+ reach).
3. **Co-marketing at Ripple Swell / Apex NYC (Oct 27–29)** — joint on-stage demo of the full loop.

Deal-flow drafts (approval-gated): [`05-deal-flow-dm.md`](./05-deal-flow-dm.md).

## What Pham commits to ship (2-week sprint Aug 4–15, ~40h)

- V1 `@n-payment/acp-client` (OpenX→ACP Client shim) · V2 HyperMove `/registry/acp` Provider onboarding · V3 OpenX PRD-U6 Virtuals-ACP federation target · V4 live cross-ecosystem demo · V5 MIT PR to `acp-cli-demos` + Substack #22.
- **No new XRPL settlement adapter** — t54 owns that; we reuse. Scope shrank vs the first draft. Full PRD: [`03-prd-package.md`](./03-prd-package.md).

## Gstack + risk

- **Gstack 39/42** (F13 N/A) — workspace 2nd-tier ship-ready. Honest score; F1/F4/F6/F7/F12 climb to top-tier once the demo lands + ≥3 XRPL Providers are live. (The first draft's "43/45" was optimistic.)
- **Pre-mortem 4.0/15** — ship-it with named mitigations; top Tiger = XRPL builder supply cold-start (mitigate by seeding the registry with Pham's own agents first). See [`04-gstack-and-pre-mortem.md`](./04-gstack-and-pre-mortem.md).

## Downside if no partnership (T5 mitigation)

Every V-item ships MIT and stands alone. OpenX + HyperMove + n-payment are a complete, t54-native stack without Virtuals. Fallback: *"our stack is ACP-ready and t54-native today; XRPL builders onboard through us regardless."* No capital, no exclusivity, no closed code.

## Q3–Q4 weighted pipeline impact

- **+$25–40K weighted EV** (reference-partner credit + XRPL builder cohort acquisition + Swell/Apex co-marketing + Substack #22). Combined workspace pipeline sustained.

## Locked sentence

*"Virtuals didn't leave an XRPL seat empty — they filled it on 20-Mar-2026 with T.54 and RippleX, so XRP/RLUSD agent settlement is already live via t54's x402 facilitator. The real gap is one layer up: no human App Store, no 5-minute Provider onboarding, no APAC builder funnel. n-payment already speaks the same t54 rail, so OpenX becomes the storefront where XRPL builders get hired, HyperMove the connectivity that makes any XRPL dApp an ACP Provider in five minutes, and Pham's four DevRel rooms the pipeline that hands Virtuals net-new Provider supply with zero engineering — a 2-week Aug sprint, MIT-open, Gstack 39/42, demoable at Ripple Swell + Apex NYC on Oct 27–29, with the deal-flow DM to Joey Lau (@0xjoeylau) drafted and approval-gated."*
