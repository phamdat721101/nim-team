# Implementation tasks — 48 bite-sized tasks + Sep 1-30 sprint calendar

**Sprint window**: Sep 1 (Mon) - Sep 30 (Wed) 2026
**Duration**: 30 days · 20 working days + 4 rest days + 6 buffer days
**Total effort**: 85h Pham time = ~2.8h/day average within 60h/week cap
**Ship gate**: Sep 30 (Wed) at 17:00 UTC

## Day-by-day sprint calendar

### Week 1 (Sep 1-7): PRD-HM1 core

| Day | Date | Focus | Tasks | Hours |
|---|---|---|---|---|
| Mon | Sep 1 | Sprint kickoff + HM1.1 design | T-001 to T-003 | 4h |
| Tue | Sep 2 | HM1.2 wrapMcpServer core impl | T-004 to T-005 | 4h |
| Wed | Sep 3 | HM1.2 continued + T-006 | T-006 | 3h |
| Thu | Sep 4 | HM1.3 wrapAgentEndpoint | T-007 to T-008 | 4h |
| Fri | Sep 5 | HM1.4 /api/errors endpoint | T-009 to T-010 | 4h |
| Sat | Sep 6 | HM1.5 sentryForward + light work | T-011 | 2h |
| Sun | Sep 7 | 🛌 Mandatory rest per bd-team v2 | — | 0h |

**Week 1 total**: 21h

### Week 2 (Sep 8-14): PRD-HM1 wrap + PRD-HM2 start

| Day | Date | Focus | Tasks | Hours |
|---|---|---|---|---|
| Mon | Sep 8 | HM1.6 instrument endpoints | T-012 | 3h |
| Tue | Sep 9 | HM1.7 tests + docs + PRD-HM1 ship review | T-013 to T-014 | 4h |
| Wed | Sep 10 | HM1 STAGING SHIP + HM2.1 policy design | T-015 | 3h |
| Thu | Sep 11 | HM2.2 costTracker impl | T-016 to T-017 | 4h |
| Fri | Sep 12 | HM2.3 circuitBreaker | T-018 to T-019 | 3h |
| Sat | Sep 13 | HM2.4 telemetryResilience | T-020 | 3h |
| Sun | Sep 14 | 🛌 Mandatory rest | — | 0h |

**Week 2 total**: 20h · **HM1 ships to staging Wed Sep 10**

### Week 3 (Sep 15-21): PRD-HM2 wrap + PRD-HM3

| Day | Date | Focus | Tasks | Hours |
|---|---|---|---|---|
| Mon | Sep 15 | HM2.5 middleware + HM2.6 tests | T-021 to T-023 | 4h |
| Tue | Sep 16 | HM2 STAGING SHIP + HM3.1 dashboard design | T-024 | 3h |
| Wed | Sep 17 | HM3.2 ErrorsSection | T-025 to T-026 | 4h |
| Thu | Sep 18 | HM3.3 PoliciesSection | T-027 | 3h |
| Fri | Sep 19 | HM3.4 MetricsSection + charts | T-028 to T-029 | 4h |
| Sat | Sep 20 | HM3.5 WebSocket streams | T-030 | 2h |
| Sun | Sep 21 | 🛌 Mandatory rest | — | 0h |

**Week 3 total**: 20h · **HM2 ships to staging Tue Sep 16**

### Week 4 (Sep 22-28): PRD-HM4 + HM3 wrap

| Day | Date | Focus | Tasks | Hours |
|---|---|---|---|---|
| Mon | Sep 22 | HM3.6 hypermove-debugger skill + HM4.1 design | T-031 to T-032 | 4h |
| Tue | Sep 23 | HM4.2 eventSigning | T-033 to T-034 | 4h |
| Wed | Sep 24 | HM4.3 senderAttestation | T-035 to T-036 | 3h |
| Thu | Sep 25 | HM4.4 contentSanitization | T-037 | 2h |
| Fri | Sep 26 | HM4.5 promptInjection | T-038 to T-039 | 3h |
| Sat | Sep 27 | HM4.6 rateLimiter + HM4.7 isolation | T-040 to T-042 | 3h |
| Sun | Sep 28 | 🛌 Mandatory rest | — | 0h |

**Week 4 total**: 19h · **HM3 ships Mon Sep 22 + HM4 ships to staging Sat Sep 27**

### Week 5 (Sep 29-30): Wrap + PRD-HM5

