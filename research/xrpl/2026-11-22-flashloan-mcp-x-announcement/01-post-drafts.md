# X announcement drafts for XRPL builders

Use post 1 as a standalone announcement, or use all three in order as a thread. Each block contains the exact copy. Account identity, format and publication remain subject to owner approval.

## Post 1

```text
XRPL builders can use Flashloan MCP to compare XRP/RLUSD exit estimates from the AMM and order book and verify a validated RLUSD Payment. The public tools are read-only.

Connect in Codex with
codex mcp add flashloan --url https://mcp.overguild.com

#XRPL
```

## Post 2

```text
In our Nov 21 XRPL Devnet replay, an unsigned LoanPay preview returned tesSUCCESS in late mode and tecEXPIRED in regular mode for the same loan. Both returned applied=false. These preview tools are in our local authenticated Finance MCP.
```

## Post 3

```text
PR #27 adds LoanManage default projection to the XRPL Lending Reference ingester. Maintainers, is replaying stored loan_managed events the preferred backfill path? https://github.com/XRPLF/XRPL-LendingReference/pull/27
```

## Source checks

- Post 1 uses live public tool discovery and a fresh verification of a historical issuer-qualified RLUSD Payment. The AMM and order-book wording refers to independent estimates. [Current capture](evidence/current-observations.json) · [Replay](../2026-11-22-lending-devtools-contribution/02-flashloan-mcp.md)
- Post 2 uses the dated Devnet replay. The local authenticated implementation has two feature-gated LoanPay tools. [Devnet capture](../2026-11-21-xrpl-lending-mcp/01-live-evidence.md) · [Local and hosted scope](../2026-11-21-xrpl-lending-mcp/04-hosted-agent-retest.md)
- Post 3 links the exact contribution and mirrors its review question. Its wording does not rely on the current review outcome. [Upstream PR](https://github.com/XRPLF/XRPL-LendingReference/pull/27)
