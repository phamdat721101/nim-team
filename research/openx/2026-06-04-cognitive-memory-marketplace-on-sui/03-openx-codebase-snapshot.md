# 03 — OpenX Codebase Snapshot (June 4, 2026)

> *Engineering snapshot built from a fresh re-analysis of `/Users/phamdat/privacy/fhe-ai-context/` on 2026-06-04. Lifecycle stages: `shipped` (live), `stub` (file exists, partial impl), `PRD-only` (spec exists, no code), `parked`.*

## §1. Architecture (post Tatum-Walrus PRD package)

```
┌─────────────── Frontend (Next.js 14) ───────────────┐
│ /  /brain  /marketplace  /studio  /chat  /launch     │
│ /bundles  /docs  +  Sui mode pill (network select)   │
│ Privy + MetaMask + wagmi + Slush/Suiet/OKX-Sui       │
└─────────────────┬────────────────────┬───────────────┘
                  │ encrypted ingest   │ paid query
                  ▼                    ▼
┌─────────── API (Express @ :3001, structured Pino) ──────────┐
│  /v1Public  → public buyer paywall (n-payment + fherc20)    │
│  /v2/*      → opaque brain CRUD + chunks + inference        │
│  /v3/*      → dual-tier agentic marketplace (auth + KYA)    │
│   + v3-tatum.ts    → Tatum Notifications subscribe + webhook │
│   + v3-identity.ts → EVM↔Sui binding (POST /v3/identity/link) │
│   + mcp.ts         → MCP-over-HTTP shim (Day 30: full server) │
│   + walrusRenewal.ts → blob lifecycle / TTL renewal job      │
│  /v4/*      → freemium + private FHERC20 payment (FEATURE flag)│
└─────┬─────────────────────────────────┬────────────────────┘
      │                                 │
      ▼                                 ▼
Standard tier                    Trustless tier
(Fhenix CoFHE on Arbitrum)       (Sui mainnet via Tatum Gateway)
- BrainKeyVaultV2                - brain_registry.move
- KnowledgeBaseRegistryV2        - subscription_policy.move
- WrappedStablecoin (stub)       - kya_gate.move
- AgentBilling (stub, T4)        - agent_billing.move + agent_module.move
- Phala TEE inference            - Walrus + Quilt + Seal + Phala TEE
```

## §2. The 31 surfaces — current state (delta vs PROJECT_CONTEXT.md May 1)

**Frontend (9):** all `shipped`. Sui mode flips publish flow to Walrus + Quilt + SEAL + TrustlessProgressTimeline.

**API routers (12, +5 since May):**
- `routes/brains.ts` — `shipped` (8.2 KB, last edit 2026-06-03)
- `routes/v3.ts` — `shipped` (28.3 KB, dual-chain agentic marketplace)
- `routes/v3-tatum.ts` — **`shipped` NEW** (Tatum subscribe + webhook + DLQ, 6.1 KB)
- `routes/v3-identity.ts` — **`shipped` NEW** (EVM↔Sui agent identity binding, 5.2 KB)
- `routes/mcp.ts` — **`shipped` NEW** (MCP shim, 2.9 KB; full server in `@openx/openx-mcp`)
- `routes/v4.ts` — **`shipped` NEW** (private FHERC20 payment flow, behind `FEATURE_FHE_PAY` flag, 9.2 KB)
- `routes/v1Public.ts` — `shipped` (12.2 KB, public buyer paywall + fherc20Verifier)
- `routes/v2.ts` — `shipped` (20.7 KB, opaque CRUD)
- `routes/openapi.ts` — `shipped` (declares `x-price-usdc`, `x-kya-required`, `x-attestation-providers`)
- `routes/upload.ts`, `routes/chat.ts` — `shipped` (legacy + redirects)
- `routes/subscribe.ts` — `parked`

**API services (15, +2 since May):**
- `services/walrusRenewal.ts` — **`shipped` NEW** (4.9 KB, blob TTL renewal job)
- `services/agentLinkOracle.ts` — `shipped` (6.9 KB, EVM↔Sui canonical identity)
- `services/cognitiveMemoryService.ts` — `shipped` (23 KB, **L1/L2/L3 consolidator**)
- `services/paidCallLedger.ts`, `fherc20Verifier.ts`, `bundleService.ts`, `discoveryService.ts`, `hostedRunner.ts`, `chat.ts`, `knowledge-ingest.ts`, `demo-agent.ts` — all `shipped`

**Middleware:** `auth.ts`, `paymentGate.ts`, `agent-kya.ts`, `paywall.ts` (legacy parked) — all `shipped`.

## §3. Sui-SDK package — production code (new since May 18)

`packages/sui-sdk/src/`:

