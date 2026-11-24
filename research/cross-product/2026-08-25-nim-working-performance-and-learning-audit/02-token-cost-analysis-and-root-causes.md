# 02 · Token Cost Analysis & Root Causes

## 1. Aggregate token savings

| Category | Tokens saved | Share |
|---|---|---|
| BD & primary research synthesis | 420,000 | 52.1% |
| PRD packages & architecture audits | 185,000 | 22.9% |
| Bug fixes & error recovery retries | 112,000 | 13.9% |
| Harness setup & gateway integrations | 89,365 | 11.1% |
| **Total logged** | **806,365** | 100% |

Additional unmeasured savings:
- **~6.5M tokens** avoided via 3-subagent Telegram chat extraction (56 HTML files × ~450KB)
- **~195K tokens** skipped via 142 verify-cache hits

---

## 2. Subprocess compaction efficiency (nim-logcompact)

| Original chars | Compacted | Reduction |
|---|---|---|
| 514,929 | 153,764 | 70% |
| 80,955 | 637 | **99%** |
| 25,986 | 2,237 | 91% |
| 16,242 | 506 | **97%** |
| 707,938 (43 runs) | 193,725 | 73% |

Average reduction: **88.4%** in errors-only mode.

---

## 3. The 18 high-cost sessions (30K–65K tokens each, Aug 21–25)

| Date | Primitives | Tokens | Activity |
|---|---|---|---|
| Aug 21 15:28 | nim-all (5 workspaces) | 45,000 | Cross-project deep learning |
| Aug 22 15:30 | nim-all (10 workspaces) | 65,000 | Multi-project audit |
| Aug 23 01:30 | nim-all | 32,000 | 0G Bridge Buildathon eval |
| Aug 23 01:36 | nim-all | 28,000 | 0G SDK + x402 memory upgrade |
| Aug 23 02:12 | nim-all | 35,000 | DoraHacks CTC eval |
| Aug 23 02:44 | nim-all | 42,000 | 5-layer memory architecture review |
| Aug 24 08:58 | nim-all | 45,000 | OpenX Portal reconciliation |
| Aug 24 09:03 | nim-all | 38,000 | Kiro agent registration root-cause |
| Aug 24 09:11 | nim-all | 52,000 | Agent experience feedback ship |
| Aug 24 09:20 | nim-all | 32,000 | End-to-end flow summary |
| Aug 24 13:56 | nim-all | 28,000 | AGY agent registration |
| Aug 24 14:03 | nim-all | 30,000 | Live heartbeat dispatch |
| Aug 24 15:01 | nim-all | 32,000 | Dream Cycle x402 challenge |
| Aug 24 15:09 | nim-all | 34,000 | Agent experience feedback doc |
| Aug 24 15:44 | nim-all | 45,000 | Cross-project performance audit |
| Aug 25 06:10 | nim-all | 45,000 | Dream Cycle trigger UI/UX |
| Aug 25 06:28 | nim-all | 52,000 | 0G Compute lesson management |
| Aug 25 14:54 | nim-all | 48,000 | Dream Cycle portal integration |

**Total for 18 sessions: ~728,000 tokens consumed** (while saving 806K — barely net-positive at fleet scale).

---

## 4. The 5 root causes of excessive token consumption

### Cause 1 — Cross-workspace analysis (30K–65K per session)

Each cross-workspace analysis ingests 250KB–850KB of `.nim/` artifacts. Even with logcompact (70–97% reduction), the remaining 30–50KB of distilled context plus multi-workspace grepping is inherently expensive.

**Fix:** Cap to 3 repos max per session; incremental-only mode (new entries since last audit timestamp).

### Cause 2 — Full-file context dumping (WR-04 violations)

Before nim-logcompact was consistently applied, raw file ingestion wasted millions of tokens:
- 56 Telegram HTML files × ~450KB = ~25M chars (~6–7M tokens potential)
- Saved by 3-subagent parallel extraction → under 100K tokens actual

**Fix:** Enforce WR-04 partial reads; always use subagents + logcompact for bulk data.

### Cause 3 — Repeated blocker debugging loops

The ESM/CJS crash class consumed 4 sequential crash-debug cycles over 6 days:

1. `@noble/hashes@2.2.0` via `@xrplf/isomorphic` (Aug 12)
2. `@scure/base@2.2.0` via `ripple-address-codec` (Aug 12, second round)
3. `@noble/curves@2.2.0` via `ripple-keypairs` (Aug 12, preemptive)
4. `@scure/bip39` via `xrpl.Wallet` (Aug 17, predicted-then-confirmed)

Each cycle needed fresh context ingestion of the same dependency tree.

**Fix:** nim-lessons pattern matching (already caught #4 on pattern recognition). Extend with dependency-tree cache.

### Cause 4 — PRD-as-reality conflation

Agents created PRDs and treated existence as implementation evidence:
- 4 separate sessions failed to verify live deployments (no `GET /version` endpoint)
- Each verification attempt consumed another full context reload

**Fix:** `GET /version` endpoint on all deployments; SOP-03 delivery gate (WR-07).

### Cause 5 — Liventy admin-tool specific complexity

| Issue | Token cost | Root cause |
|---|---|---|
| Tempo org-wide leak investigation | ~15K | Purging 5,741 stale records |
| Multi-tenant Flyway debugging | ~10K | `lihel` vs `libms` schema confusion |
| Delta vs full sync re-investigation | ~8K | Precision fix didn't propagate |
| Stale Java process false debugging | ~5K | No hot-swap like React HMR |
| Credential grep trap | ~3K | `grep -vi` filtered variable names too |

---

## 5. Token cost reduction targets

| Lever | Current | Target | Method |
|---|---|---|---|
| Cross-workspace analysis | 45K/session | 20K/session | Cap 3 repos + incremental-only |
| Admin-tool debugging | 25K/session | 10K/session | logcompact + journey smoke gates |
| PRD verification loops | 4 sessions/blocker | 1 session/blocker | `GET /version` + SOP-03 |
| Repeated mistake rework | 112K total | <30K total | Global lessons sync |
