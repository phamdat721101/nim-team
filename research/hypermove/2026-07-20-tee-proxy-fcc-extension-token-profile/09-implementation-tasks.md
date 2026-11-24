# 09 — Implementation Tasks

Ordered A → B → C. Each task names the exact file + the exact pattern it mirrors.

## Sub-PRD A — TEE-Extension Service (ship first)

- [ ] **T-A1** Clone `github.com/flare-foundation/fce-extension-scaffold` (+ sibling
  `tee-node`, `tee-proxy` per the documented layout) into `services/tee-extension/` as the
  starting point — do not hand-write the Docker/scaffold plumbing from scratch.
- [ ] **T-A2** Rename `HelloWorldInstructionSender` → `InstructionSender`; replace `GREETING`/
  `SAY_HELLO`/`SAY_GOODBYE` with `FINANCIAL_ACTION`(`SWAP`,`SETTLE`)/`GENERIC_AGENT_TASK`
  (`COMPUTE`) per `06-prd-sub-tee-extension-service.md`'s exact Solidity.
- [ ] **T-A3** Update `internal/config/config.go` with the new OPType/OPCommand constants
  (byte-for-byte matching T-A2's Solidity strings — this is the #1 documented failure mode).
- [ ] **T-A4** Implement `processFinancialAction`/`processGenericAgentTask` in
  `internal/extension/extension.go` as honest stubs (per Sub-PRD A's exact code) — request/
  response types in `pkg/types/types.go`, decoders registered in `pkg/types/register.go`.
- [ ] **T-A5** Configure `.env` (`DEPLOYMENT_PRIVATE_KEY`, `INITIAL_OWNER`,
  `PROXY_PRIVATE_KEY`, `CHAIN_URL=https://coston2-api.flare.network/ext/C/rpc`,
  `LOCAL_MODE=false`, `SIMULATED_TEE=true`, `NORMAL_PROXY_URL=https://tee-proxy-coston2-1.flare.rocks`,
  `EXT_PROXY_URL=<tunnel URL>`).
- [ ] **T-A6** **Blocker, human-required:** obtain Flare indexer-DB credentials (contact Flare
  support / `@FlareDevs`, per the getting-started guide) — `ext-proxy` cannot start without
  them. Document this as a hard external dependency in the task list, not a code TODO.
- [ ] **T-A7** Reserve a public tunnel (`ngrok http 6674` or `cloudflared tunnel --url
  http://localhost:6674`) for `ext-proxy`; set `EXT_PROXY_URL` accordingly. Re-set on every
  `cloudflared` restart (new URL each run, per the docs' own warning).
- [ ] **T-A8** Run `./scripts/pre-build.sh` — deploys `InstructionSender.sol`, registers the
  extension, writes `config/extension.env`.
- [ ] **T-A9** Run `./scripts/start-services.sh --chain coston2`; wait for
  `http://localhost:6674/info` to respond; confirm the public tunnel mirrors it.
- [ ] **T-A10** Run `./scripts/post-build.sh` — registers the (simulated) TEE machine on-chain.
- [ ] **T-A11** Extend `tools/cmd/run-test/main.go` + run `./scripts/test.sh` — send one
  `FINANCIAL_ACTION`/`SWAP` and one `GENERIC_AGENT_TASK`/`COMPUTE` instruction, poll for
  results, assert the honest `not_yet_implemented` responses (per Sub-PRD A's test spec).
- [ ] **T-A12** Go unit tests for the handler decode/stub logic in isolation (no live chain
  needed) — malformed payload → decode error path; well-formed → stub response path.
- [ ] **T-A13** Write `services/tee-extension/README.md` documenting the deploy steps above,
  the credential/tunnel blockers, and the explicit PMW/generic-compute deferred-logic boundary
  — mirroring `docker/dstack-sim/docker-compose.yml`'s "document the real path honestly, don't
  fabricate a working shortcut" convention.

## Sub-PRD B — MCP Bridge Tool (ship second, needs A's `EXTENSION_ID`/proxy URL to test against)

- [ ] **T-B1** Add `isMcpInstructEnabled()` to `src/lib/platform-flag.ts`, in the "MCP v3.0"
  section, following the exact `v3Flag()` helper.
- [ ] **T-B2** Create `src/lib/mcp/flare-instruct.ts` — `InstructDispatchInput`/
  `InstructDispatchResult` types, `dispatchInstruction()`, per `07-prd-sub-mcp-instruct-bridge.md`.
  Implement `submitAndPoll()`: a `viem` wallet-client call to `InstructionSender`'s
  `sendFinancialAction`/`sendGenericAgentTask`, then HTTP polling against
  `TEE_EXTENSION_PROXY_URL`'s result endpoint until non-pending or timeout.
- [ ] **T-B3** Add `flareInstructDispatchTool: ToolDef` to `src/lib/mcp/tools.ts`; register in
  `getTools()` behind `isMcpInstructEnabled()`.
- [ ] **T-B4** Add `TEE_EXTENSION_PROXY_URL` and `FLARE_INSTRUCTION_SENDER_ADDRESS` to
  `.env.example`, following the existing `TEE_ATTESTATION_PROVIDER_URL` documentation pattern.
- [ ] **T-B5** Tests: flag-off `feature_disabled`; unconfigured `not_configured`; mocked
  `ext-proxy` response → stub-result passthrough (not swallowed/genericized); `getTools()`
  flag-off diff. Live-Coston2 integration test gated on `TEE_EXTENSION_PROXY_URL` being set
  (skipped otherwise, matching existing live-network test conventions).

## Sub-PRD C — Token Profile Tool (ship third, or in parallel — zero dependency on A/B)

- [ ] **T-C1** Add `isMcpTokenProfileEnabled()` to `src/lib/platform-flag.ts`.
- [ ] **T-C2** Create `src/lib/mcp/flare-token-profile.ts` — `TokenProfile` interface,
  `saveTokenProfile()`, `getTokenProfile()`, per `08-prd-sub-token-profile.md`. Reuse
  `providers/flare.ts`'s registry-resolution pattern for `assetManagerAddress`; reuse
  `chain-constants.ts`'s `deriveFeedId()` for `ftsoFeedId`; extend `flare-sources.ts`'s corpus
  with FAsset operational parameters (lot size, minting cap, fees) sourced live from
  `dev.flare.network/fassets/operational-parameters` at implementation time — cite the fetch
  date, do not carry forward unverified numbers from this PRD's drafting session.
- [ ] **T-C3** Add `hypermove_token_profiles` table via `CREATE TABLE IF NOT EXISTS` in
  `src/lib/db.ts` (or wherever `services/llm/server.ts`'s `ensureQuotaTable()`-equivalent lives
  for the main app — confirm exact location during implementation, don't guess).
- [ ] **T-C4** Add `flareTokenSaveTool`/`flareTokenProfileTool: ToolDef` to `tools.ts`; register
  in `getTools()` behind `isMcpTokenProfileEnabled()`.
- [ ] **T-C5** Tests: FLR/WFLR/FXRP profile population (per Sub-PRD C's exact test list);
  save-then-retrieve persistence round trip; `getTools()` flag-off diff.

## Cross-cutting

- [ ] **T-X1** Update `research/hypermove/README.md`'s topic index with a row for this
  session, matching the existing format.
- [ ] **T-X2** Update `bd-team/README.md`'s "Recent sessions" table.
- [ ] **T-X3** After A + B + C ship, run a `getTools()` snapshot with both new flags at their
  default (ON) vs. both `=false` and diff — confirm exactly 3 tools appear/disappear
  (`flare.instruct.dispatch`, `flare.token.save`, `flare.token.profile`) and nothing else in
  the full tool array changes.
- [ ] **T-X4** Add `~/.kiro/steering/hypermove-mcp-xrpl.md` a short addendum noting that
  `services/tee-extension/` is the first non-TypeScript service in this codebase, and where to
  look (`services/*`) before assuming a new capability belongs inside `src/lib/mcp/`.
