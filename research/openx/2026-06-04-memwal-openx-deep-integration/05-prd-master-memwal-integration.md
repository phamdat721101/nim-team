# 05 — PRD: Master MemWal × OpenX integration

> **Status:** PRD-only (additive to v3 baseline PRD-A through PRD-D)
> **Priority:** P0 — drives Sui Overflow 2026 submission (June 21 deadline)
> **Owner:** Pham (solo)
> **Reading order:** Read 01–04 first; this PRD references all of them
> **Dependent PRDs:** 06, 07, 08, 09, 10, 11 (technical) + 12 (GTM)

## 1. Vision (one paragraph)

OpenX layers a complete commercial overlay on top of Walrus Memory: payment, FHE privacy, cognitive-layer mapping, MCP gateway, operator-pool delegation, marketplace, and revenue split — without touching the upstream `memwal::account` Move contract or duplicating the MemWal SDK. The integration honors three rules: **layer above never inside, optional peer-dep never required, additive never replacing**. By Day 21, OpenX is the first product where every Sui agent's memory has a price, an owner, an attestation, and a cross-app license.

## 2. Locked positioning sentences

1. *"MemWal owns the rails. OpenX owns the meter."*
2. *"Walrus Memory remembers. OpenX monetizes the remembering."* (carry-over from 2026-06-04 cognitive session)
3. *"MemWal is the SQL. OpenX is the Stripe."*
4. *"Memory has an owner. Now it has a price."*

## 3. Scope

### 3.1 In scope

- TypeScript adapter package `@openx/memwal-adapter` (PRD-06) — wraps `@mysten-incubation/memwal` with auth, payment, retry, namespace policy, and operator-pool support.
- FHE × MemWal envelope (PRD-07) — Fhenix CoFHE encrypts before MemWalManual stores.
- MemWal-tier brain marketplace (PRD-08) — Move objects + frontend + paid query API + Phala TEE attestation + sovereignty proof.
- OpenX MCP gateway (PRD-09) — six MemWal tools layered with payment + KYA + auth-required-mode mirroring.
- Cognitive L1→L5 mapped to MemWal namespaces (PRD-10) — dual-write Postgres + MemWal.
- Operator pool + per-query billing (PRD-11) — pool of N delegate keys per seller, x402 paywall, on-chain revenue split.
- Go-to-market for Sui Overflow + Tatum hackathon + Substack (PRD-12).

### 3.2 Explicitly out of scope

- Modifying `memwal::account` Move contract — never.
- Forking `@mysten-incubation/memwal` — never (peer-dep only).
- Re-implementing Seal, Walrus blob upload, Red Stuff encoding, or pgvector indexing — never.
- Standard tier (Fhenix EVM) — untouched, all integration is in `tier === 'trustless'` Sui paths.
- Token launch, governance, or staking — out of scope for June 2026.
- Self-hosting our own MemWal relayer — Phase 2 (Day 90+); for now we use the hosted relayer.

## 4. Architecture overview

```
                 ┌──────────────────────────────────────────────────┐
                 │            OpenX Frontend (Next.js)              │
                 │  /marketplace?tier=memwal · /brain?backend=memwal│
                 │  /account/memwal/billing · useMemWalAdapter      │
                 └─────────────┬───────────────────────────┬────────┘
                               │                           │
              REST /v3/memory/*│                           │ MCP
                               ▼                           ▼
            ┌──────────────────────────────┐    ┌──────────────────────┐
            │     OpenX API (Express)      │    │  OpenX MCP Gateway   │
            │  paymentGate · kyaGate ·     │    │  (PRD-09)            │
            │  /v3/memory/{remember,recall,│◄───┤  6 tools layered     │
            │   analyze,restore,marketplace│    │  with auth+payment   │
            │   ,brain,fhe,operator,team}  │    └──────────────────────┘
            └──────────────────┬───────────┘
                               │
                  uses         ▼
            ┌──────────────────────────────┐    ┌──────────────────────┐
            │  @openx/memwal-adapter (TS)  │    │  Sui Move (additive) │
            │  (PRD-06)                    │    │  openx_memwal_       │
            │  ├ operator pool (PRD-11)    │    │    billing.move      │
            │  ├ FHE envelope (PRD-07)     │    │    marketplace.move  │
            │  ├ cognitive L1-L5 (PRD-10)  │    │    revenue_split.move│
            │  └ resilientCall + backoff   │    └──────────────────────┘
            └──────────────────┬───────────┘
                               │
                       (peer-dep)
                               ▼
                 ┌──────────────────────────────────────────────────┐
                 │   @mysten-incubation/memwal (UPSTREAM, untouched)│
                 │   ↓                                              │
                 │   MemWal Relayer (Rust + TS sidecar)             │
                 │   ↓                                              │
                 │   memwal::account on Sui · Seal · Walrus         │
                 └──────────────────────────────────────────────────┘
```

