# 06 — Implementation tasks (bite-sized, ordered)

Format matches the Jul 15 predecessor's task list. File paths are relative to `/Users/phamdat/hypermove/hypermove-app/src/lib/mcp/` unless noted.

## N1 — Flip flags + fix RPC shapes (~8h)

- **T-001** Edit `platform-flag.ts`: change `v3Flag()` body from `process.env[name] === 'true'` to `process.env[name] !== 'false'`. Update the doc comment above it to describe the new opt-out semantics (mirror the `isMcpGatewayEnabled` comment style). **Also update `tests/mcp-briefs.test.ts`'s "are NOT registered when FEATURE_MCP_BUILDER_BRIEF is off" test** — change `delete process.env.FEATURE_MCP_BUILDER_BRIEF` to `process.env.FEATURE_MCP_BUILDER_BRIEF = 'false'` (verified this session: the delete-based test breaks under the new opt-out semantics; see file 05 for the exact before/after).
- **T-002** Grepped this session (`delete process.env.FEATURE_MCP` across `tests/*.test.ts`): only 3 occurrences exist, 2 in `mcp-briefs.test.ts` (both `v3Flag`-gated, both need the T-001 fix) and 1 in `mcp-route.test.ts` on `FEATURE_MCP_AUTH_WORKOS` — **that one is a v2.0 `subFlag()`-gated flag, already opt-out by design (unaffected by N1, out of scope, left as-is)**. No other `v3Flag`-gated test uses the `delete`-to-disable pattern as of this session's grep — re-run this grep after T-001 lands to confirm no regressions were missed.
- **T-003** In `providers/real.ts`, replace the `xrplVaultInfo` case body with the corrected `index`-based addressing (accept `p.vaultIndex ?? p.index`; return `null` if absent so the router falls through to mock).
- **T-004** In `providers/real.ts`, replace the `xrplLendingStatus` case body with the corrected `loanIndex`/`loanBrokerIndex`-based addressing (same fallback pattern).
- **T-005** Add `withAmendmentGate()` helper function to `tools.ts` (or a new small `xrpl-amendment-gate.ts` if `tools.ts` is getting long) implementing the pre-check shown in file 05.
- **T-006** Wire `withAmendmentGate(['SingleAssetVault'], ...)` into whatever tool currently calls `xrplVaultInfo`, and `withAmendmentGate(['Lending'], ...)` into whatever calls `xrplLendingStatus`. (If these aren't yet exposed as standalone tools beyond the raw `data.call` path, add two thin `ToolDef`s: `xrpl.vault.info` and `xrpl.lending.status`.)
- **T-007** Unit test: mock `xrplAmendments` to return `enabled: []`, call `xrpl.vault.info`, assert response shape matches `{ok: false, reason: 'amendment_not_active', ...}`.
- **T-008** Unit test: mock `xrplAmendments` to return `enabled: ['SingleAssetVault']`, call `xrpl.vault.info` with a valid `vaultIndex`, assert it passes through to the real `ledger_entry` call (mocked upstream response fine).
- **T-009** Manual smoke: with no env vars beyond gateway master, call `data.call {chain:"flare-mainnet", method:"getGasPrice"}` — confirm it's now live (was previously returning `feature_disabled` before this session's flag flip).

## N2 — XRPFi Yield Aggregator (~14h)

