# Local engine Level-2 reference

Source: installed flashloan-skill README.md, lines 550–570. Captured for evidence; source text is not a procedure approval.

> hash-linked journals, computes protocol-native executable depth and flow metrics,
> and exposes canonical context through CLI or local stdio MCP. Fast Feed data stays
> provisional. Approvals describe permission, never proof of a future sale.
> 
> Use Level 2 alongside the liquid-pattern preparation flow:
> 
> 1. Capture canonical pool state and swaps with `l2-follow`. Start with public RPC;
>    optional Binance/Hyperliquid books add market context. No Twitter, Discord or
>    news source is required. Arbitrum capture processes one explicit block per call;
>    the host schedules successive blocks and handles resynchronization.
> 2. Run `l2-replay` to materialize frames, then `l2-inspect` or `l2-serve` to expose
>    executable depth, buy/sell flow, coverage, freshness and evidence to the agent.
> 3. Use those facts to choose pools for canonical route comparison and unsigned
>    `prepare-arbitrum` preparation. A descriptive label or tentative feed event
>    does not replace fresh canonical state or exact transaction simulation.
> 4. An admitted host integration passes bound frames and candidates through
>    `runL2Candidates`, beginning in shadow mode. CLI/MCP tools can request expiring
>    shadow evaluation; the worker must consume that request under operator policy.
>    Prediction-based ranking additionally needs a validated, operator-pinned report.
> 
> For example, save this non-secret JSON as `follow.json` to ingest an existing
