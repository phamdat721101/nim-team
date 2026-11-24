# XRP rates on Flare — short terminal walkthrough

**Date:** 2026-11-10  
**Topic:** [Flare](../README.md)

## Latest version: prompt + MCP

Use [05-prompt-mcp-demo.mp4](05-prompt-mcp-demo.mp4) for sharing. This 43-second upgrade shows a natural-language prompt, Finance MCP call previews and a readable answer table. No Node or shell command appears in the video. The flow is explicitly illustrated: authenticated Finance calls were not executed here, and the answer uses the clearly dated saved example.

[Copy-paste the prompt](07-copy-paste-prompt.md) into an agent connected to authenticated Finance MCP. If the tools are unavailable, the agent should report the access requirement instead of inventing a current rate.

## Takeaways

- A 44-second silent MP4 demonstrates endpoint discovery, the Finance request, a dated yield example and the live authentication prerequisite.
- The public endpoint check was executed during the terminal recording. Private Finance rates were not freshly fetched: no Finance credential is available in this session.
- The rate example comes from the saved production summary captured at **2026-11-10 00:35 UTC**. stXRP **3.1026%** and earnXRP/FXRP **0.8635%** are annualized trailing yields, not current lending/borrow quotes. The video permanently labels the example and date.

## Files

| File | Purpose |
| --- | --- |
| [00-share-copy-and-notes.md](00-share-copy-and-notes.md) | Caption and usage notes |
| [01-flare-xrp-rates-walkthrough.mp4](01-flare-xrp-rates-walkthrough.mp4) | Shareable 1600×900 H.264 terminal video |
| [02-terminal-session.cast](02-terminal-session.cast) | Actual asciinema v2 session; replay locally |
| [03-flare-rates.mjs](03-flare-rates.mjs) | Runnable MCP client and explicit request/example modes |
| [04-recorded-example.json](04-recorded-example.json) | Dated source summary used in the replay |
| [05-prompt-mcp-demo.mp4](05-prompt-mcp-demo.mp4) | Recommended prompt → MCP → answer video |
| [06-prompt-mcp-session.cast](06-prompt-mcp-session.cast) | Illustrated agent-conversation recording |
| [07-copy-paste-prompt.md](07-copy-paste-prompt.md) | Natural-language prompt for a connected agent |

## Run the client

In an isolated folder, copy the client as `flare-rates.mjs`, copy the recorded example as `recorded-example.json`, and install the SDK:

```sh
npm init -y
npm install @modelcontextprotocol/sdk@1.26.0
node flare-rates.mjs --public-check
node flare-rates.mjs --request
node flare-rates.mjs --example
```

For a current rate response, configure `MCP_URL` to the authenticated Finance endpoint and `MCP_TOKEN` through your private environment/credential mechanism, then run `node flare-rates.mjs --live`. Do not type a token into a recorded terminal or commit it to files. The live mode discovers tools, obtains the current `ratesContractDigest` from capability warnings, and requests Flare XRP/FXRP rates. It never hardcodes a digest, signs or sends a transaction.

The general capability bootstrap uses `network:"xrpl"` because that request contract excludes Flare; the subsequent rates request selects `networks:["flare"]`. Distinguish general `contractDigest` from `ratesContractDigest`. Live authenticated mode is source/schema-checked and fixture-validated, not exercised against private production here.

## Cross-references

- [Exact Finance request and access boundary](../2026-11-10-xrp-rates-via-finance-mcp/README.md)
- [Published XRPL builder guide](https://www.overguild.com/blog/xrpl-builder-tools-escrow-lending)

**Locked sentence:** Show the real request and evidence date; never present a recorded yield summary as a current MCP quote.
