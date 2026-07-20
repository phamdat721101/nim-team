# 01 — Source-code audit: what v3.0 shipped vs. what's actually on

**Read directly this session:** `src/lib/mcp/providers/{real,flare,goat,router}.ts`, `src/lib/mcp/{tools,briefs,catalog,resources,prompts,xrpl-sources,flare-sources,goat-sources}.ts`, `src/lib/platform-flag.ts`, `src/lib/mcp/providers/chain-constants.ts`.

## v3.0 is fully coded (confirms the Jul 15 predecessor's claims)

| Sub-PRD | File(s) | Status |
|---|---|---|
| **M1** XRPL deepening | `providers/real.ts` — `xrplMptIssuance`, `xrplVaultInfo`, `xrplLendingStatus`, `xrplAmendments` cases in `createXrpl()`; `tools.ts` — `xrpl.settlement.quote`, `xrpl.x402.status` | ✅ Coded. ⚠️ RPC shapes unverified (see G5 below) |
| **M2** Flare adapter | `providers/flare.ts` — `FlareProvider` class, keyless viem client, `FtsoV2.getFeedById` live read via drift-proof `FlareContractRegistry` lookup; FAssets/FDC/FCC honestly `softEmpty` | ✅ Coded, FTSO genuinely live. FAssets/FDC/FCC honestly stubbed |
| **M3** GOAT adapter | `providers/goat.ts` — `GoatProvider` class, `goat.ethCall` generic read live; yield/settlement/identity/lending all `ok()` with `rate: null` + hint | ✅ Coded, generic reads live. GOAT-native reads all honest stubs |
| **M4** builder.brief | `briefs.ts` — `composeBrief()` deterministic + `buildBrief()` wrapped in `nim-skill`'s `runHarnessed()` with schema-check enforcer | ✅ Coded and genuinely enforcer-gated |
| **M5** GOAT rail + asset choice | Referenced in `platform-flag.ts` (`isMcpGoatRailEnabled`, `isMcpAssetChoiceEnabled`) but not traced further this session — out of scope for v4.0 | Coded per predecessor's claim, not re-verified |
| **M6** resources + prompts | `resources.ts`, `prompts.ts` both exist (grep-confirmed) | ✅ Coded, not deep-read this session |

## The critical finding: every v3.0 flag defaults OFF

```ts
// platform-flag.ts
function v3Flag(name: string): boolean {
  return isMcpGatewayEnabled() && process.env[name] === 'true';  // ← explicit true required
}
export function isMcpFlareEnabled(): boolean { return v3Flag('FEATURE_MCP_FLARE_V1'); }
export function isMcpGoatEnabled(): boolean { return v3Flag('FEATURE_MCP_GOAT_V1'); }
export function isMcpBuilderBriefEnabled(): boolean { return v3Flag('FEATURE_MCP_BUILDER_BRIEF'); }
export function isMcpXrplV3Enabled(): boolean { return v3Flag('FEATURE_MCP_XRPL_V3'); }
export function isMcpResourcesEnabled(): boolean { return v3Flag('FEATURE_MCP_RESOURCES'); }
```

Compare to the v2.0 pattern in the same file:

```ts
export function isMcpGatewayEnabled(): boolean {
  return process.env.FEATURE_HYPERMOVE_MCP_GATEWAY_V1 !== 'false';  // ← default ON, opt-OUT
}
```

**This is a deliberate, documented design choice** ("v3.0 semantics differ from v2.0: every v3.0 sub-flag is OPT-IN") made for a genuinely correct reason — byte-identical rollback safety during a fast-moving build. But six weeks later, in production terms, **none of the XRPL-deepening / Flare / GOAT / builder-brief work is live for any real user** unless someone has manually set 4-5 env vars. This is a live-ops gap, not a code gap, and it's the first thing v4.0 fixes (N1).

## G5 in detail — the unverified RPC shapes

```ts
// providers/real.ts, createXrpl()
case 'xrplMptIssuance': return rpc('ledger_entry', { mpt_issuance: String(p.mptIssuanceID ?? p.issuanceID ?? '') });
case 'xrplVaultInfo': return rpc('ledger_entry', { vault_id: String(p.vaultID ?? '') });
case 'xrplLendingStatus': return rpc('ledger_entry', { lending_pool: String(p.lendingPoolID ?? p.poolID ?? '') });
```

Cross-checking against the **actual rippled `ledger_entry` API** (verified via `xls.xrpl.org/xls/XLS-0066-lending-protocol.html` and rippled source conventions this session):

- The real `ledger_entry` sub-field for MPT issuance objects is **`mpt_issuance`** taking the **MPTIssuanceID** — the field name is correct, but the *shape* rippled expects nests differently in some client libraries (`{ mpt_issuance: <hex> }` vs `{ mptoken: { mpt_issuance_id: <hex>, account: <r-address> } }` depending on whether the query is for the issuance object itself or a holder's MPToken object — HyperMove's read only covers the issuance case, not the holder-balance case).
- `vault_id` and `lending_pool` are **not the documented rippled `ledger_entry` sub-field names.** The XLS-65 vault ledger object type is `Vault`, addressed via its own object ID (a hash), not a bare `vault_id` sub-field in `ledger_entry`. Same issue for the lending protocol's `LoanBroker`/`Loan` objects (XLS-66) — there is no single `lending_pool` sub-field; the real objects are `LoanBroker` and `Loan`, each with their own ledger-entry addressing scheme.
- **None of this was tested against a live rippled node this session** (the amendments aren't even active on mainnet yet per the confirmed Jun 30 2026 vote status — see file 04), so these calls would return an RPC error today regardless. This is exactly why `providers/real.ts`'s honest design (return the raw upstream error via `fail()`, never fabricate) matters — the calls fail *safely*, they just don't return anything useful yet.

**v4.0's fix (N1):** correct `xrplVaultInfo` and `xrplLendingStatus` to use the right `ledger_entry` addressing (documented in file 05, sub-PRD N1) — but more importantly, **gate all three calls behind an amendment-status pre-check** so a builder gets a clear "XLS-65/66 not yet live on mainnet, here's the vote status" instead of a raw RPC error. This is more valuable than the raw read itself, because the raw read will be an error for as long as the amendment isn't activated.

## The corpus gap (G3) — line-by-line

`xrpl-sources.ts` — the 18-entry `XRPL_CORPUS` array — has these `source_type` buckets: `docs` (6), `xls` (7), `github` (3), `blog` (1), `insights` (1). **Zero entries reference:**
- xrpl-ai.org or the "XRPL AI Hub" concept at all
- Any yield/lending venue name (Soil, Doppler, Firelight, Monarq)
- The `x402-xrpl` npm/pip SDK package (only the *protocol docs* are listed, not the SDK)
- `xrpl-up` (Ripple's own CLI)
- RLUSD CLI or RLUSD Skills
- Mastercard's Agent Pay for Machines / Verifiable Intent integration

The `XRPL_ALLOWLIST` (7 domains) is similarly narrow: `xrpl.org/docs`, `xls.xrpl.org`, `github.com/XRPLF`, `xrpl.org/blog`, `ripple.com/insights`, `dev.flare.network/fxrp`, `docs.t54.ai`. It's missing `xrpl-ai.org`, `t54.ai` (the corp site, distinct from `docs.t54.ai`), `flare.network/products/fassets`, and `xrpfi.flare.network`.
