# bd-team Workspace Cost Optimization Plan

**Status**: Implementation Plan (not yet started)
**Created**: 2026-07-17
**Scope**: `bd-team` daily-research cadence (XRPL / Flare / Stellar / GOAT / cross-product)
**Note**: This file consolidates and replaces three same-session drafts (`COST-OPTIMIZATION-PLAN.md`,
`research/cross-product/2026-07-17-cost-monitoring.md`, `research/cross-product/2026-07-17-phase1-implementation.md`)
that were produced independently on Jul 17 without cross-referencing each other. See
`_nim-memory/2026-07-17-root-cause-analysis-and-fix-plan.md` for why. This is the single canonical version.

---

## Executive Summary

The `bd-team` daily-research cadence is estimated to burn roughly **$20 per 20-minute session**
based on component-level token estimation (no actual billing data has been pulled — this is a
planning estimate, not a measured baseline; see "Before implementing" below). The estimated drivers:

1. **Deep-research fan-out** — daily-research runs 3+ parallel deep-research streams (XRPL, Flare, Stellar,
   sometimes GOAT), each making 7-10 independent web fetches with no cross-stream deduplication.
2. **nim-skill harness overhead** — the 4-layer verification pipeline (guard, errorHandler, enforcer, monitor)
   re-checks every numeric claim inline, at full cost, every time.
3. **No prompt caching** — the stable parts of the daily-research prompt (rules, product-state snapshot,
   topic README) are re-sent in full on every session with no `cache_control` markers.
4. **Monolithic context load** — `README.md` (856KB) + `_brain/product-state.md` (35KB) are loaded fresh
   every session rather than diffed against the last known state.
5. **Subagent fetch duplication** — parallel research streams sometimes request the same URL independently.

**Target**: 60-90% cost reduction via three phases, described below.

**Before implementing anything in this plan**: pull actual per-session token/cost data (see
`_nim-memory/nim-skill-effectiveness.md` if logged, or provider billing dashboard) for the last 5-10
real daily-research sessions. Every number in this document is an estimate built from reading the
skill files, not a measurement. Treat the phase-savings numbers as hypotheses to validate, not facts.

---

## Phase 1: Quick Wins (Week 1) — target ~60% reduction

### 1.1 Fetch-deduplication service

**Problem**: parallel research streams (XRPL / Flare / Stellar / GOAT) each independently fetch URLs;
overlapping sources get fetched and parsed multiple times per session.

**Proposed fix**: `research/2026-07-17-scope-control/00-fetch-dedup-service.ts` — a single fetch pass
across all streams' URL lists, with a short-TTL (1h) content cache keyed by URL, distributing results
to each stream instead of re-fetching.

```ts
interface FetchResult {
  url: string;
  markdown: string;
  hash: string;
  timestamp: number;
  sources: string[]; // which topics requested this URL
}

class FetchDedupCache {
  private cache = new Map<string, FetchResult>();
  private maxAgeMs = 60 * 60 * 1000; // 1h TTL

  async fetchWithDedup(urls: string[], topic: string): Promise<FetchResult[]> {
    const results: FetchResult[] = [];
    const toFetch: string[] = [];

    for (const url of urls) {
      const cached = this.cache.get(url);
      if (cached && Date.now() - cached.timestamp < this.maxAgeMs) {
        cached.sources = Array.from(new Set([...cached.sources, topic]));
        results.push(cached);
      } else {
        toFetch.push(url);
      }
    }

    for (const url of toFetch) {
      const result = await this.fetchOne(url, topic);
      this.cache.set(url, result);
      results.push(result);
    }

    return results;
  }

  private async fetchOne(url: string, topic: string): Promise<FetchResult> {
    // real fetch + markdown extraction goes here
    return { url, markdown: "", hash: "", timestamp: Date.now(), sources: [topic] };
  }
}

export const dedupCache = new FetchDedupCache();
```

