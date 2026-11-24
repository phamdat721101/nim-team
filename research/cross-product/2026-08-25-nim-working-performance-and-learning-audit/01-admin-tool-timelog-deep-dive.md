# 01 · Admin-Tool Timelog Deep Dive

## 1. Architecture

```
Jira Cloud (REST v3, token pagination)
    ↓
licus-admin-backend (Java 21, Spring Boot 3.5)
    ↓  Flyway migrations, tenant-scoped (libms_timelog schema)
PostgreSQL (time_entry, ticket_approval, sprint, tempo_sync_run)
    ↑
licus-admin-frontend (React 19, TypeScript, Tailwind CSS, Vite)
```

### Core components

| Component | Implementation | Status |
|---|---|---|
| Jira REST v3 Search | Token-based pagination (`nextPageToken`/`isLast`); `startAt` forbidden (HTTP 400) | ✅ Working |
| Tempo Worklog Sync | Delta sync via `metadata.next` cursor; hourly scheduler (`TimelogSyncScheduler`) | ⚠ Delta-only trap |
| Sprint Sync | Agile board 178 sprints (LIBMS Sprint 27–30) with dates/status | ✅ Working |
| Consumed Hours | `SUM(hours_spent)` from `time_entry` with `work_date` range filter | ✅ Working |
| Pending Forecast | `GREATEST(0, estimated_hours - COALESCE(spent, 0))` across active sprint | ✅ Working |
| Approvals API | `ticket_approval` with issue-type normalization, pending-first prioritization | ⚠ Enum dead-code |
| Range Dashboard | `?from=&to=` / `YYYY-MM` month selector (replaced hardcoded month) | ✅ Recent |
| ⚡ Sync Delta Button | 1-click incremental sync via options popover | ✅ Working |

### Multi-tenant safety

`TimelogSyncScheduler.syncHourly()` wraps in `RoutingDataSourceContext.set("LIBMS")` with `finally { clear(); }` — prevents cross-tenant writes into `LIHEL`.

### Tempo Cloud tenant-scoping

Tempo Cloud returns **organization-wide** worklogs. Strict label filtering (`labels in ('libms')`) across issue, parent labels, and issue components (`libms_security`, `libms_accounting`, `libms_core`, `libms_portal`, `libms_payment`, `libms_claim_flow`) was added after purging 5,741 stale non-tenant records, narrowing to 187 tenant worklogs (149.07h → 112.63h on strict enforcement).

---

## 2. The 6 Static UI → Real-Data Gaps

### Gap 1 — `MonthChart.tsx` mock data presentation

- **Symptom:** 3 hardcoded mock months ("June 2026", "July 2026") rendered alongside 1 real row — all presented as live
- **Root cause:** No verify gate checked whether chart data came from API vs inline constants
- **Fix:** Relabeled mock rows `(illustrative)`; created ticket T11 for backend multi-period endpoint

### Gap 2 — `ApprovalsPanel.tsx` hardcoded month filter

- **Symptom:** `if (selectedMonth === '2026-08') { ... }` anti-pattern
- **Root cause:** Developer hardcoded a date during initial development, never parameterized
- **Downstream:** `monthSprintKeywords` with no fallback silently dropped non-matching sprint tickets

### Gap 3 — Work-type ratio chart dead code

- **Symptom:** Frontend Bug-exclusion filter (`issueType === 'bug'`) was dead code
- **Root cause:** Backend `normalizeIssueType()` folded anything not `story`/`change` into `'task'` — `'bug'` was never emitted
- **WR-02 violation:** No cross-layer grep between backend enum normalization and frontend enum branching

### Gap 4 — First-load concurrency race condition

- **Symptom:** Infinite spinner on unauthenticated cold-start
- **Root cause:** 3 concurrent React Query hooks (`useTimelogDashboard`, `useTimelogSprints`, `useTimelogSyncStatus`) triggered 3 simultaneous 401s. Only 1 won the `isAutoLoggingIn` lock; others failed silently and were dropped (`isLoading || !dashboard` without checking `isError`)
- **Fix:** Subscriber queue pattern (`isRefreshing`, `subscribeTokenRefresh`, `onRefreshed`) in `timelog.api.ts`

### Gap 5 — Pagination cap invisibility

- **Symptom:** Rejected ticket `LIII-10458` completely invisible in all UI tabs
- **Root cause:** Backend `findAllWithPagination` capped at 200/500 rows. After backlog seeding grew to 1000+, client-side filtering ran *after* the truncated server fetch — no `hasMore` indicator

### Gap 6 — 118.87h vs 118.88h consumed-hours discrepancy

- **Symptom:** Jira showed 118.87h; DB showed 118.88h
- **Root cause:** `JiraApiClient.java:239` raw-seconds-to-double conversion + Flyway `V7`'s `NUMERIC(6,2)` precision on `hours_spent`
- **Why it persisted:** Delta sync only fetched 2 changed worklogs (`records_imported=2`); historical rows kept old precision. Full-range re-sync required.

---

## 3. Systemic root cause — "Component Isolation Illusion"

The pattern across all 6 gaps is identical:

> **Unit tests and component-level testing confirmed each piece worked in isolation, while end-to-end user journeys were broken.** TypeScript compilation (`npx tsc --noEmit`) returns 0 errors — type safety cannot catch semantic UI disconnects.

The same pattern appeared across other products:

| Product | Manifestation |
|---|---|
| OpenX Portal | 0/7 main page routes mounted `CreditCostEstimate`/`TopUpModal` despite clean isolation tests |
| OpenX Agent Discovery | `portalContext.tsx` polled 3 hardcoded `MOCK_AGENTS` UUIDs; real CLI agents invisible |
| HyperMove Transport | Gateway unit tests mocked HTTP `Headers` directly; live transport dropped payment headers |
| OpenX Top-Up | `AppShell.tsx` replaced 1-click modal with `<Link>` to `/studio/wallet` — no intent param passed, 2-click regression, `tsc` 0 errors |
