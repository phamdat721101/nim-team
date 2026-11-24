# 05 — Implementation Tasks

Ordered 1 → 7, matching the finalized plan. Each task names the exact file/pattern it mirrors
and its harness/enforcement config, so execution doesn't have to re-derive these decisions.

## Task 1 — Orchestrator skeleton, config loading, status-report contract

- [ ] **T1-1** Create `services/tee-extension/scripts/e2e-coston2-flare-xrpl.ts`. Add a minimal
  `package.json` in `services/tee-extension/scripts/` (or wire into `hypermove-app`'s existing
  Node toolchain if that proves simpler at implementation time — decide based on which gives
  cleaner access to `nim-skill` + `n-payment` as dependencies without duplicating lockfiles).
- [ ] **T1-2** Define `SegmentResult` exactly per `03-architecture-and-design.md`'s schema.
- [ ] **T1-3** Env loading with fail-fast validation: `DEPLOYMENT_PRIVATE_KEY`, `CHAIN_URL`,
  XRPL testnet vars (`XRPL_SEED` or generate-on-the-fly per n-payment's documented flow). Never
  log values — only "present"/"missing" per key name.
- [ ] **T1-4** Wrap the report-aggregation function itself in `runHarnessed()` with an enforcer
  requiring `SegmentResult[]` schema conformance — the cheapest, highest-value enforcement
  point (a malformed report must never silently ship).
- [ ] **T1-5 (test)** Unit test the aggregation/formatting function against fixture
  `SegmentResult[]` inputs — no network calls.
- [ ] **T1-6 (demo)** Running the script with no env vars set prints a `NEEDS_CONTEXT`-shaped
  report naming exactly what's missing, exits non-zero, and performs no network/chain calls.

## Task 2 — Segment A: Coston2 deploy + registration, honest stop at T1

- [ ] **T2-1** Wrap a call to the scaffold's existing `pre-build.sh` (via `child_process`,
  `CHAIN=coston2`, `CHAIN_URL=https://coston2-api.flare.network/ext/C/rpc`) as a `SkillDef`
  (`e2e.segmentA.coston2Register`), capturing stdout/stderr into the segment's evidence.
- [ ] **T2-2** Parse `config/extension.env` after success for real `EXTENSION_ID` /
  `INSTRUCTION_SENDER` values.
- [ ] **T2-3** Enforcer: `strategies: [{kind:'schema', required:['extensionId','instructionSender','txHash']}]`
  on success, OR the literal `{status:'blocked', blockerId:'T1'}` shape on the expected stop —
  `mode:'strict'`, `maxHeals:0`.
- [ ] **T2-4** After success, explicitly do NOT call `start-services.sh --chain coston2`. Emit
  a `status:'blocked', blockerId:'T1'` result naming the Flare-support/`@FlareDevs` contact
  path verbatim from `services/tee-extension/README.md`.
- [ ] **T2-5 (test)** Integration test against a mocked child-process runner asserting the
  script never invokes `start-services.sh --chain coston2`.
- [ ] **T2-6 (demo)** With a real funded Coston2 key (supplied via `.env.coston2`, never
  pasted in chat), the script performs a real deploy+registration (Coston2 explorer tx hash in
  the report) and stops cleanly at the named blocker.

## Task 3 — Segment B: local simulated full loop

- [ ] **T3-1** Shell out to `start-services.sh --chain local` (Docker Compose,
  `SIMULATED_TEE=true`) and `pre-build.sh` against the local Hardhat devnet addresses file.
- [ ] **T3-2** Use the existing `e2e.sh wait-for-url` helper against `ext-proxy`'s local
  `/info` endpoint.
- [ ] **T3-3** Enforcer: `required:['platform','extensionId']` matching `/info`'s real
  response shape. `maxHeals: 2` here specifically (Docker-startup races are a legitimate
  transient-retry case, unlike a fabricated result — see `03-architecture-and-design.md`'s
  note on why A/C use `maxHeals:0` and B does not).
- [ ] **T3-4 (test)** Integration test (tagged, requires Docker) asserting `/info` returns
  `platform` containing the simulated-mode marker and `extensionId` matching the deploy step.
- [ ] **T3-5 (demo)** Script boots the full local stack; `/info` reflects the freshly deployed
  extension.

## Task 4 — ngrok tunnel + on-chain submission (both OPTypes)

- [ ] **T4-1** Spawn `ngrok http <ext-proxy-port>` programmatically; parse the public URL from
  `http://127.0.0.1:4040/api/tunnels`.
