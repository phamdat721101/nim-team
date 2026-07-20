# 05 — Master PRD: Confidential MCP Tool Tier for HyperMove

**Status:** Ready to implement. **Gstack:** 43/45 (see `04-gstack-review.md`). **Master flag:** `FEATURE_MCP_CONFIDENTIAL_V1` (default ON per v3.0/v4.0 cascade convention, opt-out via `=false`).

## Problem

HyperMove's production MCP gateway (`src/lib/mcp/`) has no confidential-execution tool tier. The Notion "Flare MCP Proposal" hackathon PRD describes one, but scopes it as a standalone, Docker-simulated, unmonetized, Flare-EVM-only demo disconnected from the production gateway. Meanwhile, three real-world dependencies have matured to the point where a *production* version is buildable: Flare's FCC/PMW is in its final governance vote (XRPL-only PMW scope), XRPL x402/RLUSD settlement is live at ~1M-transaction scale via t54.ai, and "Confidential MCP" is now a formally-specified security pattern (arXiv 2605.24248) with a competing commercial implementation (OPAQUE 3.0) already announced.

## Goal

Ship an honest, flag-gated, XRPL-settled confidential tool tier inside the existing gateway — reusing the three patterns already proven in this codebase (flag cascade, honest-softEmpty-until-verified, `runHarnessed()` enforcement) rather than introducing new architecture.

## Non-goals

- Not building a new MCP server. Everything lands inside `src/lib/mcp/` alongside the existing 23+ tools.
- Not fabricating a live Flare-confidential-swap result before FCC is verifiably deployed on Songbird. Sub-PRD B's tools are honestly gated.
- Not adding XRPL settlement as *one option among several* for the confidential tier — per the design rationale in `03-architecture-and-design.md`, it's the exclusive rail for this tier specifically.
- Not attempting real SGX/TEE enclave deployment inside this PRD's scope. Sub-PRD A ships a real *attestation verification* tool (verifying a quote from an existing TEE provider like Phala) — it does not stand up new enclave infrastructure.

## Scope — three sub-PRDs

1. **[Sub-PRD A](./06-prd-sub-attestation.md)** — `confidential.attest` tool + `withAttestationGate()` helper. The trust primitive everything else depends on.
2. **[Sub-PRD B](./07-prd-sub-flare-confidential.md)** — `flare.confidential.swap` + `flare.confidential.status` tools, FCC/PMW-aware, honestly staged behind live-capability detection.
3. **[Sub-PRD C](./08-prd-sub-xrpl-settlement.md)** — new `confidential` price tier in `paywall.ts`, settled exclusively via `settleXrplRlusd()`.

Ship order: **A → C → B**. Rationale: A (attestation) is the trust primitive both B and C's gate depend on conceptually, but has zero external dependency and can ship immediately. C (XRPL settlement tier) also has zero external dependency (the rail already exists) and unlocks revenue-testing the moment it ships. B (Flare FCC tools) is the one piece gated on an external governance vote — shipping it last means A and C are already proven in production by the time FCC's real status is known.

## Feature flags (new)

Added to `platform-flag.ts`, following the exact `v3Flag()` cascade already in the file:

```ts
export function isMcpConfidentialEnabled(): boolean {
  return v3Flag('FEATURE_MCP_CONFIDENTIAL_V1');
}
export function isMcpAttestationEnabled(): boolean {
  return isMcpConfidentialEnabled() && process.env.FEATURE_MCP_ATTESTATION !== 'false';
}
export function isMcpFccEnabled(): boolean {
  return isMcpConfidentialEnabled() && process.env.FEATURE_MCP_FCC_V1 !== 'false';
}
export function isMcpConfidentialXrplSettlementEnabled(): boolean {
  return isMcpConfidentialEnabled() && process.env.FEATURE_MCP_CONFIDENTIAL_XRPL_SETTLEMENT !== 'false';
}
```

## Rollback contract

- `FEATURE_MCP_CONFIDENTIAL_V1=false` → zero new tools registered, zero new price tier, zero behavior change anywhere else. <30s flip.
- Sub-flags independently disable their slice. No sub-flag being off ever causes another sub-flag's tool to silently misbehave — each tool checks its own flag and returns a structured `feature_disabled` result (matching `briefs.ts`'s existing pattern) if off.
- No existing exported function's signature changes. All changes are additive: new functions in `platform-flag.ts`, new entries in `getTools()`'s conditional pushes, one new key in `TIER_PRICE_USD`, new standalone files for the attestation/FCC logic.

## Success criteria

1. `confidential.attest` returns a real, verifiable attestation quote (or an honest `not_configured` result if no attestation provider credential is set) — never a mocked/hardcoded quote.
2. `flare.confidential.swap` returns a structured `fcc_not_live` refusal with a hint, identical in shape to the existing `amendment_not_active` pattern, until FCC is confirmed live on Songbird.
3. A confidential-tier payment settles via `settleXrplRlusd()` end-to-end (same T54 facilitator path already used for the existing XRPL settlement), and the resulting session correctly gates access to `confidential.*` tools for its 100-query bundle.
4. Toggling `FEATURE_MCP_CONFIDENTIAL_V1=false` removes all three tools from `getTools()`'s output with no other observable change (verified by a smoke test diffing `getTools()` output with the flag on vs off).
5. No confidential tool call's plaintext arguments are persisted via the standard `recordCall()` ledger path (see Sub-PRD A for the specific carve-out).

## Cross-references

- Existing patterns reused: `withAmendmentGate()` (`tools.ts`), `CORPUS_ONLY` softEmpty set (`providers/flare.ts`), `runHarnessed()` (`briefs.ts`), `settleXrplRlusd()` (`npayment-rails.ts`), flag cascade (`platform-flag.ts`).
- Steering doc: `~/.kiro/steering/hypermove-mcp-xrpl.md` — this PRD follows its "extending the gateway" checklist (new tool → `ToolDef` in `tools.ts` + register in `getTools()`; new gated capability → reuse the amendment-gate shape; always test the gate/fallback path).
