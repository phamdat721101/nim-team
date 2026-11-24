# Prompt for an agent connected to Finance MCP

> Use the authenticated Flashloan Finance MCP to get current XRP-linked rates on Flare. First call `finance_get_capabilities_v1` and read the current `ratesContractDigest` from its warnings. Then call `finance_get_lending_rates_v1` for `networks:["flare"]`, assets XRP and FXRP, `side:"both"`, and `includeDocumented:false`.
>
> Return a compact table with asset, venue, supply APR/APY, borrow APR/APY where available, rate kind, observation time, window and coverage gaps. Keep posted-variable rates separate from annualized trailing vault/staking yields. Flare XRP exposure may use FXRP or XRP-backed products; identify the actual asset.
>
> Read only. Do not sign, send, deposit or trade. If the authenticated tools or current data are unavailable, say what is missing. Do not present an old snapshot as a current quote.

The upgraded video illustrates this workflow. Its Finance calls are previews, not live tool execution. The displayed stXRP and earnXRP rates come from the saved production summary captured at 2026-11-10 00:35 UTC.