- [ ] **T4-2** Using `viem`, mirroring `flare-instruct.ts`'s exact `opCommandToBytes32()` /
  `encodeFinancialActionMessage()` conventions (read, don't reinvent), call
  `sendGenericAgentTask(...)` and `sendFinancialAction(SWAP, {action:"SWAP", amount:"<n>",
  chain:"xrpl"})` against the locally deployed `InstructionSender`.
- [ ] **T4-3** `harness.guard.checkPolicy`: cap the number of on-chain calls per run (defends
  against a retry loop spamming instructions).
- [ ] **T4-4** Poll `ext-proxy`'s result endpoint (via the ngrok URL specifically, so the
  tunnel is load-bearing, not decorative) for both instruction IDs until terminal or timeout.
- [ ] **T4-5 (test)** Integration test asserting both instructions reach a terminal status
  (success or the extension's documented refusal) within a timeout.
- [ ] **T4-6 (demo)** Script prints both local tx hashes plus polled results —
  `GENERIC_AGENT_TASK` resolving to a real output, `FINANCIAL_ACTION` resolving to
  `extension.go`'s real, unmodified honest-refusal payload (verbatim).

## Task 5 — Segment C: real RLUSD settlement on XRPL testnet

- [ ] **T5-1** Add `n-payment` as a dependency.
- [ ] **T5-2** Decode `{action, amount, chain}` from the exact `FinancialActionMessage` bytes
  sent in T4-2 (decode the real ABI-encoded bytes, don't reconstruct from the input variables —
  this is what makes the traceability claim in the success criteria true).
- [ ] **T5-3** When `chain === 'xrpl'`: call n-payment's `xrpl_trust_line` (auto-create the
  RLUSD trustline if missing, per the `xrpl-rlusd-merchant` skill's documented flow) then
  `xrpl_pay` for the decoded amount.
- [ ] **T5-4** `harness.guard`: hard-cap the RLUSD amount per run, reusing n-payment's own
  `RLUSD_MAX_PER_TRANSFER` convention rather than inventing a new cap. `maxHeals: 0` — a real
  money movement is never "healed" by blind retry.
- [ ] **T5-5** Enforcer requires a well-formed XRPL tx hash pattern in the output — not merely
  a truthy value.
- [ ] **T5-6 (test)** Unit test the message-decode step in isolation with a fixture
  ABI-encoded payload. Integration test (tagged, requires XRPL testnet reachability) asserting
  a real tx hash is returned.
- [ ] **T5-7 (demo)** Script prints a real, independently verifiable XRPL testnet transaction
  hash, sourced from the same message sent on-chain in Task 4.

## Task 6 — Final report + wiring + nim-workrule self-check

- [ ] **T6-1** Aggregate all `SegmentResult`s into one final report (JSON + human-readable
  table), labeling each line `REAL (coston2)` / `REAL (local sim)` / `REAL (xrpl testnet)` /
  `BLOCKED (T1)` / `ERROR`.
- [ ] **T6-2** Single `run()` entrypoint + a `package.json` script
  (`pnpm run e2e:tee-flare-xrpl` or equivalent) — one command for the whole thing.
- [ ] **T6-3** Teardown (stop Docker Compose, kill ngrok) in `finally`, runs even on error.
- [ ] **T6-4** Run `nim-skill workrule check`'s six questions against the actual execution.
  Specifically verify: WR-02 (grep for the message-encoding pattern across `flare-instruct.ts`
  and this script to confirm no divergent duplicate encoding logic), WR-03/WR-04 (confirm
  `extension.go` was never touched), WR-06 (append `.nim/agent-support-log.md` with which
  primitives fired and the measured, not estimated, `nim-cache` savings from this run's own
  trace in `.nim/traces.jsonl`).
- [ ] **T6-5 (test)** Full smoke test running the entrypoint against a fully-mocked
  environment (no real network calls) asserting the aggregated report shape.
- [ ] **T6-6 (demo)** One command produces the complete, itemized, honest status report.

## Task 7 — Documentation

- [ ] **T7-1** This PRD package (already written).
- [ ] **T7-2** Cross-link from `services/tee-extension/README.md` to this script and package.
- [ ] **T7-3** Update `research/hypermove/README.md`'s topic index and `bd-team/README.md`'s
  recent-sessions table, matching the existing format (per the prior package's own T-X1/T-X2).
- [ ] **T7-4 (demo)** A new engineer can read this package, run the Task 6 command, and get
  the same itemized report without needing to read any other doc first.