| Day | Date | Focus | Tasks | Hours |
|---|---|---|---|---|
| Mon | Sep 29 | HM5.1-5.4 iOS roadmap design | T-043 to T-046 | 4h |
| Tue | Sep 30 | HM5.5 Substack #19 + HM5.6 publish + ALL SHIP GATE | T-047 to T-048 | 1h |

**Week 5 total**: 5h · **HM4 + HM5 ship Sep 29-30 + ALL FLAGS FLIP Wed Sep 30 17:00 UTC**

**Grand total**: 21 + 20 + 20 + 19 + 5 = **85h · 30 days · avg 2.8h/day**

## 48 bite-sized tasks (T-001 → T-048)

### PRD-HM1 tasks (T-001 to T-014, 14 tasks)

| # | Task | Files | Effort | Deps |
|---|---|---|---|---|
| T-001 | Sprint kickoff — repo branch + feature flag setup | `.env.example`, `next.config.mjs` | 1h | — |
| T-002 | HM1.1: Design `wrapMcpServer` interface | `src/lib/observability/types.ts` | 1.5h | T-001 |
| T-003 | HM1.1: Define event schema (Zod) | `src/lib/observability/types.ts` | 1.5h | T-002 |
| T-004 | HM1.2: Impl `wrapMcpServer` core | `src/lib/observability/wrapMcpServer.ts` | 3h | T-003 |
| T-005 | HM1.2: MCP tool interception + error propagation | `src/lib/observability/wrapMcpServer.ts` | 2h | T-004 |
| T-006 | HM1.2: Sentry-forward integration | `src/lib/observability/sentryForward.ts` | 3h | T-005 |
| T-007 | HM1.3: Impl `wrapAgentEndpoint` | `src/lib/observability/wrapAgentEndpoint.ts` | 2h | T-004 |
| T-008 | HM1.3: HTTP context capture | `src/lib/observability/wrapAgentEndpoint.ts` | 2h | T-007 |
| T-009 | HM1.4: Postgres schema for events + migration | `src/lib/db.ts` migration | 2h | T-005 |
| T-010 | HM1.4: `/api/errors` collection endpoint | `src/app/api/errors/route.ts` | 2h | T-009 |
| T-011 | HM1.5: `sentryForward` optional module | `src/lib/observability/sentryForward.ts` | 2h | T-006 |
| T-012 | HM1.6: Instrument existing hypermove.dev endpoints | `src/app/api/mcp/route.ts`, `src/app/api/paid-endpoint/route.ts` | 3h | T-011 |
| T-013 | HM1.7: Tests | `tests/observability-*.test.ts` | 2h | T-012 |
| T-014 | HM1.7: Docs | `docs/observability.md`, `README.md` | 1h | T-013 |

**HM1 subtotal**: 28h → actual ~24h with parallel work

### PRD-HM2 tasks (T-015 to T-023, 9 tasks)

| # | Task | Files | Effort | Deps |
|---|---|---|---|---|
| T-015 | HM2.1: Design policy engine extension | `src/lib/sentinel/policies.ts` (interface) | 2h | T-014 |
| T-016 | HM2.2: Impl `costTracker` (in-memory + persistence) | `src/lib/sentinel/costTracker.ts` | 2h | T-015 |
| T-017 | HM2.2: Postgres schema for cost tracking | Migration | 2h | T-016 |
| T-018 | HM2.3: Impl `circuitBreaker` (in-memory) | `src/lib/sentinel/circuitBreaker.ts` | 2h | T-016 |
| T-019 | HM2.3: Circuit breaker state persistence + event log | `src/lib/sentinel/circuitBreaker.ts` | 1h | T-018 |
| T-020 | HM2.4: Impl `telemetryResilience` (non-blocking) | `src/lib/sentinel/telemetryResilience.ts` | 3h | T-017 |
| T-021 | HM2.5: Next.js middleware wrapper | `src/lib/sentinel/middleware.ts` | 3h | T-018-T-020 |
| T-022 | HM2.5: `createSentinel()` public API | `src/lib/sentinel/index.ts` | 1h | T-021 |
| T-023 | HM2.6: Tests + integrate with hypermove.dev endpoints | `tests/sentinel-*.test.ts` | 2h | T-022 |

**HM2 subtotal**: 18h

### PRD-HM3 tasks (T-024 to T-031, 8 tasks)