## 5. Eight workstreams + dependency graph

```
PRD-06 adapter ────────┬──── PRD-07 FHE envelope
                       ├──── PRD-08 marketplace ────┐
                       ├──── PRD-09 MCP gateway     │
                       ├──── PRD-10 cognitive L1-L5 │
                       └──── PRD-11 operator+billing┴── PRD-12 GTM
```

**Critical path:** 06 → (07, 08, 09, 10, 11 in parallel) → 12.

PRD-06 must ship first because every other PRD imports `@openx/memwal-adapter`.

## 6. 21-day delivery plan

### Week 1 (Days 1–7) — Foundation + critical hackathon ship

| Day | Deliverable | PRD | Output |
|---|---|---|---|
| D1 | `@openx/memwal-adapter` skeleton + types + auth | 06 | tsc green, smoke-memwal-adapter.ts pass |
| D2 | Adapter operator-pool + resilientCall wrap | 06, 11 | Round-robin pool tested |
| D3 | `/v3/memory/remember,recall,restore` routes + paymentGate hooks | 06 | curl smoke green |
| D4 | OpenX MCP gateway 6 tools | 09 | Cursor + Claude Desktop manual test |
| D5 | Marketplace Move modules + frontend `/marketplace?tier=memwal` | 08 | sui move test green, UI list render |
| D6 | Sui Overflow demo prep + Substack draft | 12 | demo.mp4 + post.md |
| D7 | **Tatum × Walrus hackathon submission (June 6 buffer day)** | 12 | submitted |

### Week 2 (Days 8–14) — Differentiation + paid path

| Day | Deliverable | PRD | Output |
|---|---|---|---|
| D8 | Cognitive L1–L5 dual-write to MemWal namespaces | 10 | smoke-cognitive-memwal.ts pass |
| D9 | `/v3/memory/brain/:id/query` paid path + Phala TEE attestation | 08 | First paid query lands $0.05 |
| D10 | Sovereignty-proof endpoint + memwal-marketplace seed | 08 | Public page renders |
| D11 | FHE × MemWal envelope spec + smoke | 07 | smoke-fhe-memwal-envelope.ts pass (gated `FHE_MEMWAL_ENABLE=false`) |
| D12 | Operator-pool billing + revenue-split.move | 11 | First seller gets paid 95% / OpenX 5% |
| D13 | Per-buyer rate limit + storage-quota tracking | 06, 11 | Rate-limit alert lands |
| D14 | Documentation + design refresh | 12 | docs/design refreshed |

### Week 3 (Days 15–21) — Sui Overflow polish

| Day | Deliverable | PRD | Output |
|---|---|---|---|
| D15 | E2E regression — `run-all-smokes.sh` + new MemWal smokes | 06–11 | CI green |
| D16 | Lighthouse customer onboard #1 (n-payment paid MCP) | 12 | First non-Pham seller |
| D17 | Lighthouse customer onboard #2 (Minebean BEAN-strategy) | 12 | Second seller |
| D18 | Substack post + Twitter thread + 7-min demo cut | 12 | Posted + queued |
| D19 | Sui Overflow demo dress rehearsal | 12 | Demo timing locked |
| D20 | Sui Overflow submission buffer day | 12 | All artifacts on chain |
| D21 | **Sui Overflow 2026 Walrus track final submission** | 12 | Submitted by deadline |

## 7. KPIs (verifiable, public)

| KPI | Target Day 30 | Target Day 60 | Target Day 90 |
|---|---|---|---|
| MemWal-tier brains live | 5 | 25 | 100 |
| Paid MemWal queries | 100 | 1,000 | 10,000 |
| Cumulative MemWal-query revenue (USDC) | $50 | $1,000 | $10,000 |
| Distinct sellers | 3 | 10 | 30 |
| Distinct buyers | 20 | 100 | 500 |
| MCP gateway connected agents | 10 | 50 | 200 |
| Sovereignty-proof endpoint hits | 0 | 100 | 1,000 |
| FHE × MemWal opt-ins (gated) | 0 | 5 | 25 |

All KPIs visible at `/v3/dashboard/stats` (already public, extended in PRD-12).