| File | Size | Status | Role |
|---|---:|---|---|
| `SealBrainClient.ts` | 9.9 KB | **`shipped`** | Sui-side BrainClient impl; AES → Seal IBE wrap → Walrus blob → Sui object |
| `storage/walrusStore.ts` | 8.7 KB | **`shipped`** | HTTP + Mock impls of `WalrusStore`; resilientCall-wrapped; `WALRUS_BLOBS_PATH` constant |
| `storage/walrusQuiltBatcher.ts` | 7.6 KB | **`shipped`** | Quilt batcher; flushes at 100 files OR 1 MB |
| `seal/sealKeyClient.ts` | 10.0 KB | **`shipped`** | Mock + HTTP `SealKeyClient`; `@mysten/seal` dynamically imported; `seal_approve_pay_per_call` Move target hardcoded |
| `inference/phalaTeeInference.ts` | 5.5 KB | **`shipped`** | Phala TEE inference client; mock + http adapters |
| `index.ts` | 0.9 KB | `shipped` | Re-exports |

**Net new code since May 31 thesis: ~42 KB of production-ready Sui-side SDK.** Mock-or-http pattern means no install cost for testers, full production swap behind env vars.

## §4. Sui-contracts package — Move policy (mainnet-deployable)

`packages/sui-contracts/sources/`:

| File | Size | Status | Role |
|---|---:|---|---|
| `brain_registry.move` | 7.3 KB | **`shipped`** | `Brain` struct + `seal_approve` + **`seal_approve_pay_per_call`** (60-sec freshness window for per-query flow) |
| `subscription_policy.move` | 4.2 KB | `shipped` | Generic `subscribe<T>` + `Subscription` capability + `is_valid` time check |
| `agent_billing.move` | 1.6 KB | `shipped` | Per-agent prepaid balance |
| `agent_module.move` | 2.5 KB | `shipped` | Agent registration |
| `kya_gate.move` | 1.4 KB | `shipped` | `KYAClaim` struct + `verify(claim, min_reputation)` |

Tests: `brain_registry_tests.move` (14.0 KB), `kya_gate_tests.move` (0.7 KB), `subscription_policy_tests.move` (2.6 KB).

**Critical: `seal_approve_pay_per_call` already enforces three things on-chain:**
1. Brain UID matches IBE identity (prevents cross-brain key release).
2. Subscription unexpired AND duration ≤ 60 seconds (per-call semantic).
3. If `brain.kya_required`, KYA claim present and `kya::verify(claim, min_reputation)` passes.

This is the canonical OpenX-on-Sui access primitive. **Already mainnet-ready.**

## §5. SDK package — `openx.ts` 4-verb facade (canonical)

`packages/sdk/src/openx.ts` (11.8 KB, last edit June 1, 2026) — `OpenXClient` exposes the verbatim MemWal-compatible 4-verb API:

```ts
client.remember(text, opts?)            → MemoryId
client.recall(query, opts?)             → RecallResult
client.analyze(text, opts?)             → MemoryId[]
client.ask(query, opts?)                → AskResult       (paid)
client.restore(brainId)                 → RestoreManifest (trustless tier)
```

Plus internal namespaced API: `client.brain.{store, search, distill, answer, verify}` as friendlier aliases. **Tier routing:** `tier='standard'` → Fhenix; `tier='trustless'` → Sui+Walrus+Seal. **PayRouter** integration for paid `ask()`. **Backward-compat:** `uploadEncrypted()` and legacy `chat()` warn-once aliases preserved.

**Verdict:** the public SDK surface is **already MemWal-compatible**. Walrus Memory's launch (which uses identical verbs) does not require any API changes — just the `walrus-memory-bridge` package mapping namespace IDs.

## §6. Cognitive memory layer (the L1/L2/L3 backbone)

`packages/sdk/src/cognitive/`:

- `consolidator.ts` (11.2 KB) — **deterministic, no-LLM** L1→L2 promotion (`consolidate()` function: groups by topic, finds top-1 phrase appearing in ≥3 episodes, emits one `ConsolidationCandidate` per `(topic, phrase)` with FNV-hash-based dedup) and **L2→L3 promotion** (`promoteToProcedural()`: groups facts by `procedureKey`, emits one `PromotionCandidate` per group of ≥5 facts, manifest with steps + JSON schemas).
- `types.ts` (6.3 KB) — full type contracts: `Episode`, `SemanticFact`, `ProceduralBundle`, plus EIP-191 sign/verify helpers (`factSigningMessage`, `verifyFact`, `bundleSigningMessage`, `verifyBundle`).
- `keyWrap.ts` (2.7 KB) — encrypted key derivation.

**`packages/api/src/services/cognitiveMemoryService.ts`** (23 KB) wires the consolidator into Postgres-backed batch promotion jobs. **Already shipped, already deterministic, already signed.**

