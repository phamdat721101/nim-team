# 04 — Gap map + v4.0 architecture

## The 6 gaps, ranked by leverage

| # | Gap | Evidence | Severity |
|---|---|---|---|
| **G1** | Zero yield/lending **aggregation** — no tool answers "what's the best XRP yield right now" | This is aigent.run's own headline demo query; Soil/Flare/Doppler is a real, dated, 3-way comparable market (D'CENT, 2026-06-24) | **Critical** |
| **G2** | Zero SDK/toolkit **discovery** — a builder asking "how do I accept x402 on XRPL" gets nothing structured | xrpl-ai.org/resources has the complete canonical list; HyperMove's corpus doesn't surface any of it as queryable data | **Critical** |
| **G3** | XRPL corpus (18 entries) has zero XRPFi / hub-ecosystem entries | Confirmed via direct read of `xrpl-sources.ts` — 7-domain allowlist misses `xrpl-ai.org`, `flare.network/products/fassets`, `xrpfi.flare.network` | **High** |
| **G4** | Zero **trending-insight** beyond generic `newsInsight()` | xrpl-ai.org publishes a live 1M+/121-merchant/77%-concentration index; no HyperMove tool surfaces this | **High** |
| **G5** | XRPL v3 lending/vault reads use unverified raw `ledger_entry` RPC shapes | Confirmed via cross-check against XLS-65/66 spec — `vault_id`/`lending_pool` are not real rippled sub-field names | **Medium** |
| **G6** | No FXRP cross-chain **bridge-status** tool | aigent.run's own MCP taxonomy has a dedicated "Bridging" category; Flare provider's FAssets methods are honest `softEmpty` stubs with zero bridge-specific data | **Medium** |

## v4.0 architecture (built on the existing v3.0 seams — zero new gateway plumbing)

```
MCP client → mcp-handler → withMcpAuth → gateway.callTool
  ├─ Tier R reads (existing) → buildRouter().dispatch(...)
  │     └─ [N1] createXrpl() — corrected xrplVaultInfo/xrplLendingStatus RPC shapes
  │              + amendment-status pre-check before every lending/vault call
  ├─ [N2] xrpl.yield.compare        — NEW synthesis tool (Tier S), 3-way corpus-grounded comparison
  ├─ [N3] xrpl.toolkit.list         — NEW discovery tool (Tier R), structured toolkit-directory data
  ├─ [N4] xrpl.hub.trending         — NEW synthesis tool (Tier S), live hub-index insight
  ├─ [N5] flare.fassets.bridgeStatus — NEW method on existing FlareProvider (Tier R)
  └─ [N1] flip 4 v3.0 sub-flags to default-ON (byte-identical rollback preserved via explicit =false opt-out)
```

**Design principle carried over from both predecessors (v2.0 + v3.0): reuse, don't rebuild.** N2-N5 are new *tools* and one new *provider method*, not new gateway infrastructure. All four new tools reuse the existing `ToolDef` interface, the existing corpus pattern (`*-sources.ts` arrays), and — for the two synthesis tools (N2, N4) — the existing `briefs.ts` nim-skill harness pattern (schema-check enforcer, no fabrication).

## Why N1 (flag flip) comes first

Every other sub-PRD in this package assumes `FEATURE_MCP_XRPL_V3`, `FEATURE_MCP_FLARE_V1`, and `FEATURE_MCP_BUILDER_BRIEF` are live. Shipping N2-N5 behind still-dormant flags would repeat the exact problem this session identified in v3.0 — code that exists but nobody can reach. N1 is deliberately the smallest, lowest-risk sub-PRD (flip 4 booleans + fix 2 RPC field names) and is the unlock for everything downstream.

## Why the amendment-status pre-check (part of N1) matters more than the raw RPC fix

Even with `vault_id`/`lending_pool` corrected to their real rippled addressing, **the underlying XLS-65/66 amendments are still open for validator vote as of the last confirmed check (Jun 30 2026), short of the 80%-for-2-weeks activation threshold.** Any live call to a vault/lending ledger entry on mainnet today will legitimately return "entry not found" — not because the code is wrong, but because the feature doesn't exist on mainnet yet. A tool that just returns a raw RPC error here is *technically correct but practically useless* to a builder trying to decide whether to build against this API today.

**N1 therefore adds a cheap, cacheable amendment-status check** (`xrplAmendments`, already coded) as an automatic pre-flight for `xrplVaultInfo`/`xrplLendingStatus`, so the tool response becomes:

```json
{
  "ok": false,
  "reason": "amendment_not_active",
  "amendment": "Lending",
  "vote_status": "open_for_validator_vote_since_2026-01",
  "threshold": "80% trusted-validator support sustained 2 weeks",
  "hint": "XLS-65/66 not yet callable on mainnet. Build against Devnet, or call xrpl.hub.trending to check current vote %."
}
```

This is genuinely more valuable output than a bare RPC error, and it composes directly with N4's trending tool for the live vote percentage.

## Cross-references to the Jul 15 predecessor

- N1's amendment-gate design **directly implements** what M1 (Jul 15) already flagged as a design intent ("`xrplLendingStatus` → XLS-66 loan/broker state **+ amendment-vote status**") but the shipped code only did the raw `ledger_entry` call, not the combined check. N1 closes that loop.
- N2/N4 are the concrete fulfillment of what the Jul 15 session's `xrpl.builder.brief` example output *gestured at* ("XLS-65 vault / XLS-66 lending are NOT yet mainnet... build against testnet") but never turned into a structured, reusable tool. N4 makes that a first-class query; N2 goes further with the actual yield-comparison data the brief never had.
- N5 fills the one Flare-adapter gap the Jul 15 session's `flareFassetsFxrp` method left explicitly `softEmpty` ("not yet wired to a verified on-chain read... grounded in the flare-sources corpus via `*.builder.brief`; live read pending interface verification") — this session did the verification (via `flare.network/products/fassets` direct fetch) and can now write a corpus-grounded (not fabricated on-chain) bridge-status response.
