# Session — Aave Agent Frontend + MCP Analysis

**Date:** 2026-10-23 (Friday)
**Topic:** [Aave](../README.md)
**Owner:** Kiro (agent-run research session)
**Methodology:** Live research — headless-browser trace of `app.aave.com` (accessibility snapshots, console/network capture, downloaded + grepped live JS bundles) + direct documentation review of `aave.com/agents` and `aave.com/docs/mcp*` + a live, read-only `curl` call against the public `mcp.aave.com` MCP endpoint and its server card.

## Source

- **app.aave.com:** live session, no wallet connected, no transaction signed or sent. All on-chain "transaction building" claims are sourced from static analysis of the site's own compiled JavaScript (`_next/static/chunks/*.js`), not from executing a transaction.
- **aave.com/agents**, **aave.com/docs/mcp**, **aave.com/docs/mcp/getting-started**, **aave.com/docs/mcp/tools** — read directly via browser.
- **mcp.aave.com** — public, unauthenticated JSON-RPC MCP endpoint, called read-only (`GET /health`, `GET /.well-known/mcp/server-card.json`, `POST /` `tools/call get_markets`).

No `_ingest/` artifact was created for this session — all source material is either a cited live URL or a `curl`/browser transcript reproduced inline in the content files.

## Files in this session

| # | File | What it covers | Read time |
|---|------|---------|-----------|
| 1 | [`01-frontend-wallet-flow.md`](./01-frontend-wallet-flow.md) | app.aave.com module map, wallet-connect flow, decompiled Supply transaction-builder (router/deposit/callData pattern, Relay SDK), reproducible evidence trail | 8 min |
| 2 | [`02-aave-mcp-agents.md`](./02-aave-mcp-agents.md) | aave.com/agents positioning, full MCP action lifecycle, tool inventory (docs vs. live server card — 53 tools, more than documented), live `get_markets` call and cross-verification of the Pool proxy address | 10 min |

**Recommended reading order:** `00-tldr.md` → `01-frontend-wallet-flow.md` → `02-aave-mcp-agents.md`. The two content files are cross-referenced at the end of file 02.

## Headline takeaways

1. Both Aave's human web app and its agent-facing MCP terminate in the same non-custodial guarantee: an unsigned transaction the user's own wallet must approve.
2. The live app bundle contains a complete, working Supply transaction-builder that routes through an executor contract (`0x40b72bB73B1E9380629B205e7880Fa409ae7fcc9`) using Relay-protocol-style `approve → approve → deposit(token, vault, callData, minAmountOut)`, where `callData` is an ABI-encoded `Pool.supply()` call with a sentinel max-amount placeholder — this is an agent/checkout-oriented path (`qrcodeActionType: "AAVE_SUPPLY"`), not necessarily the everyday human Dashboard modal.
3. `mcp.aave.com` needs no API key and exposes 53 live tools (vs. ~40 advertised on the marketing page and a smaller set enumerated on the docs "Tools" page) — the live `tools/list`/server-card is the authority, as the docs themselves state.
4. `prepare_action`'s documented discriminated-union response shape (`TransactionRequest` / `Erc20ApprovalRequired` / `PreContractActionRequired` / `InsufficientBalanceError`) structurally matches the multi-step approve-then-act pattern found live in the frontend bundle.
5. A single live `get_markets` call cross-verified the canonical Aave V3 Ethereum Pool proxy address (`0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2`) against the same address found hardcoded as a parameter in the frontend's Supply transaction-builder — the strongest hard link between the two halves of this investigation.

## Open follow-ups

- Capture the human-facing Dashboard "Supply" modal's actual transaction-builder (requires a connected, funded test wallet to trigger the lazy-loaded chunk) and compare it against the cross-chain checkout path documented here.
- Make a live `prepare_action` call (needs a real wallet address with a position, or a throwaway address) to see the exact `__typename` shape returned for a mainnet USDC supply, and compare byte-for-byte against the decompiled frontend builder.
- Determine whether the `AAVE_SUPPLY` QR/checkout widget found in chunk `6840` is actually what backs `prepare_action`, or a separate "pay with crypto" product surface (e.g. merchant checkout) that happens to share naming conventions with the agent lifecycle.

## Cross-references

- **n-payment skill** — same prepare/sign separation of concerns as x402/ERC-8004 agent-payment flows; worth a side-by-side lifecycle comparison in a future session.

## How this session was produced

```
live browser session (app.aave.com)  →  JS bundle download + grep/decompile
                                      →  docs pages (aave.com/agents, /docs/mcp*)
                                      →  live curl against mcp.aave.com (health, server-card, tools/call)
                                      →  00-tldr.md + 01-*.md + 02-*.md (this session)
```