| # | Task | Files | Effort | Deps |
|---|---|---|---|---|
| T-024 | HM3.1: Dashboard layout design (wireframe) | Design doc | 1h | T-023 |
| T-025 | HM3.2: Impl ErrorsSection UI | `src/app/portal/telemetry/ErrorsSection.tsx` | 2h | T-024 |
| T-026 | HM3.2: Drill-down modal (stack trace + context) | `src/app/portal/telemetry/ErrorsSection.tsx` | 1h | T-025 |
| T-027 | HM3.3: Impl PoliciesSection | `src/app/portal/telemetry/PoliciesSection.tsx` | 2h | T-024 |
| T-028 | HM3.4: Impl MetricsSection with recharts | `src/app/portal/telemetry/MetricsSection.tsx` | 2h | T-024 |
| T-029 | HM3.4: Latency + settlement time charts | `src/app/portal/telemetry/MetricsSection.tsx` | 2h | T-028 |
| T-030 | HM3.5: WebSocket streams | `src/lib/telemetry/*.ts` | 2h | T-025-T-029 |
| T-031 | HM3.6: `hypermove-debugger` Anthropic Skill (companion) | `@hypermove/debugger` npm package + MIT-licensed GitHub repo | 1h | T-030 |

**HM3 subtotal**: 13h → actual ~12h with parallel work

### PRD-HM4 tasks (T-032 to T-042, 11 tasks)

| # | Task | Files | Effort | Deps |
|---|---|---|---|---|
| T-032 | HM4.1: Design event-signing scheme (ed25519) | Design doc + key management design | 2h | — |
| T-033 | HM4.2: Impl ed25519 signature verification | `src/lib/security/eventSigning.ts` | 2h | T-032 |
| T-034 | HM4.2: Key management via env vars + Postgres | `src/lib/security/eventSigning.ts` | 1h | T-033 |
| T-035 | HM4.3: Impl sender-attestation via n-payment ERC-8004 | `src/lib/security/senderAttestation.ts` | 2h | T-033 |
| T-036 | HM4.3: KYA cross-check with n-payment client | `src/lib/security/senderAttestation.ts` | 1h | T-035 |
| T-037 | HM4.4: Impl content-sanitization (Zod schemas) | `src/lib/security/contentSanitization.ts` | 2h | T-032 |
| T-038 | HM4.5: Impl prompt-injection detector | `src/lib/security/promptInjection.ts` | 2h | T-032 |
| T-039 | HM4.5: LLM-based scanner (Bedrock Claude) | `src/lib/security/promptInjection.ts` | 1h | T-038 |
| T-040 | HM4.6: Impl rate-limiter (Redis) | `src/lib/security/rateLimiter.ts` | 2h | T-032 |
| T-041 | HM4.7: Per-agent isolation | `src/lib/security/isolation.ts` | 1h | T-032 |
| T-042 | HM4: Combine 6 defenses in middleware + tests | `src/lib/security/middleware.ts`, `tests/security-*.test.ts` | 1h | T-033-T-041 |

**HM4 subtotal**: 17h → actual ~16h with parallel work

### PRD-HM5 tasks (T-043 to T-048, 6 tasks)

| # | Task | Files | Effort | Deps |
|---|---|---|---|---|
| T-043 | HM5.1: Draft HM6 Storage design sketch | `docs/ios-roadmap/HM6-storage.md` | 3h | — |
| T-044 | HM5.2: Draft HM7 Push Notifications design sketch | `docs/ios-roadmap/HM7-notifications.md` | 3h | — |
| T-045 | HM5.3: Draft HM8 Runtime v2 design sketch | `docs/ios-roadmap/HM8-runtime-v2.md` | 3h | — |
| T-046 | HM5.4: Draft HM9 Update Manager design sketch | `docs/ios-roadmap/HM9-update-manager.md` | 2h | — |
| T-047 | HM5.5: Draft Substack #19 roadmap post | Substack draft | 3h | T-043-T-046 |
| T-048 | HM5.6: Publish roadmap on hypermove.dev/roadmap + ALL SHIP GATE | `src/app/roadmap/page.tsx` | 1h | T-047 |

**HM5 subtotal**: 15h

## Sub-PRD dependencies

```
HM1 (Sep 1-14) ─────┐
                    ├───▶ HM2 (Sep 8-16)
                    │         │
                    │         ├───▶ HM3 (Sep 15-22)
                    │         │
                    │         └───▶ HM4 (Sep 22-28)
                    │                   │
                    └───────────────────┴───▶ HM5 (Sep 29-30) ─▶ SHIP GATE Sep 30
```

**Critical path**: HM1 → HM2 → HM3/HM4 (parallel) → HM5 → ship

## Ship gates

