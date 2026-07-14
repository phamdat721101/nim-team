# 09c — PRD-09 MCP gateway: implementation tasks (50+ granular)

> **Read after:** 09 (design) + 09a (review) + 09b (architecture)
> **Outcome:** every task is concrete enough to ship in ≤4 hours each. Each carries owner, deps, files, acceptance criteria.
> **Total scope:** 53 tasks across 7 phases · 5 build days · ≤40h engineering effort
> **Convention:** `T<n>` = task id; deps = comma-list of task ids that must finish first.

## File tree (target end state)

```
packages/openx-mcp/
├── package.json                                   ← T2
├── tsconfig.json                                  ← T2
├── README.md                                      ← T49
├── bin/
│   └── openx-mcp-gateway.js                       ← T22 (CLI entry)
├── src/
│   ├── index.ts                                   ← T2 (barrel)
│   ├── server.ts                                  ← T9 (main MCP server)
│   ├── auth/
│   │   ├── stateMachine.ts                        ← T4
│   │   ├── credentialsFile.ts                     ← T5
│   │   ├── browserCallback.ts                     ← T6
│   │   ├── suiWalletAuth.ts                       ← T7
│   │   ├── bearerToken.ts                         ← T8
│   │   ├── openxAuth.ts                           ← T31
│   │   └── memwalDirect.ts                        ← T32
│   ├── tools/
│   │   ├── index.ts                               ← T3 (registry)
│   │   ├── schemas/
│   │   │   ├── memwal-remember.schema.json        ← T3
│   │   │   ├── memwal-recall.schema.json          ← T3
│   │   │   ├── memwal-analyze.schema.json         ← T3
│   │   │   ├── memwal-restore.schema.json         ← T3
│   │   │   ├── openx-list-brains.schema.json      ← T3
│   │   │   ├── openx-query-brain.schema.json      ← T3
│   │   │   ├── openx-my-earnings.schema.json      ← T3
│   │   │   ├── openx-publish.schema.json          ← T3
│   │   │   └── common-paid-response.schema.json   ← T3
│   │   ├── memwal/
│   │   │   ├── remember.ts                        ← T33
│   │   │   ├── recall.ts                          ← T34
│   │   │   ├── analyze.ts                         ← T35
│   │   │   ├── restore.ts                         ← T36
│   │   │   ├── login.ts                           ← T6
│   │   │   └── logout.ts                          ← T31
│   │   └── openx/
│   │       ├── listBrains.ts                      ← T37
│   │       ├── queryBrain.ts                      ← T38
│   │       ├── myEarnings.ts                      ← T39
│   │       └── publish.ts                         ← T40
│   ├── transport/
│   │   ├── stdio.ts                               ← T10
│   │   ├── streamableHttp.ts                      ← T21
│   │   └── sseReconnect.ts                        ← T10
│   ├── ratelimit/
│   │   ├── tokenBucket.ts                         ← T17
│   │   └── pointCosts.ts                          ← T13
│   ├── attestation/
│   │   └── proofBundle.ts                         ← T28
│   ├── billing/
│   │   ├── paymentGate.ts                         ← T14
│   │   └── volumeDial.ts                          ← T42
│   ├── flags/
│   │   └── featureFlags.ts                        ← T44 (and T45–T48)
│   ├── config/
│   │   ├── envPresets.ts                          ← T8
│   │   └── cli.ts                                 ← T22
│   ├── errors/
│   │   ├── codes.ts                               ← T11
│   │   └── jsonRpc.ts                             ← T11
│   ├── telemetry/
│   │   ├── logger.ts                              ← T19
│   │   └── metrics.ts                             ← T20
│   └── util/
│       ├── compatibility.ts                       ← T16
│       └── timeouts.ts                            ← T15
├── test/
│   ├── unit/                                      ← T26
│   ├── integration/                               ← T27
│   └── fixtures/                                  ← T26
└── docs/
    ├── cursor.md                                  ← T49
    ├── claude-desktop.md                          ← T49
    ├── claude-code.md                             ← T49
    ├── codex.md                                   ← T49
    └── self-hosting.md                            ← T49

scripts/
└── smoke-mcp-gateway.ts                           ← T26

.github/workflows/
└── publish-mcp-gateway.yml                        ← T23
```

## Task table — 53 tasks

### Phase 0 — Foundation (D1 morning)

