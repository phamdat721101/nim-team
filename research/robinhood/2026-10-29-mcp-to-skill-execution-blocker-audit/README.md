# Robinhood: MCP-to-skill execution blocker audit

**Date:** 2026-10-29. **Scope:** read-only diagnosis and proposed remediation. No trade, deployment, risk-policy change, or runtime patch.

The intended workflow is MCP token/pool discovery followed by local flashloan skill analysis, simulation, and authorized execution. This audit traces the actual interfaces and contract restrictions rather than treating public MCP capability limits as limits on the local executor.

## Takeaways

1. Discovery works; the generic inventory adapter cannot ingest its opaque v4 pool references.
2. Native ETH support is absent in the local quote/preparation path and deployed executor. Snapshot capture alone is insufficient.
3. Historical artifacts match deployed contracts; current-build artifacts are the wrong provenance for deployment-status verification.
4. Acceptance/admission inputs are missing, and the existing acceptance runner does not implement the prompt's policy and split-routing semantics.
5. Thirty-six focused compiled-runtime tests passed; this does not establish a production route or profitable opportunity.

## Files

| File | Purpose |
|---|---|
| [00-tldr.md](00-tldr.md) | Immediate findings and corrections |
| [01-detailed-blocker-audit.md](01-detailed-blocker-audit.md) | Layer-by-layer causes, source evidence, and limits |
| [02-remediation-plan.md](02-remediation-plan.md) | Dependency-ordered proposed work and acceptance checks |
| [evidence/README.md](evidence/README.md) | Immutable source excerpts, prior live evidence, and audit verification |

## Cross-references

- [Robinhood topic](../README.md)
- [Execution prompt](../../../prompt/flashloan-prompt.md)
- [Earlier coverage-blocked inventory session](../2026-10-27-robinhood-round58-evidence-first-inventory/README.md)

**Locked sentence:** Discovery is functioning, but the discovered pool identities, native-currency semantics, execution admission, and runtime policy are not connected into an executable Robinhood workflow.
