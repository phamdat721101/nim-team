# Share copy and recording notes

## Recommended upgrade: prompt and MCP

Share [the prompt-based MP4](05-prompt-mcp-demo.mp4). It removes the Node-script presentation and shows the user prompt, expected MCP calls and an answer table. It is an illustrated flow with an explicitly dated example, not a recording of live authenticated Finance tool execution.

Suggested caption: “Ask an agent for XRP-linked rates on Flare, inspect its Finance MCP calls, and keep the answer's rate kind and source time visible. Illustrated flow; example data is dated.”

## Earlier script-based version

Suggested caption:

> A short terminal walkthrough of XRP-linked rates on Flare with Finance MCP: discover capabilities, read the current contract digest, request XRP/FXRP rates, and preserve rate kind and observation time. The clip includes a clearly dated trailing-yield example; authenticated access is required for current rates.

The video is silent with readable on-screen instructions. No browser window was opened. It contains an actual read-only public MCP catalog check, an explicitly unexecuted authenticated request template, a saved production-summary replay and the actual missing-authentication result from the supplied CLI.

Timeline:

| Seconds | Screen |
| --- | --- |
| 0–8 | Public endpoint versus authenticated Finance endpoint |
| 8–21 | Rate-tool request and dynamic digest |
| 21–35 | Dated stXRP/earnXRP trailing-yield summary |
| 35–44 | How to run a live request with private credentials |

The sample is a summary, not a full `finance.rates.response/1` response. Its original capture did not include the full row windows or Kinetic supply/borrow rates; those remain unavailable. No current-rate or market-completeness claim is made. The clip explicitly separates historical vault yields from posted lending and borrowing rates.

Source: the earlier same-day production probe retained in `hypermove-app/.nim/finance-xrpl-deploy-episode.json`. Source hashes and generation/verification evidence are kept privately in `.nim/flare-rates-video-2026-11-10/`. No credentials or signed transactions appear in the recording.