| ID | Task | Deps | Files | A.C. | Hrs |
|---|---|---|---|---|---|
| **T1** | Initialize package skeleton: `packages/openx-mcp/{src,test,docs,bin}` | — | dir + .gitkeep | tree exists | 0.25 |
| **T2** | `package.json` (name `@openx/mcp-gateway`, scripts: build/test/start), `tsconfig.json`, root barrel `src/index.ts` | T1 | package.json, tsconfig.json, src/index.ts | `tsc --noEmit` passes | 0.5 |
| **T3** | Tool schema files (9 JSON Schemas) + tool registry | T2 | `src/tools/schemas/*.json` + `src/tools/index.ts` | each tool resolvable by name; `validate(input)` works | 1.5 |
| **T4** | Auth state machine (5 states + 8 transitions, see 09b §2) | T2 | `src/auth/stateMachine.ts` | unit test transitions all states | 1 |
| **T5** | Credentials file r/w (read, write, atomic-rename, 0600) | T2 | `src/auth/credentialsFile.ts` | corrupted-file backup works | 1 |

### Phase 1 — Auth + login flow (D1 afternoon)

| ID | Task | Deps | Files | A.C. | Hrs |
|---|---|---|---|---|---|
| **T6** | Browser-callback loopback server (loopback-only, state token, Origin + Host check, 5-min TTL) | T4, T5 | `src/auth/browserCallback.ts` + `src/tools/memwal/login.ts` | callback writes credentials.json on success | 2 |
| **T7** | Sui wallet auth message format + signature verify | T6 | `src/auth/suiWalletAuth.ts` | round-trip sign/verify with @mysten/sui keypair | 1 |
| **T8** | Bearer token derivation (HMAC of session_id + delegate pubkey + ts) + env presets (`--prod`, `--staging`, `--local`) | T7 | `src/auth/bearerToken.ts` + `src/config/envPresets.ts` | bearer rotates every 24h; preset flags resolve | 1 |
| **T9** | Main MCP server: `initialize`, `tools/list`, `tools/call` with state-aware dispatch | T3, T4, T8 | `src/server.ts` | MCP host can `initialize` and list 10 tools | 2 |

### Phase 2 — Stdio bridge + transports (D2 morning)

| ID | Task | Deps | Files | A.C. | Hrs |
|---|---|---|---|---|---|
| **T10** | stdio transport + SSE bridge to upstream relayer with reconnect (exp backoff, 30s keepalive) | T9 | `src/transport/stdio.ts` + `src/transport/sseReconnect.ts` | survive 5-second SSE drop without losing in-flight call | 2 |
| **T11** | JSON-RPC error code mapping (10 codes from 09b §9) | T9 | `src/errors/{codes,jsonRpc}.ts` | each code emits valid JSON-RPC error envelope | 0.5 |
| **T12** | Per-tool input validation against JSON Schemas (use ajv) | T3, T11 | `src/tools/index.ts` (validate fn) | invalid input → -32008 error | 0.5 |
| **T13** | Per-tool point cost ledger (`pointCosts.ts` const map from 09b §4.2) | T11 | `src/ratelimit/pointCosts.ts` | unit test: every tool has a cost (or 0) | 0.25 |

### Phase 3 — Rate-limiting + payment gate (D2 afternoon)

| ID | Task | Deps | Files | A.C. | Hrs |
|---|---|---|---|---|---|
| **T14** | Payment gate hook → existing `paymentGate.ts` callback | T13 | `src/billing/paymentGate.ts` | paid call gated by voucher; failure → -32002 | 1 |
| **T15** | Tool-call timeout matrix (recall=10s, analyze=60s, …) | T9 | `src/util/timeouts.ts` | timeout returns -32004 with retry guidance | 0.5 |
| **T16** | `MemWal.compatibility()` check on every server start; fail-fast if mismatch | T9 | `src/util/compatibility.ts` | mismatch → -32009 + clear error | 0.5 |
| **T17** | Token bucket impl (Redis sorted sets, 3 windows: per-delegate/min, per-account/min, per-account/hr) | T13 | `src/ratelimit/tokenBucket.ts` | test: 31st call in same minute on one delegate → 429 | 2 |
| **T18** | Storage quota tracking (`adapter.usage()` polled hourly + cached 5min) | T17 | `src/ratelimit/tokenBucket.ts` (extend) | 95% quota → 429 with retry | 0.75 |

