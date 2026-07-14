# 10 — PRD: Cognitive memory L1→L5 backed by MemWal namespaces

> **Owner:** Pham · **Priority:** P1 · **Build days:** 3
> **Lives in:** `packages/sdk/src/cognitive/` (extend) + `packages/api/src/services/cognitiveMemoryService.ts` (dual-write)
> **Depends on:** 06 (adapter), 08 (marketplace) · **Frames:** 6, 11
> **Use cases delivered:** #5 (L1→L5 namespaces), #9 (reflective sale)

## 1. Problem

OpenX already has L1 episodic / L2 semantic / L3 long-term + new L4 workflow / L5 reflective in `packages/sdk/src/cognitive/`. They live in **Postgres only** — not portable, not sellable as MemWal-backed brains, and not durable beyond the OpenX backend's database.

## 2. Goal

Map each cognitive level to a deterministic MemWal namespace convention. Dual-write all cognitive entries to both Postgres (fast read cache) and MemWal (portable durable store). Restore from MemWal when Postgres is wiped or migrated. Expose each level as a separately-priceable `MemWalBrain` in the marketplace (PRD-08).

## 3. What we do NOT build

- A new vector index in OpenX — pgvector lives inside MemWal relayer, we don't reproduce it.
- New cognitive types — extend existing `cognitive/types.ts`.
- A new consolidator — extend existing `cognitive/consolidator.ts`.
- Promotion-trigger changes — keep existing thresholds (≥3 distinct procedureKeys, ≥3 success + ≥1 fail + |corr|>0.7).

## 4. Namespace convention

| Level | MemWal namespace pattern | Suggested marketplace price | Retention |
|---|---|---|---|
| L1 episodic (recent session) | `cog-l1-<brainId>-<sessionId>` | $0.005/query | 7 days (then promotion candidate to L2 or expiry) |
| L2 semantic | `cog-l2-<brainId>` | $0.01/query | 90 days unused → demote |
| L3 long-term | `cog-l3-<brainId>` | $0.05/query | permanent |
| L4 workflow | `cog-l4-<brainId>` | $0.50/exec | permanent (procedural IP) |
| L5 reflective | `cog-l5-<brainId>` | $5.00/license | permanent (highest ASP) |

**Rule:** the brainId is a stable Sui object id (or EVM contract address for v2 brains). The namespace is computable from `brainId` alone — no DB lookup required for MemWal `restore`.

## 5. Dual-write strategy

```
┌──────────────────────────────────────┐
│  cognitiveMemoryService.write(level, │
│    brainId, text, ...)               │
└──────────┬───────────────────────────┘
           │
           ├──▶ Postgres INSERT (existing path)
           │     idx (brainId, level, created_at)
           │
           └──▶ OpenXMemWalAdapter.remember(text,
                  namespace=cogNamespace(level, brainId))
                  ─→ async (BullMQ job)
                  ─→ MemWal blob_id stored back
                       in Postgres row for reconciliation
```

Reads check Postgres-cache first; on miss or `?source=memwal`, fall through to `OpenXMemWalAdapter.recall(namespace=...)`.

### 5.1 Eventual consistency window

MemWal write is async (typical 5–15s for embed + Seal + upload). During that window, reads only see the Postgres row. Postgres row carries `memwal_status: pending|confirmed|failed` plus `memwal_blob_id` after confirmation.

### 5.2 Failure modes

| Postgres write OK + MemWal write fails | Background retry (BullMQ); after 5 failures, raise alert + flag row `memwal_status=failed`; reads still work |
| Postgres write fails | Reject the API request; user retries; no MemWal write happens |
| MemWal restore needed | `POST /v3/memory/cognitive/restore?brainId=<id>&level=<n>` → calls `MemWal.restore` for that namespace, repopulates Postgres |

## 6. Code changes

### 6.1 `packages/sdk/src/cognitive/namespaces.ts` (NEW)

```ts
export type CognitiveLevel = 1 | 2 | 3 | 4 | 5

export function cogNamespace(level: CognitiveLevel, brainId: string, sessionId?: string): string {
  if (level === 1) {
    if (!sessionId) throw new Error('L1 requires sessionId')
    return `cog-l1-${brainId}-${sessionId}`
  }
  return `cog-l${level}-${brainId}`
}

export function parseCogNamespace(ns: string): { level: CognitiveLevel; brainId: string; sessionId?: string } | null {
  const m = /^cog-l([1-5])-(.+?)(?:-(.+))?$/.exec(ns)
  if (!m) return null
  const level = Number(m[1]) as CognitiveLevel
  const brainId = m[2]
  const sessionId = m[3]
  if (level === 1 && !sessionId) return null
  return { level, brainId, sessionId }
}
```

### 6.2 `packages/api/src/services/cognitiveMemoryService.ts` (extend)

- Inject `OpenXMemWalAdapter` (PRD-06) optionally.
- After every Postgres write, enqueue a BullMQ job `memwal-cognitive-write` with `{ level, brainId, sessionId, text, postgresRowId }`.
- Worker (`packages/worker/`) handles the job: calls `adapter.remember(text, cogNamespace(...))`, updates the Postgres row with `memwal_blob_id` + `memwal_status='confirmed'` on success.

