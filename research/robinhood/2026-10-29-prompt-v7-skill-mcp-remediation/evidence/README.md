# Package evidence

- prompt-v5-before.md: preserved source prompt before this upgrade.
- source-manifest.json: inspected repository HEADs and working-tree hashes.
- shared-contract.schema.json and shared-contract-hash.json: proposed canonical shared contract and exact file-byte SHA-256.
- contract-fixtures.json: schema-valid synthetic I/O, not market/execution evidence.
- shared-economic-vectors.json: reference arithmetic/authority tests, not implemented-runtime certification.
- dependency-verification.json: actual AST-verified source dependencies and compiled spec receipt.
- package-verification-*.json: strict nim-harness output for each package edge.
- delivery-verification.json: nim-deliver package result.
- export-manifest.json: requested destination paths, byte lengths and SHA-256 after export.

Runtime System Maps in the standalone specs remain Draft. No fixture signature, review score or package Done status admits a production executor.
