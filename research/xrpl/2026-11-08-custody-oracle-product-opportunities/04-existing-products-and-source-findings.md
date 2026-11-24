# Existing products: reusable components and observed gaps

## Snapshot scope

`scripts/product-status.sh` refreshed the generated workspace snapshot on 8 November 2026: **8 repositories available, 5 missing**. AGENTS.md contained no product-status table to patch. Product heads are metadata; n-payment, HyperMove and openx-rollover have tracked working-tree changes, so captured file hashes identify the source actually inspected. No product repository was modified.

## Reproduced oracle-wrapper behavior

`n-payment/src/xrpl/oracle.ts` already defines `DiaOracleClient`. Its configured mainnet object was read from a validated ledger at index **108196481**. The object exists and labels its provider `diadata`; this session did not independently authenticate the provider brand.

The publisher timestamp was **2026-11-08T11:10:15Z**. The actual local class was imported with Node's TypeScript stripping and given the captured RPC response through a controlled stub. No wallet, signer or network write was involved.

| Observation | Reproduced behavior | Scope |
|---|---|---|
| Publication time | getPrice returned Date.now rather than node.LastUpdateTime | At the test, the publisher time was 5897 seconds earlier; this is not an asserted SLA breach |
| Missing RLUSD pair | getPrice returned zero; getRLUSDPrice returned 1 | Controlled missing-pair fixture, not an observed depeg |
| Existing module | XrplClient constructs and exports the oracle client | Confirms an API surface, not use in every production payment |

[Reproduction record](../../../_ingest/xrpl/2026-11-08-custody-oracle-products/existing-adapter-reproduction.json).

Static inspection also found BaseAsset-only matching without a quote-asset check, Scale fallback 8 where the OracleSet default is 0, and number-based arithmetic that would need review for the general UInt64 range. The captured valid observations used explicit Scale8, so this is not a claim that the sample's decoded prices were incorrect.

The same timestamp pattern was searched in related modules. Date.now is normal for receipts and audit logs; those occurrences were not treated as equivalent bugs. No blanket repository changes were made.

## Policy and treasury constraints

`PolicyEngine` supports spending/rate/address and other rules over its current request shape. The inspected request contains a raw bigint amount and chain, but no first-class exact asset/quote observation contract. It is not already a verified dollar-valuation policy engine.

`XrplTreasuryManager` and `XrplVaultClient` exist, but source existence does not establish available mainnet vault execution. The latest feature capture still shows native vault/lending disabled. A source method that attempts VaultCreate is not evidence of successful deployment.

## Product-family mapping

| Existing product | Verified basis | Proposed reuse | Limit |
|---|---|---|---|
| n-payment | Oracle, policy, XRPL client and treasury source inspected | Home for reviewed observation/asset interfaces and later policy integration | Oracle behavior must be corrected before trusting it for priced approvals; no fix implemented |
| HyperMove | MCP source catalog and tool definitions inspected | Read-only evidence tools and distribution | Curated search snippets are not live price verification; prospective tools are not shipped |
| openx-rollover | MCP report ingestion source inspected | Evidence dashboard/report review | Ingested public reports are labeled unverified; no native XRPL custody integration demonstrated |
| OpenX | Repository/head available; existing marketplace orientation | Possible later distribution | No native XRPL custody adapter verified |
| payment-skill | Repository/head in fresh snapshot | Potential client packaging | No custody-specific implementation inspected |
| agent-payment | Repository/head in fresh snapshot | Potential agent access | No custody-specific implementation inspected |
| test-payment | Repository/head in fresh snapshot | Potential demonstration surface | Existing presence is not an XRPL custody demo |
| OverGuild Page | Repository/head in fresh snapshot | Potential builder-feedback channel | No customer adoption inferred |
| OpenX-S | Missing at expected path | None assumed | Restore source before reuse claims |
| Kinetic/signal | Missing at expected path | None assumed | Restore source before reuse claims |
| brain-skill | Missing at expected path | None assumed | Restore source before reuse claims |
| openx-builder-skill | Missing at expected path | None assumed | Restore source before reuse claims |
| openx-deep-research-analyst | Missing at expected path | None assumed | Restore source before reuse claims |

Missing paths are informational. The setup script's documented command `bash scripts/clone-products.sh` prints the map/help; it was not used to fetch or create repositories. No status/rule patch was proposed for AGENTS.md because the relevant claims were absent.

## Concrete next code area, if later authorized

Start by reviewing the existing oracle module's timestamp, missing-data and asset/quote semantics, then define a shared evidence output. Add consumers through existing products. This is a recommendation supported by inspected source, not an implemented patch, audited adapter or approved coding task.