### Mid-sprint gate: Fri Sep 12

**3-of-4 must pass**:
1. ✅ HM1 shipped to staging (`FEATURE_HYPERMOVE_ERROR_HANDLER=true`)
2. ✅ HM2 core primitives implemented (`createSentinel` API stable)
3. ✅ HM3 dashboard layout wireframe complete
4. ✅ HM4 event-signing design finalized

**If fewer than 3**: freeze HM4 + HM5; extend HM1/HM2 sprint by 3 days.

### Final ship gate: Wed Sep 30 17:00 UTC

**5-of-7 must pass** (per Master PRD):
1. ✅ PRD-HM1 error-handler-layer deployed to staging + smoke test green
2. ✅ PRD-HM2 sentinel policies enforced in production
3. ✅ PRD-HM3 dashboard `/portal/telemetry` live with 3 sections
4. ✅ PRD-HM4 agentjacking defense — all 6 defenses in production
5. ✅ PRD-HM5 iOS roadmap PRD published + Substack #19 draft ready
6. ✅ 3+ enterprise buyer conversations initiated with observability layer as anchor
7. ✅ `hypermove-debugger` Anthropic Skill submitted to skillsmp.com + Anthropic Skills Catalog PR

**All 7 pass**: PRODUCTION FLIP on Thu Oct 1. Master flag `FEATURE_HYPERMOVE_V2=true`.

**5-6 pass**: PARTIAL PRODUCTION FLIP — flip individual sub-flags for shipped PRDs; defer failed PRDs to Oct 1-7 buffer week.

**≤4 pass**: FREEZE + retro. Publish 1-page retro. Re-scope Sprint HM v2.1 Oct 6-31.

## Rollback contract

Every change behind feature flags. Byte-identical rollback in <30 seconds:

```bash
# Full rollback
export FEATURE_HYPERMOVE_V2=false

# Selective rollback (e.g., only agentjacking defense breaks)
export FEATURE_HYPERMOVE_AGENTJACKING_DEFENSE=false
```

## Cross-product sync points

**Aug 24** — Bootcamp Stage 2 → AI Builder Grants graduation window (GOAT cohort integration ready for HyperMove v2)

**Aug 29** — OpenX PRD-U OAP v2 production flip (typed context envelope ready)

**Aug 30** — HyperMove Sprint 1 launches (Sprint 1 hero refresh + Mode B hosted-proxy)

**Sep 1** — HyperMove v2.0 sprint kickoff (this session)

**Sep 22** — Confidential Tokens audit gate check (blocking PRD-HM4 if unresolved by this date)

**Oct 1** — Production flip (contingent on Sep 30 ship gate 5-of-7 pass)

**Nov 1** — Enterprise pricing tier launch ($99-499/mo Enterprise plan)

## Q3-Q4 pipeline impact (post-ship)

- Nov 2026: enterprise pricing tier launch = 20-50 target buyers @ $200-500/mo avg = **$4-25K MRR floor by Dec 31 2026**
- Q4 2026 unified workspace pipeline: **+$25-40K weighted marginal EV**
- Sentry-parallel positioning: differentiates from Coinbase Base MCP + Ripple XRPL AI Starter Kit + Stripe MPP + Manifest + Cloudflare Monetization Gateway
- Enterprise-buyer acquisition velocity: 3-5 conversations initiated in Sep-Oct 2026; 1-3 pilot signed by Dec 31 2026

## Locked one-liner

*"HyperMove v2.0 Platform Layer sprint Sep 1-30 = 5 sub-PRDs (HM1-HM5) + 48 bite-sized tasks + 85h Pham time distributed across 4 weeks. Critical path: HM1 error-handler (Sep 1-14) → HM2 sentinel (Sep 8-16 parallel) → HM3 dashboard + HM4 agentjacking defense (Sep 15-28 parallel) → HM5 iOS roadmap + Substack #19 (Sep 29-30 wrap). Mid-sprint gate Fri Sep 12 = 3-of-4 must pass; Final ship gate Wed Sep 30 17:00 UTC = 5-of-7 must pass. Rollback contract: master flag `FEATURE_HYPERMOVE_V2=false` + 5 cascading sub-flags. Enterprise pricing tier launches Nov 2026 post-ship. Q4 pipeline delta +$25-40K weighted marginal EV. Sentry-parallel positioning differentiates from Coinbase Base MCP + Ripple XRPL AI Starter Kit + Stripe MPP + Manifest + Cloudflare Monetization Gateway."*
