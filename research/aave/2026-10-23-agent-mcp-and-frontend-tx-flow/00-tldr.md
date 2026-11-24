# TL;DR — Aave Agent Frontend + MCP Analysis

**Date:** 2026-10-23
**Method:** Live headless-browser session against `app.aave.com` (accessibility snapshots, console/network capture, downloaded + grepped the live Next.js JS bundles) plus a live, read-only `curl` call against the public `mcp.aave.com` endpoint and the `aave.com/docs/mcp*` pages.

## Headline takeaways

1. **No wallet, no custody, ever.** Both the web app and the MCP server follow the same rule: the frontend/agent only *builds* a transaction (or EIP‑712 typed data); the user's own wallet is the only thing that can sign and broadcast it. Confirmed in code (bundle `6840-ed4c0d1aa30e0295.js`) and in docs (`prepare_action` returns an unsigned `TransactionRequest`).
2. **Found a concrete, compiled Supply transaction-builder in the live bundle.** It targets a router/executor contract (`0x40b72bB73B1E9380629B205e7880Fa409ae7fcc9`) with signature `deposit(address token, address vault, bytes callData, uint256 minAmountOut)`, where `callData` is the ABI-encoded `Pool.supply(asset, amount, onBehalfOf, referralCode)` call, `amount` is a sentinel max value (`0xfff...deadbeef`), and the step sequence is `[approve(router,0)?, approve(router,maxUint256), deposit(...)]`. This is wired up for a `qrcodeActionType: "AAVE_SUPPLY"` checkout flow and uses the Relay cross-chain protocol (confirmed via a `RelaySDK` console warning on page load) — i.e. this looks like the agent/checkout-oriented supply path, not necessarily the human Dashboard modal's same-chain path.
3. **Live Pool proxy address confirmed via the MCP itself.** Calling `get_markets` for USDC on v3 returned `market: "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2"` for `AaveV3Ethereum` — the well-known canonical Aave V3 Ethereum Pool proxy — cross-verifying that the MCP's data and the on-chain Pool are the same deployment referenced by the frontend code.
4. **Aave MCP server card lists 53 tools** (not 40 as the marketing page states) at `https://mcp.aave.com/.well-known/mcp/server-card.json`, no API key required. Grouped into: market/reserve reads, position reads, action builders (`prepare_action`, `prepare_set_collateral`, `prepare_set_emode`, `prepare_liquidation`), swap/order lifecycle, rewards, Savings GHO, Safety Module/Vaults, DAO governance, and guidance tools.
5. **`prepare_action`'s response is a discriminated union** (`TransactionRequest` | `Erc20ApprovalRequired`/`ApprovalRequired` | `PreContractActionRequired` | `InsufficientBalanceError`) that mirrors exactly the multi-step approve→approve→deposit pattern found in the live bundle — strong evidence the MCP and the web app share the same underlying transaction-construction logic family.

## Files in this session

| # | File | Covers |
|---|------|--------|
| [`01-frontend-wallet-flow.md`](./01-frontend-wallet-flow.md) | app.aave.com reconnaissance: module map, wallet-connect flow, the decompiled Supply transaction builder, evidence trail |
| [`02-aave-mcp-agents.md`](./02-aave-mcp-agents.md) | aave.com/agents + aave.com/docs/mcp*: product positioning, MCP tool inventory, action lifecycle, live endpoint verification |

**Locked sentence:** Aave's agent and human surfaces both terminate in the same non-custodial guarantee — an unsigned transaction the user's wallet must approve — but the web app ships at least one distinct, Relay-routed "agent checkout" transaction-builder (`AAVE_SUPPLY` QR flow) that is separate from whatever code-split module renders the ordinary Dashboard Supply modal.
