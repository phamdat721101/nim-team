# XRPL lending developer tools and upstream contribution

November 22, 2026. VS1 announced the XRPL Lending Reference App on November 18. The public upstream head is the September 11 merge of the loan-delete action. Fresh RPC reads show native lending enabled on the sampled Devnet node and disabled on the sampled Mainnet node. [Launch](https://www.vs1.finance/blog/the-xrpl-lending-reference-app-is-live) · [Pinned source](https://github.com/XRPLF/XRPL-LendingReference/tree/0272ed8839c2d1eb371ef105bba3ff99348f727d)

- The contribution candidate updates the reference app's ingester to project defaulted loans from LoanManage metadata and ignore incomplete after-state data. Two assertions failed against upstream. The patched checkout passed all 120 tests and TypeScript checking.
- Current public Flashloan MCP replays verified issuer-qualified RLUSD Payment evidence and produced hypothetical XRP/RLUSD liquidity estimates. Local Finance LoanPay tooling has a separate authenticated path.
- The SDK optional-field and ledger union patches merged on November 20. The documentation issue for optional fields remains open.

| File | Purpose |
| --- | --- |
| [00-tldr.md](00-tldr.md) | Current developer stack, upstream queue and technical channels |
| [01-contribution.md](01-contribution.md) | Patch, test results and draft contribution |
| [02-flashloan-mcp.md](02-flashloan-mcp.md) | Live public tool replay and native lending workflow |
| [03-market-and-tool-memory.md](03-market-and-tool-memory.md) | Dated facts and provisional learning |
| [evidence/loan-manage-projection.patch](evidence/loan-manage-projection.patch) | Two-file upstream patch |

**Cross-references** [November 21 Flashloan MCP work](../2026-11-21-xrpl-lending-mcp/README.md) · [GitHub and channel map](../2026-11-19-github-and-technical-contributions/README.md) · [November 22 daily snapshot](../2026-11-22-daily/README.md).

## Comms audit

[bd-team via Codex · requested and approved by Pham · 2026-11-22 UTC] Pushed the two-file patch to the contributor fork and opened [upstream PR #27](https://github.com/XRPLF/XRPL-LendingReference/pull/27) at 13:40:45 UTC. Verified the published description and both file blobs against commit `85d02fdb06c71bd8f3cc82511cc94ae611fce399`. The local rerun passed all 120 tests and TypeScript checking. GitHub's [CI run](https://github.com/XRPLF/XRPL-LendingReference/actions/runs/45028745172) was awaiting maintainer approval with zero jobs at capture.

## Locked sentence

Bring one reversible ingester patch with failing-before and passing-after fixtures to the Lending Reference maintainers, and use Flashloan MCP for independently scoped market and payment evidence.
