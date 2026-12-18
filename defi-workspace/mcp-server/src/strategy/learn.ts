/**
 * Telemetry -> lessons, deterministically (no LLM). Each pattern is evaluated per strategy@version per UTC day.
 * A day that shows the pattern is one "window". Owner decision 2026-12-01: a lesson auto-promotes from
 * provisional to active once it has been seen in >= PROMOTE_WINDOWS distinct windows; prove P2 then tests
 * every later version on the same pools against its fixture.
 *
 * Output goes to the shared nim lesson store (append-only; a later row with the same id supersedes).
 */
import { appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { EVIDENCE_PATHS, latestLessons, readJsonl, type KpiRow, type LedgerRow, type LessonFixture, type NearMissRow } from './evidence.ts';

export const PROMOTE_WINDOWS = 3;

export type Pattern = 'depth-below-gas' | 'sim-revert-majority' | 'loss-streak' | 'module-error';

export interface LessonCandidate {
  id: string; pattern: Pattern; strategy: string; specHash: string; day: string;
  observation: string; correctPattern: string; pools: string[]; evidence: string[]; fixture?: LessonFixture;
}

export interface LearnInput { kpi: KpiRow[]; nearMiss: NearMissRow[]; ledger: LedgerRow[]; poolsOf: (strategy: string) => string[] }

const day = (iso: string) => iso.slice(0, 10);

/** Pure: evidence rows -> lesson candidates (one per pattern x strategy@version x day). */
export function deriveLessonCandidates(inp: LearnInput): LessonCandidate[] {
  const out: LessonCandidate[] = [];
  const key = (s: string, v: string, d: string) => `${s}|${v}|${d}`;
  const counters = new Map<string, Record<string, number>>();
  for (const k of inp.kpi) {
    for (const [id, c] of Object.entries(k.deltas ?? {})) {
      const v = k.versions?.[id];
      if (!v) continue; // only versioned rows can be attributed
      const kk = key(id, v, day(k.at));
      const acc = counters.get(kk) ?? {};
      for (const [n, x] of Object.entries(c)) acc[n] = (acc[n] ?? 0) + x;
      counters.set(kk, acc);
    }
  }
  const fired = inp.nearMiss.filter(n => n.kind === 'module-fired' && n.snapshot && n.specHash);
  const holdFixture = (s: string, v: string, d: string, beforeMs = Infinity): LessonFixture | undefined => {
    const f = fired.filter(n => n.strategy === s && n.specHash === v && day(n.at) === d && Date.parse(n.at) <= beforeMs).at(-1);
    return f?.snapshot ? { pools: f.snapshot.pools.map(p => p.address.toLowerCase()), snapshot: f.snapshot, expect: 'hold' } : undefined;
  };
  const push = (pattern: Pattern, s: string, v: string, d: string, observation: string, correctPattern: string, evidence: string[], fixture?: LessonFixture) =>
    out.push({ id: `strategy-${pattern}:${s}:${v}`, pattern, strategy: s, specHash: v, day: d, observation, correctPattern, pools: inp.poolsOf(s), evidence, fixture });

  for (const [kk, c] of counters) {
    const [s, v, d] = kk.split('|') as [string, string, string];
    const det = c.detected ?? 0, depth = c.depthRejected ?? 0, rev = c.simReverted ?? 0, pass = c.simPassed ?? 0;
    if (det > 0 && depth === det && pass === 0) {
      push('depth-below-gas', s, v, d, `${s}@${v} on ${d}: all ${det} detections were depth-rejected (max gross below gas).`,
        'Do not fire on this pool pair at these sizes; require a wider spread or a deeper pool before acting.',
        [`desk-kpi.jsonl ${d} ${s}: detected=${det} depthRejected=${depth} simPassed=0`], holdFixture(s, v, d));
    }
    if (rev >= 3 && rev > pass) {
      push('sim-revert-majority', s, v, d, `${s}@${v} on ${d}: ${rev} simulation reverts vs ${pass} passes.`,
        'Read the revert reasons before the next version; the pricing model disagrees with execution on this route.',
        [`desk-kpi.jsonl ${d} ${s}: simReverted=${rev} simPassed=${pass}`]);
    }
  }
  const losses = new Map<string, LedgerRow[]>();
  for (const l of inp.ledger) {
    if (!l.strategy || !l.specHash || l.simulated || !(l.realizedNetMicroUsd < 0)) continue;
    const kk = key(l.strategy, l.specHash, day(new Date(l.ts).toISOString()));
    losses.set(kk, [...(losses.get(kk) ?? []), l]);
  }
  for (const [kk, ls] of losses) {
    if (ls.length < 3) continue;
    const [s, v, d] = kk.split('|') as [string, string, string];
    const net = ls.reduce((a, l) => a + l.realizedNetMicroUsd, 0) / 1e6;
    push('loss-streak', s, v, d, `${s}@${v} on ${d}: ${ls.length} mined receipts lost money (net $${net.toFixed(4)}).`,
      'The module fired where the realized result was negative; it must hold on this snapshot.',
      ls.slice(0, 5).map(l => `ledger.jsonl ${l.txHash}`), holdFixture(s, v, d, ls[0]!.ts));
  }
  const errs = new Map<string, NearMissRow[]>();
  for (const n of inp.nearMiss) {
    if (n.kind !== 'module-error' || !n.specHash) continue;
    const kk = key(n.strategy, n.specHash, day(n.at));
    errs.set(kk, [...(errs.get(kk) ?? []), n]);
  }
  for (const [kk, ns] of errs) {
    const [s, v, d] = kk.split('|') as [string, string, string];
    push('module-error', s, v, d, `${s}@${v} on ${d}: module failed ${ns.length}x (${[...new Set(ns.map(n => String(n.reason)))].join(', ')}).`,
      'Fix the failure before revising logic; a failing module holds every opportunity.', ns.slice(0, 3).map(n => `desk-near-miss.jsonl ${n.at} ${String(n.reason)}`));
  }
  return out;
}

export interface LearnResult { appended: { id: string; status: string; windows: number }[]; unchanged: number }

/** I/O: merge candidates into the lesson store. Appends only when a lesson gains a new window or changes status. */
export function applyLessons(cands: LessonCandidate[], now = new Date()): LearnResult {
  const existing = new Map(latestLessons().map(l => [l.id, l]));
  const byId = new Map<string, LessonCandidate[]>();
  for (const c of cands) byId.set(c.id, [...(byId.get(c.id) ?? []), c]);
  const res: LearnResult = { appended: [], unchanged: 0 };
  for (const [id, cs] of byId) {
    const prev = existing.get(id);
    const windows = [...new Set([...(prev?.windows ?? []), ...cs.map(c => c.day)])].sort();
    if (prev && windows.length === (prev.windows ?? []).length) { res.unchanged++; continue; }
    const last = cs.at(-1)!;
    const status = windows.length >= PROMOTE_WINDOWS ? 'active' : 'provisional';
    const row = {
      id, date: now.toISOString().slice(0, 10), claimType: 'observation', status,
      mistake: last.pattern.toUpperCase().replace(/-/g, '_'),
      triggerShape: { toolName: 'Write', pathGlob: 'defi-workspace/strategies/**', contentSignal: last.pools[0] ?? last.strategy },
      observation: last.observation, correctPattern: last.correctPattern,
      strategy: last.strategy, specHash: last.specHash, pools: last.pools, windows,
      evidence: [...new Set([...((prev?.evidence as string[] | undefined) ?? []), ...cs.flatMap(c => c.evidence)])].slice(-20),
      fixture: cs.map(c => c.fixture).filter(Boolean).at(-1) ?? prev?.fixture,
      ...(status === 'active' && prev?.status !== 'active' ? { promotedAt: now.toISOString(), promotedBy: `auto:${PROMOTE_WINDOWS}-windows` } : {}),
      source: 'ws:strategy learn',
    };
    appendFileSync(EVIDENCE_PATHS.lessons(), JSON.stringify(row) + '\n', 'utf8');
    res.appended.push({ id, status, windows: windows.length });
  }
  return res;
}

/** Reads the live evidence files for the last `hours` and returns the candidates. */
export function collectLearnInput(hours: number, poolsOf: (s: string) => string[]): LearnInput {
  const from = Date.now() - hours * 3_600_000;
  const dir = EVIDENCE_PATHS.state();
  return {
    kpi: readJsonl<KpiRow>(join(dir, 'desk-kpi.jsonl')).filter(k => Date.parse(k.at) >= from),
    nearMiss: readJsonl<NearMissRow>(join(dir, 'desk-near-miss.jsonl')).filter(n => Date.parse(n.at) >= from),
    ledger: readJsonl<LedgerRow>(join(dir, 'ledger.jsonl')).filter(l => l.ts >= from),
    poolsOf,
  };
}
