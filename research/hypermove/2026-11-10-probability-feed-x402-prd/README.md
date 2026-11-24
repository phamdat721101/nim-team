# 2026-11-10: Probability feed (point 5) on the flashloan MCP with x402: PRD package

> The owner narrowed scope to **PRD only, no code** (2026-11-10), which brought the package down to L. B, C and D are merged into one PRD, and E (export) is done with owner approval.

Origin: business point 5 (a market-implied probability feed) from the [entry-options session](../../prediction-markets/2026-11-10-entry-options-replay-and-upgrades/README.md). It serves **HyperMove** (paid agent-callable endpoint) and the **n-payment** rail.

## Pieces

| Piece | Size | Status | File |
|---|---|---|---|
| A. Source scan: flashloan MCP, x402 rails, networks | S | **done** | [`01-source-scan.md`](01-source-scan.md) |
| B+C+D. PRD: solution, I/O and data schemas, network matrix, Gstack review (19/42; Tigers 5.05/15), nim-deliver System Map, EDGE-01…08, e2e plan, task plan P-0…P-10 | L | **done** | [`02-prd-probability-feed-x402.md`](02-prd-probability-feed-x402.md) |
| E. Export to `../../hypermove/hypermove-app/PROBABILITY-FEED-X402-PRD.md` | S | **done** (file only, uncommitted, owner-approved) | — |

## Owner decisions (2026-11-10)

1. **Base: the flashloan MCP, not n-payment.** Probability tools reuse the flashloan module's reviewed network reads (`evm.ts` for Base/Arbitrum/Robinhood, `sui.ts`, `xrpl.ts`), transport and admission.
2. **Surface: a new paid endpoint `/api/mcp/flashloan/paid`.** The public `/api/mcp/flashloan` catalog stays free and stateless (its invariant is unchanged).
3. **Settlement: each ecosystem's own SDK, on Base, Arbitrum and XRPL only.** Owner wording: "let use sdk support from Base, Arbitrum, and XRPL AI". This is read as the x402 SDK for Base and Arbitrum, and the XRPL AI / t54.ai x402 stack for XRPL; owner to correct if not. **Robinhood and Sui are `planned`**: probability reads are available, but paid access is refused with an honest `unsupported_chain` hint until an SDK exists.

Constraints found while recording this:
- No Base/Arbitrum x402 SDK is installed in hypermove-app. Piece B must choose one, pin it to an exact version at least two weeks old, and justify the new runtime dependency (WR-05).
- `xrpl@5.0.0` is installed but carries 4 recorded ESM/CJS crash workarounds, and the Next.js app does not import it today. Importing it into a route is a known risk that B/D must test live (see the `RUN_LIVE_XRPL_TESTS=true` Tier 2 test).

## Headline findings (piece A)

1. The public flashloan MCP is deliberately stateless and unmetered, so paid probability tools need their own surface.
2. HyperMove's `/api/paid-endpoint` is a mock. Real x402 is the quote-first gateway (`paywall.ts`, `payments.settle`, `npayment-rails.ts`).
3. Target networks (owner, 2026-11-10): XRPL, Base, Arbitrum, Robinhood, Sui. x402 settles today on Base, Arbitrum (USDC) and XRPL (RLUSD). Robinhood and Sui have no payment rail yet; they ship as `planned` with an honest hint until rails exist.

## Locked sentence

*"HyperMove's real quote-first x402 rail already settles on Base, Arbitrum and XRPL, so a paid probability feed should plug into that gateway rather than the free flashloan catalog or the mock demo endpoint, and Robinhood and Sui need their own rails before they can be paid."*
