# Prompt v7: skill and MCP remediation package

**Date:** 2026-10-29. **Scope:** prompt upgrade and two implementation specifications, not runtime implementation.

## Takeaways

- MCP discovery and local execution remain separate surfaces with explicit contracts.
- Complete canonical v4 identity, native settlement, policy, artifacts, admission and receipts are specified; current limitations remain honestly classified.
- One strict shared schema is embedded identically in both standalone exports.
- Independent Gstack specialist findings were resolved; nim harness/delivery checks verify the package only.

## Files

| File | Purpose |
|---|---|
| [00-tldr.md](00-tldr.md) | Changed state and exact delivery boundary |
| [01-skill-implementation-spec.md](01-skill-implementation-spec.md) | Standalone skill/executor implementation contract, schemas, prompt and E2E |
| [02-mcp-implementation-spec.md](02-mcp-implementation-spec.md) | Standalone MCP implementation contract, schemas, prompt and E2E |
| [03-review-and-delivery.md](03-review-and-delivery.md) | Gstack findings/resolutions and executable package delivery map |
| [evidence/README.md](evidence/README.md) | Source hashes, fixtures and verification receipts |

## Cross-references

- [Blocker audit](../2026-10-29-mcp-to-skill-execution-blocker-audit/README.md)
- [Updated prompt](../../../prompt/flashloan-prompt.md)
- [Robinhood topic](../README.md)

**Locked sentence:** Prompt v7 removes false defaults and capability assumptions; the two reviewed implementation specs define the code and evidence required to make the intended flow real without manufacturing admission or profit.