**Why this matters:** the L1→L3 consolidator is **the asset Walrus Memory does not have**. Walrus Memory's `Analyze` is single-pass extraction; OpenX has multi-stage promotion with confidence scoring + signing + dedup. **The L4 (workflow) and L5 (reflective) layers extend the same architecture** — same consolidator file, same types pattern, same Move-object-per-layer mapping.

## §7. Smart contracts (EVM, Standard tier)

`packages/contracts/contracts/`:

| Contract | Address (Arbitrum Sepolia) | Status |
|---|---|---|
| `BrainKeyVaultV2` | `0x9a6BcBea6De59FE19d7d1648EFb3F1Ee36331156` | shipped, mainnet-equiv |
| `KnowledgeBaseRegistryV2` | `0x97878Cb32C6c8A56e0604218C41C683a94CD075e` | shipped |
| `SubscriptionControllerV2` | `0x648d6b39360A53f604f9e808721eB7d780AabcA3` | shipped (deprecated; sellers don't subscribe) |
| `AgentRegistry` | (in v2 deploy bundle) | shipped |
| `AIContextManager`, `AIMemoryStore` | – | shipped |
| `WrappedStablecoin` | TBD | stub (compiled, deploy-script ready) |
| `AgentBilling`, `SettlementLedger` | TBD | stub (compiled, T4 deploys via `deploy-fhe-pay.ts`) |

T4-T7 PRD package (private payment v4) is gated behind `FEATURE_FHE_PAY=false`.

## §8. openx-mcp package (June 1 ship)

`packages/openx-mcp/`: `src/bin.ts` (3.0 KB) + `dist/`. Standalone MCP server (`npx @openx/mcp`) wraps `OpenXClient` 4 verbs as MCP tools. Composable with Tatum MCP, MemWal MCP, etc. — multi-server Claude Desktop config supported.

## §9. Working npm scripts

```bash
npm run sdk:build          # tsc; api + frontend depend
npm run api:dev            # port 3001
npm run frontend:dev       # port 3000
npm run dev                # full stack via scripts/start-dev.sh
npm run smoke:sui-flow     # Sui identity-binding roundtrip
npm run smoke:walrus       # Walrus put/get smoke
npm run smoke:x402         # x402 payment smoke
npm run demo:agentic-market # multi-rail x402 / MPP / Sui-USDC
```

## §10. What's NOT yet built (gap to L4-L5 + tri-marketplace)

| Surface | Status | Build path |
|---|---|---|
| `Workflow` Move struct + `seal_approve_workflow_run` | not built | New `packages/sui-contracts/sources/workflow.move`, ~80 lines Move |
| `cognitiveMemoryService.promoteToWorkflow` | not built | Extend existing consolidator; add `WorkflowCandidate` type; ~200 LOC TS |
| `/v3/workflows/*` Express routes (CRUD + execute + price) | not built | New `routes/v3-workflows.ts`, ~250 LOC |
| `WorkflowRunner` for execution | not built | New `services/workflowRunner.ts`, ~300 LOC |
| `ReflectiveTrace` Move struct (L5) | not built | After Day 14 |
| Marketplace UI filter `?type=skill\|brain\|workflow` | not built | Frontend route extension, ~150 LOC |
| Lighthouse marketing-7-step workflow | not built | Wire 7 paid step calls; ~1.5 days for the example workflow |
| `@openx/walrus-memory-bridge` package | not built | Day 30 ship |

**Net build: ~5 working days** for L4-workflow + tri-marketplace UI changes + lighthouse marketing-workflow. Fits inside the Sui Overflow 20-day sprint without disturbing the Tatum × Walrus June 6 submission. L5 reflective is Day 14+ scope.

## §11. Take-aways

- **The codebase is ~85% of the way to the upgrade.** L1/L2/L3 consolidator + 4-verb facade + Sui-SDK + Move policy + Tatum integration + 6-rail PayRouter all exist.
- **L4 workflow + L5 reflective + tri-marketplace UI are the only net-new builds.** Each follows the existing patterns (Move object + types.ts contract + service file + routes file).
- **`seal_approve_pay_per_call` is the canonical primitive** — every new Move-policy variant (`seal_approve_skill_call`, `seal_approve_workflow_run`) extends this same 60-sec-freshness pattern.
- **The mock-or-http architecture in Sui-SDK is correct** — Walrus, Seal, Phala all swap to production via env vars without code changes. Same pattern extends to `WorkflowRunner` (mock for tests, http for mainnet).

## §12. Cross-references

- TL;DR: [`00-tldr.md`](./00-tldr.md)
- Cognitive memory architecture (L1→L5 spec): [`05-cognitive-memory-architecture.md`](./05-cognitive-memory-architecture.md)
- Tri-marketplace specification: [`06-skills-brains-workflows-marketplace.md`](./06-skills-brains-workflows-marketplace.md)
- Engineering snapshot (canonical, May 31): `/Users/phamdat/privacy/fhe-ai-context/docs/PROJECT_CONTEXT.md`
