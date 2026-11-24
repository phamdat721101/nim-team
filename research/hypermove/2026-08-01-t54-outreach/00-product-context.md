# HyperMove product context (refreshed 2026-08-01)

Source-grounded summary of `hypermove-app/src/lib/mcp/**` — for future agent sessions
to load instead of re-reading the whole tree. See `~/.kiro/steering/hypermove-mcp-xrpl.md`
for the architecture reference this doc complements.

## What HyperMove is

An MCP (Model Context Protocol) gateway at `hypermove.xyz` exposing cross-chain reads
(EVM via Moralis/Alchemy/QuickNode, Stellar, XRPL, Flare, GOAT Network), synthesis
tools, x402/MPP-metered payment settlement, and a self-improving memory system
("Dream Cycle") to any MCP client (Claude Desktop, Cursor, MCP Inspector, agent SDKs).

## Layer map (unchanged from steering doc, reconfirmed this session)

```
mcp-handler → withMcpAuth → gateway.callTool
  └─ Tier R/S reads → buildRouter().dispatch({chain, method, params})
       └─ providers/{real,flare,goat,mock}.ts implement DataProvider
  └─ payment tools → payment-router.ts → npayment-rails.ts (real n-payment SDK)
```

- **`server.ts`** — the real Streamable-HTTP MCP transport (not a bespoke JSON-RPC
  endpoint). Registers every tool from `tools.ts` through `gateway.callTool` so
  auth/metering/ledger apply uniformly.
- **`gateway.ts`** — the metering pipeline: admin bypass → active paid session →
  free-tier rate limit → `-32402` x402 challenge → settle → dispatch → ledger record.
  Confidential-tool args are redacted to key names before logging.
- **`payment-router.ts` + `npayment-rails.ts`** — network/rail/asset selection +
  real settlement. **XRPL settlement routes through T54's x402 facilitator**
  (`settleXrplRlusd`), not EIP-3009 — this is the piece most relevant to any
  T54-adjacent BD conversation. EVM chains settle via `transferWithAuthorization`
  broadcast from a facilitator wallet.
- **`catalog.ts`** — deterministic, in-memory catalog of every read operation across
  providers, chains, and protocols. Zero network; sorted by id for CI drift-stability.
- **`xrpl-sources.ts` / `xrpl-toolkit.ts` / `xrpfi-sources.ts`** — curated, dated,
  source-labeled corpus files (the "corpus-grounded, not fabricated" pattern). These
  already track T54's `docs.t54.ai`, `xrpl-x402.t54.ai`, `t54.ai/x402-secure`, and the
  XRPL AI Hub (`xrpl-ai.org`) — refreshed this session, see `01-t54-deep-dive.md`.
- **`dream/*.ts`** — Dream Cycle: a scheduled per-agent memory consolidation pipeline
  (preprocess → extract → cluster → consolidate → prune), backed by a per-process
  rebuild-on-read vector index (`dream/index.ts`) since the underlying store has no
  cross-process persistence. This is the "agent gets better at daily tasks" mechanism
  referenced in the T54 outreach message.

## Flag discipline (from steering doc — still current)

Two generations of feature flags, now unified to the same opt-out-by-default
semantics: `subFlag()` (v2.0 gateway) and `v3Flag()` (v3.0/v4.0, flipped 2026-07-18
from opt-in to opt-out). Any not-yet-live capability must return an honest
`softEmpty()` rather than a fabricated value.

## What's live and settlement-capable today

- XRPL RLUSD payments settle for real through T54's mainnet/testnet facilitator.
- EVM x402 payments settle for real via EIP-3009 on Base/Arbitrum/Optimism/Polygon
  (GOAT mainnet has no deployed USDC yet — honest `not_configured` hint returned).
- MCP tools span cross-chain reads, XRPL MPT/vault/lending (amendment-gated),
  Flare FTSO/FAssets/FDC/FCC (corpus-grounded until contract-verified), GOAT
  BitVM2/lending/identity reads.

## Where T54 fits

T54 is not a competitor or a data source HyperMove reads from — it is the
**settlement counterparty** for every XRPL-side payment HyperMove's gateway
processes. The relationship is: HyperMove is the agent-facing workspace/gateway;
T54's XRPL x402 facilitator + Trustline risk engine is the settlement + trust rail
underneath it. This is the frame the outreach message is built on (see
`02-gstack-review.md`).