### Phase 4 — Memory tools (D3 morning)

| ID | Task | Deps | Files | A.C. | Hrs |
|---|---|---|---|---|---|
| **T19** | Pino structured logger + redaction rules (no plaintext, no keys) | T13 | `src/telemetry/logger.ts` | log shape per 09b §6 | 0.5 |
| **T20** | Prometheus metrics + `/health` endpoint extension | T19 | `src/telemetry/metrics.ts` | 4 metric families exposed at `/metrics` | 0.75 |
| **T21** | Streamable HTTP transport (POST/GET/DELETE /api/mcp + legacy SSE) + OpenAPI shipping | T9, T10 | `src/transport/streamableHttp.ts` | curl POST /api/mcp returns valid JSON-RPC | 1.5 |
| **T22** | CLI entry `bin/openx-mcp-gateway.js` + flag parsing (commander) + `--help` | T8 | `bin/openx-mcp-gateway.js` + `src/config/cli.ts` | `npx -y @openx/mcp-gateway --help` prints | 0.75 |

### Phase 5 — Tool implementations (D3 afternoon)

| ID | Task | Deps | Files | A.C. | Hrs |
|---|---|---|---|---|---|
| **T33** | Implement `memwal_remember` (validate → rateLimit → adapter.remember → log) | T17, T19, T22 | `src/tools/memwal/remember.ts` | unit test pass | 0.5 |
| **T34** | Implement `memwal_recall` (validate → rateLimit → paymentGate (if paid) → adapter.recall → attest → log) | T28, T33 | `src/tools/memwal/recall.ts` | unit test pass | 1 |
| **T35** | Implement `memwal_analyze` | T34 | `src/tools/memwal/analyze.ts` | unit test pass | 0.5 |
| **T36** | Implement `memwal_restore` | T35 | `src/tools/memwal/restore.ts` | unit test pass | 0.5 |
| **T37** | Implement `openx_memwal_list_brains` (read OpenX `/v3/memory/marketplace` API) | T22 | `src/tools/openx/listBrains.ts` | returns paginated brains | 0.75 |
| **T38** | Implement `openx_memwal_query_brain` (paid recall via OpenX `/v3/memory/brain/:id/query`) | T28, T37 | `src/tools/openx/queryBrain.ts` | end-to-end paid call works | 1.5 |
| **T39** | Implement `openx_memwal_my_earnings` | T37 | `src/tools/openx/myEarnings.ts` | seller-only auth check | 0.5 |
| **T40** | Implement `openx_memwal_publish` (POST `/v3/memory/marketplace/publish`) | T37 | `src/tools/openx/publish.ts` | publish creates Sui object | 1 |

### Phase 6 — Three-proof bundle, billing, observability (D4 morning)

| ID | Task | Deps | Files | A.C. | Hrs |
|---|---|---|---|---|---|
| **T28** | Three-proof bundle attestation builder (Phala hash + Sui tx + Walrus blob ids) | T19 | `src/attestation/proofBundle.ts` | every paid response has bundle | 1 |
| **T29** | Telemetry redaction tests (no plaintext / no key in logs) | T19 | `test/unit/redaction.test.ts` | snapshot-based test | 0.5 |
| **T30** | Threat model doc + mitigation checklist | — | `docs/threat-model.md` | 8-row table from 09b §15 | 0.5 |
| **T31** | OpenX-bound auth mode (writes `~/.openx/credentials.json`) + `openx_login` / `openx_logout` tools | T6 | `src/auth/openxAuth.ts` + `src/tools/memwal/logout.ts` (extend) | smoke: auth-required → login → bridged | 1.5 |
| **T32** | MemWal-direct auth mode (reuses `~/.memwal/credentials.json`) + hybrid auto-detect | T31 | `src/auth/memwalDirect.ts` | hybrid mode test pass | 1 |

### Phase 7 — Tail-optionality flags + volume dial (D4 afternoon)

