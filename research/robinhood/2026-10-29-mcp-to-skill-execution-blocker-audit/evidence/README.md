# Evidence index

| File | Meaning |
|---|---|
| [source-excerpts.json](source-excerpts.json) | E01–E17 exact local source excerpts with source/excerpt hashes and line ranges |
| [mcp-discovery.json](mcp-discovery.json) | Prior 07:36 UTC capabilities, movers, and 23-pool inventory; no fresh-price claim |
| [installed-skill-analysis.json](installed-skill-analysis.json) | Prior block 100736122 analysis: historical artifacts pass, generic inventory bridge rejects 23 IDs |
| [historical-signer-and-code-readback.json](historical-signer-and-code-readback.json) | Prior signer/owner/gas/code readback; not current budget or admission |
| [audit-verification.json](audit-verification.json) | Strict harness, offline behavior probes, source integrity, dependency verification |
| [remediation-spec.json](remediation-spec.json) | Proposed engineering envelope with AST-verified existing dependencies; not approved procedure |

Local source locations are captured for provenance; the JSON excerpts make the audit readable even when the installed runtime path is unavailable. Verification receipts from earlier live checks remain historical evidence. No new RPC trade attempt was made for this audit.