### 6.3 Migration `015_cognitive_memwal_columns.sql`

```sql
ALTER TABLE cognitive_memory_l1 ADD COLUMN memwal_blob_id VARCHAR(128);
ALTER TABLE cognitive_memory_l1 ADD COLUMN memwal_status VARCHAR(16) DEFAULT 'pending';
-- repeat for l2, l3, l4 (workflows), l5 (reflective_traces)
CREATE INDEX idx_cog_l1_memwal_status ON cognitive_memory_l1(memwal_status) WHERE memwal_status = 'pending';
```

### 6.4 New API routes (`packages/api/src/routes/v3.ts`)

| Route | Auth | Purpose |
|---|---|---|
| `POST /v3/memory/cognitive/restore` | wallet (brain owner) | Trigger MemWal restore + reconciliation for a (brainId, level) pair |
| `GET /v3/memory/cognitive/status?brainId=<id>` | wallet (brain owner) | Returns counts: postgres rows, memwal blobs, pending writes |
| `POST /v3/memory/cognitive/promote` | wallet (brain owner) | Force-trigger consolidator (existing); now also consolidates MemWal restore lag |

## 7. Marketplace integration (extends PRD-08)

When publishing a cognitive-backed brain, the publish wizard:
1. Asks: "What level are you publishing?" (1–5)
2. Computes `namespace = cogNamespace(level, brainId)`
3. Calls `publish_brain` Move entry with that namespace + suggested price (see §4 table)
4. Sets `cognitive_level` field on the `MemWalBrain` Move object

The marketplace UI shows level badges:
- L1 = blue chip "session memory"
- L2 = green chip "knowledge"
- L3 = purple chip "long-term"
- L4 = gold chip "workflow"
- L5 = red chip "reflective"

## 8. Smoke test — `scripts/smoke-cognitive-memwal.ts`

1. `cogNamespace(3, 'brain-abc')` → `'cog-l3-brain-abc'`.
2. `cogNamespace(1, 'brain-abc', 'session-xyz')` → `'cog-l1-brain-abc-session-xyz'`.
3. `parseCogNamespace('cog-l5-foo')` → `{ level: 5, brainId: 'foo' }`.
4. `parseCogNamespace('cog-l1-foo')` → `null` (L1 requires sessionId).
5. cognitiveMemoryService.write(3, brainId, 'fact') → Postgres row inserted, BullMQ job enqueued.
6. Worker processes job → MemWal `remember` succeeds → Postgres row updated with `memwal_blob_id`, status='confirmed'.
7. Killing Postgres + calling `cognitive/restore` → repopulates from MemWal `restore`.
8. Promotion: 3 L3 entries → consolidator emits L4 candidate → published to MemWal namespace `cog-l4-<brainId>`.
9. Marketplace publish at L5 → `MemWalBrain.cognitive_level === 5` on chain.
10. Reading from `?source=memwal` bypasses Postgres cache.

## 9. Acceptance criteria

A.C. 1 — `npm run smoke:cognitive-l4-l5` (existing) + `npm run smoke:cognitive-memwal` (new) both green.
A.C. 2 — All 5 levels round-trip: write → confirm in MemWal → restore → read with byte-identical content.
A.C. 3 — Marketplace publish flow auto-fills namespace + price defaults based on level selection.
A.C. 4 — `memwal_status='confirmed'` rate ≥ 99% within 60 seconds of write under normal load.
A.C. 5 — `cogNamespace` is the single source of truth — no string-formatting elsewhere.
A.C. 6 — Tier-guard (G3) holds: Standard-tier (Fhenix) brains can opt out of MemWal mirroring without breaking cognitive flow.
A.C. 7 — Seller can list two brains for one cognitive store (e.g. L3 at $0.05 + L4 at $0.50) — they're separate `MemWalBrain` objects with different namespaces.
A.C. 8 — Reflective L5 brains include the derived rules in `description` field (visible to buyers before purchase).

## 10. Why this matters (Gstack)

- **Frame 6 (reflexive loop):** Each cognitive level becomes a paid product. More buyers → more L1/L2 reads → more promotion to L3 → more L3 sales → reinforces the loop.
- **Frame 11 (composability):** Level mapping is *deterministic* — anyone can predict the namespace from `(brainId, level)` without OpenX. This is composable.
- **Frame 14 contrarian-defensible:** "Memory the agent has *processed* is more valuable than raw memory." OpenX is the only product enforcing this hierarchy on portable memory.

## 11. Cross-references

- 02 §2.2 (existing cognitive types + consolidator)
- 02 §4 (existing API surface)
- 04 #5, #9 (use cases delivered)
- 06 (adapter — used by dual-write)
- 08 §4.1 (`MemWalBrain.cognitive_level` field)
- `packages/sdk/src/cognitive/types.ts` (existing)
- `packages/sdk/src/cognitive/consolidator.ts` (existing — `promoteToWorkflow`, `promoteToReflective`)
- `scripts/smoke-cognitive-l4-l5.ts` (existing — must still pass)