| ID | Task | Deps | Files | A.C. | Hrs |
|---|---|---|---|---|---|
| **T42** | Volume-based fee dial (rolling 30-day query count → BPS) | T28 | `src/billing/volumeDial.ts` | tier transitions correct (5%→4% at 100/mo) | 1 |
| **T43** | Per-session feature-flag resolver | T32 | `src/flags/featureFlags.ts` | flag lookup correct | 0.25 |
| **T44** | Flag impl: `OPENX_MCP_ENABLE_FHE_ENVELOPE` (route to PRD-07 envelope when true) | T43 | `src/flags/fheEnvelope.ts` | flag toggle changes adapter init | 0.5 |
| **T45** | Flag impl: `OPENX_MCP_ENABLE_BUNDLE_DISCOUNT` (10-call pack 20% off) | T43 | `src/flags/bundleDiscount.ts` | discount applied on 10th call in window | 0.5 |
| **T46** | Flag impl: `OPENX_MCP_ENABLE_TEAM_SHARING` (one session shared across N agents) | T43 | `src/flags/teamSharing.ts` | session can be shared via x-team-id header | 0.5 |
| **T47** | Flag impl: `OPENX_MCP_ENABLE_FREE_TIER` (first 10 queries/day free per wallet) | T43, T17 | `src/flags/freeTier.ts` | quota tracked per (wallet, day) | 0.5 |
| **T48** | Flag impl: `OPENX_MCP_ENABLE_DELEGATE_REWRITE` (auto-rotate compromised delegate) | T43 | `src/flags/delegateRewrite.ts` | rotate after 3 401s in 60s | 0.5 |

### Phase 8 — Tests, deploy, docs (D5)

| ID | Task | Deps | Files | A.C. | Hrs |
|---|---|---|---|---|---|
| **T23** | GitHub Actions CI: matrix Node 18/20/22 × macOS/Linux/Windows | T2 | `.github/workflows/ci-mcp-gateway.yml` | green on all 9 cells | 1 |
| **T24** | Manual-test checklists (Cursor, Claude Desktop, Claude Code, Codex, Antigravity) | T22 | `docs/{cursor,claude-desktop,claude-code,codex,antigravity}.md` | each has 5-step checklist | 1 |
| **T25** | Memory-leak regression: 1h × 100 calls; assert RSS growth <50MB | T22 | `test/integration/memoryLeak.test.ts` | passes locally | 1 |
| **T26** | Smoke test `scripts/smoke-mcp-gateway.ts` (10 cases from PRD-09 v1 §11) | T22 | `scripts/smoke-mcp-gateway.ts` | 10/10 pass | 1.5 |
| **T27** | E2E test against staging relayer | T26 | `test/integration/e2eStaging.test.ts` | passes against `relayer-staging.memory.walrus.xyz` | 1 |
| **T49** | README + 5 client config snippets + npm publish workflow | T23 | `README.md` + `docs/*` + `.github/workflows/publish-mcp-gateway.yml` | `npm publish --dry-run` succeeds | 1 |
| **T50** | npm publish v1.0.0 (Tatum hackathon submit-ready) | T49 | (release tag) | `npx -y @openx/mcp-gateway --version` works | 0.25 |
| **T51** | Tatum × Walrus hackathon submission package (3-min Loom + tweet + repo URL) | T50 | `docs/demo/tatum-submission.md` | submitted by June 6 | 1 |
| **T52** | Sui Overflow demo dress rehearsal (7-min cut) | T51 | `docs/demo/sui-overflow-cut.md` + `demo.mp4` | timing locked | 1 |
| **T53** | Pre-mortem revisit + post-launch retro template | — | `docs/post-launch-retro.md` | 5 risks revisited | 0.5 |

## Dependency graph (critical path)

```
T1 → T2 → T3 → T9 ─────────────────┐
        ↘ T4 → T5 → T6 → T7 → T8 ──┤
                                   ↓
                T10 ← T9        T11 ← T9
                T13 ← T11
                T17 ← T13           T14 ← T13
                T19 ← T13           T15 ← T9
                                    T16 ← T9
   T22 ← T8                         T28 ← T19
                                    ↓
   T33 → T34 → T35 → T36           T37 ← T22
   T34 ← T28                        T38 ← T37, T28
                                    T39 ← T37
                                    T40 ← T37
   T31 ← T6
   T32 ← T31
   T42 ← T28
   T43 ← T32
   T44–T48 ← T43
   T29 ← T19         T20 ← T19
   T21 ← T9, T10
   T23 ← T2
   T24, T25, T26, T27 ← T22
   T49, T50 ← T23, T26
   T51 ← T50
   T52 ← T51
```

**Critical path:** T1 → T2 → T3 → T9 → T22 → T26 → T49 → T50 → T51 ≈ 11.5h. Everything else parallelizable.

