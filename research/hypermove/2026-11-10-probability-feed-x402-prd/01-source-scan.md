# Piece A: source scan (flashloan MCP, x402 rails, networks)

Scanned 2026-11-10, read-only. hypermove-app was on branch `main` with 83 uncommitted files; n-payment was at v0.31.0. Paths are relative to `/Users/phamdat/hypermove/hypermove-app`.

## A1. The public flashloan MCP is a stateless, free catalog by design

- `src/lib/mcp/flashloan/public-mcp.ts` (104 lines) serves `/api/mcp/flashloan` with `createMcpHandler`. It is gated by `FEATURE_MCP_FLASHLOAN_PUBLIC_STATELESS`, with a host/origin allowlist (`FLASHLOAN_PUBLIC_HOSTS`, `FLASHLOAN_PUBLIC_ORIGINS`), daily-hashed per-IP admission (`RateWindow`), and a 10 s body deadline. Bodies are bounded both in and out (`boundedJson`/`boundedBody`), and errors are mapped to HTTP status.
- Its docstring states the invariant: **"Dedicated catalog: never authenticates, meters, reads owned artifacts or writes knowledge."**
- Tools are registered from `publicSchemas` in `public-contracts.ts` (79 lines, zod), each gated by `publicOperationEnabled`. Each tool has a version (`assertVersionEnabled`). Responses carry a `{schema_version, request_id, operation, ok, error}` envelope with `retry_after_ms`.
- There are 16 tools today: flashloan EVM (watchlist, registry, inventory, candidates v1/v2, movers, discover, ingest, solve, simulate), Sui (3) and XRPL (2). **None of them cover prediction markets.**
- **Design consequence:** paid probability tools **must not** be added to this catalog, because metering would break its invariant. They need a separate paid surface (see A3) that reuses the catalog's transport hardening (`transport.ts`, `admission.ts`, the envelope).

## A2. HyperMove x402: one mock demo, one real quote-first rail

| File | What it is | Use for point 5 |
|---|---|---|
| `src/app/api/paid-endpoint/route.ts` (60 lines) | **Mock** x402 demo. It returns 402 with a v1 `WWW-Authenticate: x402-USDC` header, then accepts *any* `X-Payment` value and returns a hard-coded tx hash. Single chain (`PAYMENT_CHAIN`, default base-sepolia). | Do not reuse; it settles nothing. |
| `src/lib/mcp/npayment-rails.ts` (457 lines) | **Real** rail. `createNPaymentRail(id).settle()` handles EVM EIP-3009 USDC through `n-payment` with `MCP_FACILITATOR_PRIVATE_KEY`, and XRPL RLUSD through the T54 x402 facilitator (`XRPL_TREASURY_ADDRESS`). It fails honestly on a missing proof, missing key or unsupported chain. | Reuse as the settlement layer. |
| `src/lib/mcp/payment-router.ts` (197 lines) | `supportedNetworks()` builds the selectable matrix from `CHAINS` × `chainsFor('x402' / 'xrpl-x402' / 'mpp')`. `validateSelection`, `selectRail` (production refuses the mock), `MockPaymentRail`. | Reuse for network discovery and validation. |
| `src/lib/mcp/paywall.ts` + `gateway.ts` | **Quote-first** flow: a tool returns a `PaymentQuote {quoteId, chain, rail, asset, merchant, amount, issuer, nonce, expiresAt, instructions}`, then the caller invokes the `payments.settle` tool with `{quoteId, proof}`, then `settleQuote(userId, quoteId, proof, {tier, agentId})`. `X-Payment-*` headers are **not** read for quote-first tools. | The pattern for paid MCP calls. |

## A3. Network set for "all supported networks"

Real settlement today is the `USDC` map in `npayment-rails.ts` plus XRPL:

| Chain id | Asset | Status |
|---|---|---|
| `base-mainnet` | USDC `0x8335…2913` | real (EIP-3009) |
| `base-sepolia` | USDC `0x036C…CF7e` | real, testnet (use for e2e) |
| `arbitrum-mainnet` | USDC `0xaf88…5831` | real |
| `optimism-mainnet` | USDC `0x0b2C…Ff85` | real |
| `polygon-mainnet` | USDC `0x3c49…3359` | real |
| `xrpl-mainnet` / `xrpl-testnet` | RLUSD | real (T54 facilitator); testnet for e2e |
| `goat-mainnet` | — | advertised; returns `unsupported_chain` (no USDC) |
| Stellar (MPP) | — | fails with a hint until adapter credentials are wired |

- **Owner correction (2026-11-10): the target networks are XRPL, Base, Arbitrum, Robinhood and Sui**, the five the flashloan MCP covers. Optimism and Polygon are out of scope.

| Target | x402 settlement today | Gap to close in B/D |
|---|---|---|
| Base | real (USDC EIP-3009); base-sepolia for e2e | none |
| Arbitrum | real (USDC EIP-3009) | no testnet entry for e2e |
| XRPL | real (RLUSD via T54); xrpl-testnet for e2e | none |
| Robinhood (chain 4663) | **none**: absent from n-payment; in hypermove-app only under `src/lib/mcp/flashloan/` (`networks.ts`, `engine.ts`, …) | verify a settlement asset (USDC? EIP-3009?) on 4663, then add a rail entry |
| Sui | **none**: n-payment has Sui only as a CAIP-2 wallet family (`src/ows/caip2.ts`), with no payment scheme | choose a Sui x402 scheme/facilitator, or server-verified native Sui USDC transfer |

- **Rule for the PRD:** advertise payment only on target networks where `isRealPaymentsConfigured(chain)` is true at runtime. Robinhood and Sui are listed as `planned` with an honest `unsupported_chain` hint until their rails exist, never with a mock. n-payment's "27 chains" figure is a client-side SDK claim, not HyperMove settlement coverage.
- **Testnet e2e coverage gap:** only `base-sepolia` and `xrpl-testnet` are testnets. Arbitrum, Optimism and Polygon have no testnet entry in the USDC map, so their e2e needs either testnet entries (a code change) or a tiny-amount mainnet canary with owner approval.

## A4. Point-5 data sources available locally

- **Venue reads:** Limitless public REST (`/markets/<slug>`, `/markets/<slug>/orderbook`, `/markets/active`). These are the same calls as the scanners in `.nim/limitless-15m-readonly-scan-20261110/scan.mjs`, with an 8 s timeout and 2 retries.
- **Settlement history for calibration:** about 50 settled ETH 5m windows (r12, r14–r21 logs) and 12 settled 15m asset-windows. That is enough for schema tests, not for a calibration curve (see [business analysis](../../prediction-markets/2026-11-10-entry-options-replay-and-upgrades/README.md)).
- **Normalization traps**, each to become a quality flag: the placeholder 0.11/0.89 book, 0.03/0.97+ one-sided quotes, orderbook 404 after FUNDED, raw `size` already 6-decimal, `minSize` being an LP threshold, group slugs, NegRisk vs binary, and the Chainlink TWAP basis.

## A5. Open items for piece B

1. Surface: a new `/api/mcp/prediction` paid MCP, or paid tools inside the existing gateway (`/api/mcp`) that already has `payments.settle`. Leaning gateway, which avoids a second settlement path. To be decided in B, with a Gstack check in C.
2. Data licensing: the Limitless/Polymarket terms on redistributing quotes (S check, blocking before any paid launch).
3. Persistence: the flashloan module uses `pg` with an inline DDL constant and a `Repository` interface (`src/lib/mcp/flashloan/storage.ts`); there is no migrations directory. Schema in the PRD §4.2.
