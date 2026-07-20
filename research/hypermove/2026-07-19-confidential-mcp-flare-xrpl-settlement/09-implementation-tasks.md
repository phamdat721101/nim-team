# 09 — Implementation Tasks

Ordered A → C → B per the master PRD's rationale. Each task references the exact file + the exact existing pattern it mirrors, so implementation doesn't require re-deriving the design.

## Sub-PRD A — Attestation (ship first)

- [ ] **T-A1** Add `isMcpConfidentialEnabled()`, `isMcpAttestationEnabled()`, `isMcpFccEnabled()`, `isMcpConfidentialXrplSettlementEnabled()` to `src/lib/platform-flag.ts`, in the "MCP v3.0" section, following the exact `v3Flag()` helper already defined there.
- [ ] **T-A2** Create `src/lib/mcp/confidential.ts` — `AttestationResult` interface, `verifyAttestation()`, `withAttestationGate()`, per `06-prd-sub-attestation.md`. Wrap `verifyAttestation()`'s core logic in `runHarnessed()` exactly as shown (schema strategy requiring `attested`/`provider`/`verifiedAt`, `maxHeals: 0`, `mode: 'strict'`).
- [ ] **T-A3** Add `confidentialAttestTool: ToolDef` to `src/lib/mcp/tools.ts`, register in `getTools()` behind `isMcpAttestationEnabled()`.
- [ ] **T-A4** Edit `src/lib/mcp/gateway.ts`'s `recordCall()` — add the `CONFIDENTIAL_TOOL_PREFIX` redaction branch before the existing `paramsHash` computation. No other line in `recordCall()` changes.
- [ ] **T-A5** Tests: `confidential.attest` with/without `TEE_ATTESTATION_PROVIDER_URL`; `withAttestationGate()` blocking `execute()` on invalid quote; `getTools()` flag-off diff; `recordCall()` redaction for confidential-prefixed tool names.
- [ ] **T-A6** Add one line to `.env.example` (or wherever the project documents env vars) for `TEE_ATTESTATION_PROVIDER_URL` — undocumented new env vars are a common source of "why doesn't this work" support burden.

## Sub-PRD C — XRPL settlement tier (ship second)

- [ ] **T-C1** Add `'confidential'` to the `PriceTier` union type wherever it's defined (likely `catalog.ts` — confirm exact location during implementation; the type is imported into `tools.ts`/`paywall.ts` per the existing code read).
- [ ] **T-C2** Add `confidential: '0.50'` to `TIER_PRICE_USD` in `paywall.ts`.
- [ ] **T-C3** Add `CONFIDENTIAL_TIER_CHAINS` set + `validateConfidentialSelection()` export to `payment-router.ts`, per `08-prd-sub-xrpl-settlement.md`.
- [ ] **T-C4** Edit `paywall.ts`'s `settleSelection()` — the one-line branch selecting `validateConfidentialSelection` vs `validateSelection` based on `tier === 'confidential'`. Every other line of the function is unchanged.
- [ ] **T-C5** Edit `paywall.ts`'s `buildChallenge()` — narrow `nets` to XRPL-only when `tier === 'confidential'`.
- [ ] **T-C6** Confirm (by reading, don't re-derive) that `selectRail()` + `createNPaymentRail()`'s existing `startsWith('xrpl')` branch in `npayment-rails.ts` requires zero changes for the confidential tier's settlement execution — this task is a verification step, not a code change, and should be checked off only after confirming no edit was needed.
- [ ] **T-C7** Tests: `settleSelection('confidential', {chain: 'base-mainnet'})` refusal; `settleSelection('confidential', {chain: 'xrpl-mainnet'}, validProof)` success via existing XRPL fixtures; `buildChallenge('confidential', 0)` chain-list assertion; `buildChallenge('t1_read', 0)` regression guard (unchanged full list).
- [ ] **T-C8** Exhaustive-switch compiler check — after adding `'confidential'` to the `PriceTier` union, run `tsc --noEmit` (or the project's equivalent type-check command) and fix every compiler error it surfaces. This is the intended mechanism (per T-C1's note) for finding every place that needs a new case — do not suppress these errors with a default/fallthrough case.

## Sub-PRD B — Flare FCC-aware tools (ship last, gated on external FCC deployment)

- [ ] **T-B1** Add `isFccLiveOnNetwork()` helper to `providers/flare.ts`, per `07-prd-sub-flare-confidential.md`. Fails closed (any error → not live).
- [ ] **T-B2** Add `FCC_METHODS` set to `providers/flare.ts`; extend `supports()`; extend `call()` with the FCC branch (softEmpty when not live, delegate to `executeFccConfidential()` stub when live — see T-B6 for why the stub stays a stub).
- [ ] **T-B3** Add `flareConfidentialSwapTool` + `flareConfidentialStatusTool` to `tools.ts`; register in `getTools()` behind `isMcpFccEnabled()`. `flareConfidentialSwapTool`'s handler imports and calls `withAttestationGate()` from `confidential.ts` (Sub-PRD A dependency — confirm A shipped first).
- [ ] **T-B4** Set `flareConfidentialSwapTool.tier = 'confidential'` (the new XRPL-only price tier from Sub-PRD C — confirm C shipped before this task, since the tier doesn't exist until then).
- [ ] **T-B5** Add the one new corpus entry to `flare-sources.ts`'s `FLARE_CORPUS` array (the FCC governance-vote entry from `07-prd-sub-flare-confidential.md`).
- [ ] **T-B6** Explicitly do NOT implement `executeFccConfidential()`'s real logic in this ship. Leave it as a function that, if ever reached (which it can't be until `isFccLiveOnNetwork()` returns true, which can't happen until Flare's registry actually has the contract deployed), returns a clear "not yet implemented — FCC interface not finalized" error rather than crashing or fabricating a result. This is the honest boundary named in Sub-PRD B — track the real implementation as a separate, future ticket once Flare publishes FCC's contract ABI.
- [ ] **T-B7** Tests: `flare.confidential.status` on songbird pre-FCC → softEmpty with hint; `flare.confidential.swap` with valid attestation but FCC not live → still refuses (both gates independently required); `isFccLiveOnNetwork()` on any non-songbird network → `false` without a network call.

## Cross-cutting

- [ ] **T-X1** Update this workspace's `research/hypermove/README.md` topic index with a new row for this session (see the workspace README pattern already used for every prior HyperMove session).
- [ ] **T-X2** Update the top-level `bd-team/README.md` "Recent sessions" table with a summary row for this session, matching the existing format/tone of prior entries (locked sentence + key facts).
- [ ] **T-X3** After A + C + B all ship, run a final `getTools()` snapshot with `FEATURE_MCP_CONFIDENTIAL_V1=true` (default) vs `=false` and diff — confirm exactly 3 tools appear/disappear (`confidential.attest`, `flare.confidential.swap`, `flare.confidential.status`) and nothing else in the 23+-tool array changes.