## Daily breakdown (5-day plan)

| Day | Hours | Tasks landed | Acceptance gate |
|---|---|---|---|
| **D1** | 8 | T1, T2, T3, T4, T5, T6, T7, T8, T9 | MCP host can connect; 10 tools list; auth-required mode works |
| **D2** | 8 | T10, T11, T12, T13, T14, T15, T16, T17, T18 | Stdio bridge alive; rate-limit guard blocks at 30 pts/min |
| **D3** | 8 | T19, T20, T21, T22, T33, T34, T37, T38 | All 10 tools implemented; `npx -y @openx/mcp-gateway --help` prints |
| **D4** | 8 | T28, T29, T30, T31, T32, T35, T36, T39, T40, T42, T43, T44 | Three-proof bundle on every paid call; OpenX + MemWal auth modes both work |
| **D5** | 8 | T23, T24, T25, T26, T27, T45–T48, T49, T50, T51 | npm published v1.0.0; smoke 10/10; Tatum submission ready |

**Buffer:** the 5-day plan is 40h. Tatum × Walrus deadline June 6 is +2 days from June 4 = D2 completion. **The Tatum submission can ship at end of D5 (June 9 at the latest)** if started June 4 close-of-day.

If pushed, the absolute MVP for Tatum is: **T1–T9, T22, T33, T34, T37, T38, T28, T49, T50, T51 = ~17 hours = 2 days flat-out.**

## Acceptance gates (when each phase is "done")

| Gate | Verifier |
|---|---|
| Phase 0 done | `tsc --noEmit` green; tool registry resolves all 10 |
| Phase 1 done | `mcp_initialize` returns; `memwal_login` opens browser + saves creds |
| Phase 2 done | Stdio bridge tested with mock relayer; SSE drop recovery works |
| Phase 3 done | Rate limit blocks 31st call/minute; payment gate denies without voucher |
| Phase 4 done | All 10 tools wired; `npx -y @openx/mcp-gateway` runs |
| Phase 5 done | Cursor manual-test checklist pass |
| Phase 6 done | Three-proof bundle in every paid response; redaction tests pass |
| Phase 7 done | All 5 flags toggle correctly; volume dial transitions verified |
| Phase 8 done | npm published; Tatum hackathon submission live; smoke 10/10 |

## Pre-mortem revisit (Frame 8 — tail optionality kill switches)

| Failure | Kill switch | Recovery |
|---|---|---|
| MemWal SDK breaks (-32009 mismatch) | `OPENX_MCP_PIN_VERSION=X.Y.Z` env to lock to old SDK | Pin version, alert ops |
| Phala TEE outage | Drop attestation block, log warning | Tool still works without attestation |
| Cursor quirks | `OPENX_MCP_HOST_QUIRKS=cursor` env enables workaround layer | Per-host workaround module |
| Browser callback fails (firewall) | Show URL + manual paste flow | Doc updated |
| Token bucket Redis down | Fail-open to MemWal's own limits (still safe) | Alert |
| OpenX API down | Memwal_* tools still work (only openx_memwal_* fail) | Cursor user keeps own-namespace use |
| Compromised delegate | T48 auto-rotate kicks in | New delegate added, old removed |

## Effort summary

- **53 tasks**
- **~40h engineering effort**
- **Critical path 11.5h**
- **Tatum submission ready end of D5 (worst case D6 with buffer)**
- **Sui Overflow demo ready end of D7**

## Cross-references

- 09 (PRD-09 v1 — design overview)
- 09a (Gstack review — gap list)
- 09b (architecture upgrades — schemas, contracts, configs)
- 06 (adapter — peer dependency)
- 11 (operator pool — gateway uses)
- 12 (GTM — Tatum + Sui Overflow demo plan)
- `docs/PROJECT_CONTEXT.md` (existing OpenX engineering snapshot)

## TL;DR for the engineer

> Open `09b` for design contracts (state machine, schemas, error codes, security checklist). Open `09c` (this file) for the task list. Start at T1, follow the critical path through T9, T22, T26. Other tasks parallelize after T9. Five days, 40 hours, ships v1.0.0 to npm. Tatum hackathon submission lands by D5 worst case. Every paid response carries the three-proof attestation bundle. Every weak Gstack frame closes by Phase 7. Final score target: 40/42.
