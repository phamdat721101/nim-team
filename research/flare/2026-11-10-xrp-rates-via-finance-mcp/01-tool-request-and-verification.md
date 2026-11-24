# Retrieve current XRP-related Flare rates

## Select the Finance service

The connected public endpoint is `https://mcp.overguild.com`. Its freshly returned `flashloan_capabilities` contains no Flare or Finance operation. Do not send `network:"flare"` to public arbitrage tools whose schemas reject it.

The configured private MCP is `https://hypermove.duckdns.org/api/mcp`. An unauthenticated `tools/list` probe returned HTTP 401 at `2026-11-10T02:49:37.073Z`. No token was printed, created or requested in chat. Existing host configuration names a bearer environment binding, but that binding is absent from this execution environment. This is an access prerequisite, not evidence of a failed Finance implementation. Evidence: [private access probe](../../../.nim/flare-xrp-rates-2026-11-10/private-access-probe.json) and [public capabilities](../../../.nim/flare-xrp-rates-2026-11-10/public-capabilities.json).

1. Make the existing Finance MCP connection available with its configured authentication. Use the host credential/configuration mechanism; keep secrets out of request bodies, research notes and chat.
2. Inspect that connection's `tools/list` and advertised Finance input schemas.
3. Call `finance_get_capabilities_v1` using its advertised capability request. Read **`ratesContractDigest` from response warnings**. The separate `contractDigest` belongs to general Finance and is not interchangeable with the rates digest.
4. Invoke `finance_get_lending_rates_v1` with the arguments below. Replace the placeholder with the exact current returned digest; authentication is also required.

```json
{
  "schemaVersion": "finance.rates.request/1",
  "requestId": "flare-xrp-rates-20261110",
  "ratesContractDigest": "<current ratesContractDigest from capabilities>",
  "networks": ["flare"],
  "assets": [{ "symbol": "XRP" }, { "symbol": "FXRP" }],
  "side": "both",
  "includeDocumented": false
}
```

Source: [rates schema](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/finance-rates-v1.schema.json) and [finance catalog](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/tools.ts).

## Interpret the response

| Field or rate kind | Interpretation |
| --- | --- |
| `posted-variable` | Posted supply/borrow APR/APY, e.g. a configured Kinetic market; can change |
| `realized-trailing` | Historical share-price growth annualized over `window.seconds`; not a posted lending quote |
| `documented-headline` | Documentation-derived approximation; excluded by this request |
| APR/APY fields | Decimal fractions: `0.031026` = `3.1026%`; retain APR/APY distinction |
| `observation.point` | Pinned chain block identity for the row |
| `observation.observedAt`, `expiresAt` | Observation freshness, not a price guarantee |
| `coverage.missing` | Missing providers/venues/windows; partial or empty is not zero yield |
| `requiresBridge`, `asset`, `assetLabel` | Verify the actual underlying asset and representation of XRP |
| `execution:false` | Read-only research; no funds moved |

Compare rows within the same `rateKind` and account for each trailing window separately. The default requested window is seven days, but actual `window.seconds` is authoritative. Do not rank a staking/vault trailing APY as if it were a same-basis borrow rate. Source: [rates adapter](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/rates.ts).

If the XRP filter returns fewer venues than expected, a bounded second call with `assets:null` can inspect configured Flare market labels and token addresses. Exclude FLR/sFLR from XRP-only reporting. Missing markets remain a coverage/configuration question, not a reason to guess rates.

## Configuration and proof limits

Flare rate reads use chain ID **14**. The worker needs `FINANCE_FLARE_RPC_URL` and reviewed market/vault/yield-token addresses. Archive support enables historical reads where required. Firelight uses checkpoints; Sceptre has a distinct historical reader; Upshift uses historical share-price reads. The local sample leaves RPC and venue lists blank, so it cannot reproduce production rates without establishing those pins. Sources: [sample configuration](../../../../../hypermove/hypermove-app/.env.example) and [venue readers](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/adapters.ts).

Remote HyperMove HEAD was rechecked as `f2defc64f2608e649ba8369b8bb41fcf3476b9f7`. Newer Finance/rates implementation is local; that remote revision alone is insufficient.

Fresh proof: public MCP capabilities, private endpoint 401 with verified TLS and a DNS-pinned address, current local catalog/schema/source dependencies, remote HEAD. Historical proof: the 07:35 Vietnam-time saved production summary. Not performed: authenticated hosted rate fetch, configured local Flare replay, deposit, approval or transaction.

AS-SCP overview → graph → symbol hydration supplied bounded navigation. Exact source symbols/paths/hashes are checked before spec compilation. The strict harness validates the access boundary and historical-rate conversions, with verification caching scoped to immutable evidence. This does not cache live rates as current quotes. Reusable procedure adoption remains subject to owner approval.
