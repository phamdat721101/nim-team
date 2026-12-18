/**
 * Market-calibrated revision: the next module version is fitted to what the market did, not written from a prompt.
 *
 * Evidence for one route:
 *   fire  = captured on-chain winner snapshots (a competitor profited from this pool pair at that block)
 *   hold  = lesson fixtures on these pools (snapshots where firing led to a depth rejection or a loss)
 * The current version is scored on the same evidence by running it in the sandbox. A revision is proposed only
 * when one fee-adjusted spread threshold separates the evidence strictly better than the current version.
 * Deterministic and offline; prove (P1-P4) still gates the result, and compare still decides it in shadow.
 */
import type { Snapshot } from './types.ts';

export interface EvidencePoint { snapshot: Snapshot; want: 'fire' | 'hold'; ref: string }
export interface Calibration { minNetBps: number; score: number; total: number; fires: string[]; holds: string[] }

/** Fee-adjusted spread in bps: 2-pool spread or N-hop cycle product (pools[i].price = directional out/in rate). */
export function netBps(s: Snapshot): number | undefined {
  if (s.pools.length >= 3) {
    if (s.pools.some(p => p.price === null || !(p.price > 0))) return undefined;
    const ratio = s.pools.reduce((acc, p) => acc * p.price!, 1);
    const feeBps = s.pools.reduce((acc, p) => acc + p.fee, 0) / 100;
    return (ratio - 1) * 10_000 - feeBps;
  }
  const [a, b] = s.pools;
  if (!a || !b || a.price === null || b.price === null || !(a.price > 0) || !(b.price > 0)) return undefined;
  return (Math.abs(a.price - b.price) / Math.min(a.price, b.price)) * 10_000 - (a.fee + b.fee) / 100;
}

/** Points that agree with a rule "fire when net > t". */
const scoreAt = (pts: { net: number; want: 'fire' | 'hold' }[], t: number) =>
  pts.reduce((n, p) => n + ((p.net > t) === (p.want === 'fire') ? 1 : 0), 0);

/**
 * Best threshold for "fire when net > t". Candidates sit just below each fire point and at each hold point; ties go
 * to the midpoint of the gap that separates holds from fires, so neither side sits on the boundary.
 * Returns undefined with no fire evidence (prove P3 would reject it anyway).
 */
export function calibrate(points: EvidencePoint[], floorBps = 0.25): Calibration | undefined {
  const pts = points.flatMap(p => { const n = netBps(p.snapshot); return n === undefined ? [] : [{ net: n, want: p.want, ref: p.ref }]; });
  const fires = pts.filter(p => p.want === 'fire');
  if (fires.length === 0) return undefined;
  const cands = [...new Set([floorBps, ...pts.filter(p => p.want === 'hold').map(p => p.net), ...fires.map(p => p.net - 0.01)])].filter(t => t >= floorBps);
  let best = floorBps, bestScore = -1;
  for (const t of cands.sort((a, b) => a - b)) {
    const sc = scoreAt(pts, t);
    if (sc > bestScore) { best = t; bestScore = sc; }
  }
  // Centre the threshold in the gap: highest hold at or below `best` .. lowest fire above it.
  const lo = Math.max(floorBps, ...pts.filter(p => p.want === 'hold' && p.net <= best).map(p => p.net));
  const hiFires = fires.filter(p => p.net > best).map(p => p.net);
  const t = hiFires.length ? (lo + Math.min(...hiFires)) / 2 : lo;
  const minNetBps = +Math.max(floorBps, t).toFixed(2);
  return {
    minNetBps, score: scoreAt(pts, minNetBps), total: pts.length,
    fires: pts.filter(p => p.net > minNetBps).map(p => p.ref), holds: pts.filter(p => p.net <= minNetBps).map(p => p.ref),
  };
}

/** Module source for a calibrated version. Self-contained (P1 allows only `import type`). */
export function renderModule(c: Calibration, meta: { id: string; version: number; parent: number; at: string; evidence: string }): string {
  return `import type { Candidate, EvalCtx, Params, Snapshot } from '../../mcp-server/src/strategy/types.ts';

// ${meta.id} v${meta.version}: calibrated by the desk autopilot at ${meta.at} from market evidence (parent v${meta.parent}).
// ${meta.evidence}
// Fire when the fee-adjusted spread exceeds MIN_NET_BPS; the scanner still sizes, bounds depth and simulates.
const MIN_NET_BPS = ${c.minNetBps};

export function evaluate(s: Snapshot, p: Params, _ctx: EvalCtx): Candidate[] {
  const [a, b] = s.pools;
  if (!a || !b || a.price === null || b.price === null || !(a.price > 0) || !(b.price > 0)) return [];
  const spreadBps = (Math.abs(a.price - b.price) / Math.min(a.price, b.price)) * 10_000;
  const netBps = spreadBps - (a.fee + b.fee) / 100;
  if (netBps <= MIN_NET_BPS) return [];
  const buyPool = (s.flashIsToken0 ? a.price > b.price : a.price < b.price) ? 0 : 1;
  return [{ buyPool, sizeUsd: p.maxFlashUsd, reason: \`net \${netBps.toFixed(2)} bps > \${MIN_NET_BPS} calibrated\` }];
}
`;
}