## 8. Risks + mitigations

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| MemWal relayer rate-limit blocks operator pool | Medium | High | Self-host relayer in Phase 2 (Day 90+); for June, use multi-account fanout |
| MemWal SDK breaking changes | Low | Medium | `compatibility()` check on every adapter init; lock to specific minor version |
| Walrus Red Stuff bug → blob loss | Low | High | `restore()` proves recoverability; OpenX never claims durability beyond Walrus |
| Sui Overflow judges don't grasp MemWal | Medium | High | Demo opens with: "MemWal launched 18 days ago; OpenX is the only commercial layer" |
| Tatum × Walrus hackathon June 6 too tight | High | Medium | PRD-12 Day 1–6 deliverables = MVP submission; Day 7+ deliverables = polish |
| FHE × MemWal envelope (PRD-07) blocks on CoFHE-Walrus interop | Medium | Medium | Gated behind `FHE_MEMWAL_ENABLE=false`; ship without it if blocked |
| Buyer pays but recall returns nothing | Medium | High | `paymentGate` only debits AFTER recall succeeds (idempotent on tx_hash) |
| Seller's MemWalAccount frozen mid-query | Low | Medium | Adapter detects 401 + `EAccountDeactivated`; refund buyer automatically |
| Operator-pool delegate key compromised | Low | High | Per-key rate limit (30pts/min, MemWal-enforced); OpenX rotates pool weekly |
| Phala TEE provider downtime | Low | Medium | Fallback to non-TEE recall with explicit `attestation: null` flag |

## 9. Non-functional requirements

- **Availability:** 99% for `/v3/memory/*` (excluding upstream MemWal outages)
- **Latency p50:** <500ms for recall (excluding MemWal relayer); <2s p99
- **Throughput:** sustain 50 paid queries/min across all sellers (operator pool)
- **Cost cap:** $30/mo Walrus storage per OpenX-operated seller, capped via storage quota alarm
- **Privacy:** plaintext only in Phala TEE for default tier; never in Postgres logs
- **Auditability:** every paid query has tx_hash, blob_id, recall_result_hash, attestation_hash in `memwal_paid_queries`
- **Reversibility:** every Move write is via additive contract; no upgrade hooks needed

## 10. Acceptance criteria (PRD-level)

A.C. 1 — `npm run build` green on 6 packages including new `@openx/memwal-adapter`.
A.C. 2 — `bash scripts/run-all-smokes.sh` green: existing smokes + 5 new MemWal smokes.
A.C. 3 — `curl POST /v3/memory/brain/<id>/query` with valid x402 voucher returns recall result + Phala attestation hash within 2s.
A.C. 4 — `curl GET /v3/memory/brain/<id>/sovereignty-proof` returns 200 with rebuildable proof even if OpenX Postgres is down.
A.C. 5 — Cursor + Claude Desktop both connect to OpenX MCP gateway and successfully `memwal_remember` + `memwal_recall` against a paid brain.
A.C. 6 — At least one non-Pham seller publishes a MemWal-backed brain and earns ≥ $1 USDC.
A.C. 7 — Standard tier (`tier === 'standard'`) regression tests still pass (G1–G5 isolation honored).
A.C. 8 — `FHE_MEMWAL_ENABLE=true` flag flips on the FHE × MemWal envelope; `FHE_MEMWAL_ENABLE=false` byte-identical to v3 baseline.

## 11. Pre-mortem — top 3 things most likely to go wrong

1. **MemWal relayer rate-limits OpenX before Day 30.** We hit `60 pts/min per account` because all our operator delegate keys live under the same account. **Mitigation:** the operator-pool design (PRD-11) puts delegates on *the seller's* account, not OpenX's account. Each seller has its own 60 pts/min budget. We must verify this multi-account fanout in PRD-11 acceptance test.
2. **Buyers don't trust OpenX as operator (operator pattern, PRD-11 default).** Mitigation: ship the *delegate-add pattern* upgrade as opt-in for enterprise customers. Visible toggle on `/account/memwal/billing` lets sellers force-buyer-as-delegate.
3. **`@mysten-incubation/memwal` API breaks before Day 21.** Mitigation: every adapter call wraps `compatibility()`; if we detect mismatch, the adapter throws a structured error that the API translates to 503 with `Retry-After`.

## 12. Cross-references

- 01–04 in this session for the why
- 06–11 in this session for the how (each)
- 12 in this session for the launch
- `docs/PROJECT_CONTEXT.md` for OpenX engineering snapshot
- `docs/prd/PRD-A.md` through `PRD-D.md` for v3 baseline
- `https://docs.wal.app/walrus-memory` for upstream API
- `https://github.com/MystenLabs/walrus` for upstream Walrus
- Prior session 2026-06-04 cognitive-memory-marketplace-on-sui for tri-marketplace lock
- Prior session 2026-06-01 tatum-walrus-memwal-prds for Walrus + MemWal compose v1

## 13. Sign-off checklist (when shipping to production)

- [ ] All 8 PRDs (05–12) acceptance-criteria met
- [ ] G1–G5 isolation guarantees verified by smoke tests
- [ ] At least 3 lighthouse customers onboarded
- [ ] Substack post live, Twitter thread published
- [ ] Sui Overflow submission complete with on-chain artifacts
- [ ] First $100 cumulative MemWal-query revenue
- [ ] Pre-mortem revisited; top 3 risks have post-mortem entries even if they didn't fire