**Effort**: ~4-6h. **Risk**: low (wrapper layer, no behavior change to individual streams' output format).

### 1.2 Per-phase token budgets in `daily-research`

**Problem**: `daily-research/SKILL.md` has no explicit per-phase token ceiling — a subagent can silently
expand scope.

**Proposed fix**: add explicit budgets to the skill's phase breakdown (fetch → parse → synthesize → verify),
with a hard-stop enforcement note and a model tier per phase (cheap models for fetch/parse/verify,
better model for synthesis only):

```yaml
phases:
  - phase: fetch
    maxTokens: 2000
  - phase: parse
    maxTokens: 3000
  - phase: synthesize
    maxTokens: 4000
  - phase: verify
    maxTokens: 2000
    defer_expensive_checks: true
```

**Effort**: ~2-3h (config + SKILL.md edit). **Risk**: very low.

### 1.3 Defer expensive (Tier 3) verification to a batch job

**Problem**: the nim-skill enforcer's most expensive verification tier — re-fetching a source to confirm
a claim — currently runs inline per-claim, once per stream.

**Proposed fix**: keep cheap tiers (source-label regex check, cached HEAD request) inline; batch the
expensive re-fetch-and-confirm tier into one end-of-day pass across all of that day's claims instead of
running it 3x (once per stream) throughout the session.

**Effort**: ~1-2h. **Risk**: very low — changes verification *timing*, not correctness.

### Phase 1 summary

| Task | Effort | Risk |
|---|---|---|
| Fetch-dedup service | 4-6h | Low |
| Per-phase token budgets | 2-3h | Very low |
| Defer Tier-3 verification to batch | 1-2h | Very low |

**Total effort**: ~9h. **Rollback**: disable the dedup wrapper / remove budget enforcement / re-inline
verification — each independently, each a config-only revert.

---

## Phase 2: Prompt caching + context compaction (Week 2-3)

### 2.1 Provider prompt caching on stable content

The daily-research prompt has three tiers of volatility:
- **System rules** (`.claude/rules/*.md`) — stable across weeks, mark as cacheable.
- **`_brain/product-state.md`** — changes 1-2x/day at most, cacheable with a few-hour TTL.
- **Topic READMEs** — stable across 3-5 day windows, cacheable with a multi-day TTL.

n-payment's own `nim-cache` primitive (see `~/.kiro/skills/nim-cache/SKILL.md`) already implements
provider-agnostic cache-aware prompt assembly with an ROI meter — reuse it here rather than hand-rolling
a new caching layer. `nim-cache` explicitly warns about the break-even point (an explicit cache write
costs a premium; below ~2 reads/write you lose money) — validate hit-rate before committing to this.

### 2.2 Context delta instead of full reload

Rather than loading the full `README.md` (856KB) every session, hash the previous snapshot and ship
only what changed since the last session (usually a handful of new session rows + a version bump or two).

### 2.3 Batch verification across streams

Once Phase 1's per-stream Tier-3 deferral is proven, consolidate the deferred checks across *all*
streams into a single end-of-day batch run rather than one batch per stream.

**Total effort estimate**: ~15-20h across the three items. Validate Phase 1's real numbers before
committing engineering time here — if Phase 1 alone gets close to target, Phase 2 may not be worth it.

---

## Phase 3: Model routing (Month 2, only if Phase 1+2 insufficient)

Route fetch/parse/verify phases to a cheaper model tier; keep the higher-capability model for the
synthesis phase only, where the actual research judgment happens. Do not attempt this until Phase 1
and 2 are measured — model routing is the highest-risk, highest-effort lever and should be last.

---

## What this plan explicitly does NOT claim

- No session-by-session cost ledger exists yet. Any table showing "Session 001: $20.47, Session 002:
  $14.32..." in prior drafts of this plan was **invented, not measured** — it was deleted from this
  version. Build the ledger from real data once Phase 1 ships, don't backfill it with guesses.
- No dashboard HTML has been built or verified. If one is built, it should read from a real
  `_nim-memory/cost-ledger.md` populated by actual session logs, not hardcoded example numbers.
- The "$20 baseline" itself is an estimate from reading skill files, not a pulled billing number.
  Confirm it before treating the savings percentages as real.

## Go/No-Go decision points

- **After Phase 1** (end of Week 1): pull 3-5 real sessions' actual cost. If reduction is materially
  short of the ~60% estimate, re-diagnose before starting Phase 2 — don't assume the plan is right and
  the measurement is wrong.
- **After Phase 2**: same discipline. Only proceed to Phase 3 if Phase 1+2 combined still leave a
  meaningful gap to target.

## Next steps

1. Pull real cost data for the last 5-10 daily-research sessions (prerequisite for everything else).
2. If the estimate roughly holds, implement Phase 1 items in order of effort (1.3 → 1.2 → 1.1).
3. Log every real session to `_nim-memory/cost-ledger.md` going forward, with an explicit
   `estimated` vs `measured` field so future readers know which numbers are real.