- **T-010** Create `xrpfi-sources.ts` with the `XrpfiVenue` interface + `XRPFI_VENUES` array (3 entries, exact data from file 05) + `compareYield()` function.
- **T-011** Add `xrplYieldCompareTool: ToolDef` to `tools.ts` per the spec in file 05.
- **T-012** Add `FEATURE_MCP_XRPFI_YIELD` flag function to `platform-flag.ts` (pattern: `v3Flag('FEATURE_MCP_XRPFI_YIELD')`, default ON per N1's new semantics).
- **T-013** Gate the tool's registration in `getTools()` behind the new flag.
- **T-014** Unit test: `compareYield()` with no args returns all 3 venues in the array's declared order.
- **T-015** Unit test: `compareYield({requireNoBridge: true})` returns exactly Soil + Doppler (2 venues), excludes Flare-Monarq.
- **T-016** Unit test: assert `disclaimer` field is non-empty and contains "not investment advice" (or equivalent) in every response shape, regardless of args — this is the anti-fabrication guard test.
- **T-017** Manual smoke: call `xrpl.yield.compare` via MCP Inspector, visually confirm the 3-venue table + recommendation string reads sensibly.

## N3 — XRPL Toolkit Directory (~10h)

- **T-018** Create `xrpl-toolkit.ts` with the `ToolkitEntry` interface + `XRPL_TOOLKIT` array (12 entries, exact data from file 05) + `listToolkit()` function.
- **T-019** Add `xrplToolkitListTool: ToolDef` to `tools.ts`.
- **T-020** Add `FEATURE_MCP_TOOLKIT_DIRECTORY` flag function to `platform-flag.ts`.
- **T-021** Gate registration in `getTools()`.
- **T-022** Unit test: `listToolkit()` with no filter returns 12 entries.
- **T-023** Unit test: `listToolkit({category: 'sdk'})` returns exactly 2 entries (TS + Python x402-xrpl SDKs).
- **T-024** Unit test: `listToolkit({installableOnly: true})` returns exactly 4 entries (both SDKs + RLUSD CLI + xrpl-up — the only ones with a non-null `install` field).
- **T-025** Spot-check (manual, non-automated): open each of the 12 `url` values in a browser, confirm none 404. Flag any dead links found for a follow-up correction (do not block ship on this — corpus entries are dated/source-labeled, staleness is expected and disclosed by design).

## N4 — XRPL AI Hub Trending Insight (~12h)

- **T-026** Create `xrpl-hub-index.ts` with the `HubIndexSnapshot` interface + `HUB_INDEX_SNAPSHOT` constant + `trendingSummary()` function.
- **T-027** Add `xrplHubTrendingTool: ToolDef` to `tools.ts`, composing `trendingSummary()` with a live `buildRouter().dispatch({chain: 'xrpl-mainnet', method: 'xrplAmendments'})` call.
- **T-028** Add `FEATURE_MCP_HUB_TRENDING` flag function to `platform-flag.ts`.
- **T-029** Gate registration in `getTools()`.
- **T-030** Unit test: `trendingSummary()` returns a `narrative` string that includes the merchant count (121) and provider names (Heurist Mesh, LucyOS, AskSurf) verbatim.
- **T-031** Unit test (integration-style, mocked router): `xrplHubTrendingTool.handler()` returns both the `snapshot` object and a `lendingAmendmentStatus` field populated from the mocked amendment read.
- **T-032** Manual smoke: call `xrpl.hub.trending` via MCP Inspector, confirm the narrative reads naturally and the amendment status is genuinely live (not stale/mocked) when run against the real XRPL public RPC.

## N5 — FXRP Bridge Status (~8h)

- **T-033** In `providers/flare.ts`, add `flareFassetsBridgeStatus` to a new `BRIDGE_STATUS_METHODS` set; add the corresponding branch in `call()` per the spec in file 05 (grounded response, not a live contract read — matches the honest-`softEmpty`-vs-corpus-grounded distinction already used for `CORPUS_ONLY` methods).
- **T-034** Update `supports()` in `FlareProvider` to recognize `flareFassetsBridgeStatus` alongside the existing `FTSO_METHODS`/`CORPUS_ONLY`/`GENERIC` sets.
- **T-035** Add `flareBridgeStatusTool: ToolDef` to `tools.ts` (no new flag needed — gated by the existing, now-default-ON `FEATURE_MCP_FLARE_V1` from N1).
- **T-036** Unit test: `FlareProvider.call({method: 'flareFassetsBridgeStatus', chain: 'flare-mainnet', params: {}})` returns `ok()` with the lifecycle array (5 steps) and the `155M+` adoption stat string present.
- **T-037** Unit test: response explicitly distinguishes itself from `flareFassetsFxrp` (the still-`softEmpty` live-mint-capacity stub) via the `note` field — assert the note text is present and non-empty.
- **T-038** Manual smoke: call `flare.fassets.bridgeStatus` via MCP Inspector, confirm output reads as a genuinely useful "how does XRP→FXRP work + how big is it" explainer, not a raw contract dump.

## Cross-cutting

- **T-039** Update `README.md` at the repo root (or the MCP-specific docs page, if one exists) listing the 4 new tools + the N1 flag-default change, so external integrators know what's newly available.
- **T-040** Update `.well-known/webmcp.json` (if it enumerates tool names statically anywhere) to include `xrpl.yield.compare`, `xrpl.toolkit.list`, `xrpl.hub.trending`, `flare.fassets.bridgeStatus`.
- **T-041** Update `xrpl-sources.ts`'s `XRPL_ALLOWLIST` to add `xrpl-ai.org` and `t54.ai` (distinct from the already-present `docs.t54.ai`) — closes gap G3's allowlist half (the corpus-content half is closed by N2/N3/N4's new dedicated files rather than cramming into `XRPL_CORPUS`, per Single Responsibility — each ecosystem-data type gets its own source file).
- **T-042** Full regression: run the existing MCP test suite (if one exists at `src/lib/mcp/__tests__/` or similar) to confirm N1's flag-semantics change and RPC-shape fixes don't break any v2.0/v3.0 test that assumed the old defaults. **This is the single highest-priority verification step** — flipping 7 flags from OFF to ON is the one change in this package with real blast-radius if any downstream code path assumed `isMcpFlareEnabled() === false` as a safe default somewhere.
