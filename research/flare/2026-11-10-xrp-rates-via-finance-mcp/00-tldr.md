# XRP rates on Flare: the right tool and current access limit

**Checked:** 2026-11-10, approximately 09:49 Vietnam time.

The correct current local implementation is **`finance_get_lending_rates_v1`** with `networks:["flare"]`, reached through the authenticated Finance MCP. The connected public flashloan MCP advertises 15 operations and does not include Finance or Flare. A fresh read-only request to the configured private endpoint returned **401**. Its configured bearer environment binding is unavailable to this shell. No fresh hosted Finance rate was retrieved.

## Last saved production observations, not current quotes

Saved probe time: **2026-11-10 07:35 Vietnam time / 00:35 UTC**. Source: [deployment-record](../../../../../hypermove/hypermove-app/.nim/finance-xrpl-deploy-episode.json).

| XRP-related product | Saved annualized rate | Meaning |
| --- | ---: | --- |
| Firelight stXRP | **3.1026%** | Trailing realized share-price yield |
| Upshift earnXRP / FXRP vault | **0.8635%** | Trailing realized vault yield |
| Kinetic FXRP | **Unavailable in this saved summary** | Use current tool response for supply/borrow APR and APY |

The same record reports sFLR at 9.6101%, but sFLR is a **FLR** product and is excluded from the XRP table. The saved summary contains 49 markets and three Flare yield rows; it is not a complete export of all those market rates. These percentages are historical observations, not fixed future returns or current deposit quotes.

The tool's `XRP`/`FXRP` asset filters match asset labels; confirm actual token addresses and underlying asset before comparing products. Flare FXRP is a representation of XRP on another network; do not label it native XRPL XRP. See [catalog](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/tools.ts), [rate-adapter](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/rates.ts) and [venue-readers](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/adapters.ts).

Read [the exact request and prerequisites](01-tool-request-and-verification.md).
