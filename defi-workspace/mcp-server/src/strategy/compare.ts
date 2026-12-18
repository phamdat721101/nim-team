/**
 * Shadow A/B: decide between a parent book row and its shadow child from version-keyed funnels.
 * The decision is advisory and recorded in the child's manifest. Book changes stay with desk-manager
 * (stage/drop), and live rights still need the owner's sign-off on the child's exact specHash.
 */
import { funnel, type FunnelRow } from './evidence.ts';

export type MetricName = 'netUsd' | 'simPassed' | 'provenHeld' | 'moduleFired';
export type Verdict = 'keep-running' | 'promote-child' | 'keep-parent' | 'retire-child';

export interface Side { id: string; rows: FunnelRow[] }
export interface Decision {
  verdict: Verdict; why: string; metric: MetricName;
  parent: number; child: number; childHours: number; liveEligible: boolean;
}

const sum = (rows: FunnelRow[], f: (r: FunnelRow) => number) => rows.reduce((a, r) => a + f(r), 0);

export function metricOf(rows: FunnelRow[], m: MetricName): number {
  switch (m) {
    case 'netUsd': return +sum(rows, r => r.netUsd).toFixed(6);
    case 'simPassed': return sum(rows, r => r.counters.simPassed ?? 0);
    case 'provenHeld': return sum(rows, r => r.nearMiss['proven-held'] ?? 0);
    case 'moduleFired': return sum(rows, r => r.counters.moduleFired ?? 0);
  }
}

/** Pure. `windowHours` is the pre-registered evaluation window from the child's manifest. */
export function decide(parent: Side, child: Side, metric: MetricName, windowHours: number, now = Date.now()): Decision {
  const first = child.rows.map(r => Date.parse(r.firstAt)).sort((a, b) => a - b)[0];
  const childHours = first === undefined ? 0 : (now - first) / 3_600_000;
  const p = metricOf(parent.rows, metric);
  const c = metricOf(child.rows, metric);
  const losses = sum(child.rows, r => r.negativeReceipts);
  const activity = sum(child.rows, r => Object.values(r.counters).reduce((a, x) => a + x, 0));
  const liveEligible = metricOf(child.rows, 'simPassed') > 0 && losses === 0;
  const base = { metric, parent: p, child: c, childHours: +childHours.toFixed(1), liveEligible };
  if (losses >= 3) return { ...base, verdict: 'retire-child', why: `child has ${losses} losing receipts` };
  if (childHours < windowHours) return { ...base, verdict: 'keep-running', why: `child has ${childHours.toFixed(1)}/${windowHours} h of evidence` };
  if (activity === 0) return { ...base, verdict: 'retire-child', why: 'child produced no activity in the window' };
  if (c > p) return { ...base, verdict: 'promote-child', why: `${metric} ${c} beats parent ${p}` };
  return { ...base, verdict: 'keep-parent', why: `${metric} ${c} does not beat parent ${p}` };
}

/** A book row as compare needs it: id plus the specHash of its current behaviour. */
export interface VersionedRow { id: string; specHash: string }

/** Shadow A/B straight from telemetry: each side counts only rows recorded under its current specHash. */
export function compareShadow(parent: VersionedRow, child: VersionedRow, metric: MetricName, windowHours: number, hours = 720): Decision {
  const side = (r: VersionedRow): Side => ({ id: r.id, rows: funnel({ strategy: r.id, hours }).filter(x => x.version === r.specHash) });
  return decide(side(parent), side(child), metric, windowHours);
}
