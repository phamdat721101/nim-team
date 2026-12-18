/**
 * Read-only evidence over the desk's append-only files, plus the strategy manifest store. Shared by the
 * ws MCP server (Phase B tools), the ws:strategy CLI (prove / learn / compare) and desk-manager (capture / arm).
 * Paths are env-overridable so tests never touch live state.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { WS_ROOT } from '../config/runtime.ts';
import { STRATEGIES_DIR } from './host.ts';
import type { Chain, Snapshot } from './types.ts';

export const EVIDENCE_PATHS = {
  state: () => process.env.DW_DESK_STATE_DIR || join(WS_ROOT, 'state'),
  lessons: () => process.env.DW_LESSONS_PATH || resolve(WS_ROOT, '..', '.nim', 'lessons.jsonl'),
  strategies: () => STRATEGIES_DIR,
  autopilot: () => join(EVIDENCE_PATHS.state(), 'autopilot.jsonl'),
};

export function readJsonl<T = Record<string, unknown>>(file: string): T[] {
  if (!existsSync(file)) return [];
  const out: T[] = [];
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try { out.push(JSON.parse(line) as T); } catch { continue; /* torn or legacy line: skip, never fail the read */ }
  }
  return out;
}

const sinceMs = (hours: number) => Date.now() - hours * 3_600_000;

// ---------------- funnel ----------------
export interface KpiRow { at: string; deltas: Record<string, Record<string, number>>; versions?: Record<string, string> }
export interface NearMissRow { at: string; strategy: string; specHash?: string; kind: string; block?: number; snapshot?: Snapshot; [k: string]: unknown }
export interface LedgerRow { ts: number; chain: string; txHash: string; block: number; status: string; realizedNetMicroUsd: number; strategy?: string; specHash?: string; simulated?: boolean }

export interface FunnelRow {
  strategy: string; version: string; firstAt: string; lastAt: string;
  counters: Record<string, number>; nearMiss: Record<string, number>;
  receipts: number; negativeReceipts: number; netUsd: number;
}

/** Per strategy@version funnel over the last `hours`. Rows written before versioning are grouped under "unversioned". */
export function funnel(opts: { strategy?: string; hours?: number } = {}): FunnelRow[] {
  const from = sinceMs(opts.hours ?? 24);
  const dir = EVIDENCE_PATHS.state();
  const rows = new Map<string, FunnelRow>();
  const row = (strategy: string, version: string, at: string): FunnelRow => {
    const key = `${strategy}@${version}`;
    let r = rows.get(key);
    if (!r) { r = { strategy, version, firstAt: at, lastAt: at, counters: {}, nearMiss: {}, receipts: 0, negativeReceipts: 0, netUsd: 0 }; rows.set(key, r); }
    if (at < r.firstAt) r.firstAt = at;
    if (at > r.lastAt) r.lastAt = at;
    return r;
  };
  const want = (id: string) => !opts.strategy || id === opts.strategy;
  for (const k of readJsonl<KpiRow>(join(dir, 'desk-kpi.jsonl'))) {
    if (Date.parse(k.at) < from) continue;
    for (const [id, c] of Object.entries(k.deltas ?? {})) {
      if (!want(id)) continue;
      const r = row(id, k.versions?.[id] ?? 'unversioned', k.at);
      for (const [name, n] of Object.entries(c)) r.counters[name] = (r.counters[name] ?? 0) + n;
    }
  }
  for (const n of readJsonl<NearMissRow>(join(dir, 'desk-near-miss.jsonl'))) {
    if (Date.parse(n.at) < from || !want(n.strategy)) continue;
    const r = row(n.strategy, n.specHash ?? 'unversioned', n.at);
    r.nearMiss[n.kind] = (r.nearMiss[n.kind] ?? 0) + 1;
  }
  for (const l of ledger({ hours: opts.hours, strategy: opts.strategy })) {
    if (!l.strategy) continue;
    const r = row(l.strategy, l.specHash ?? 'unversioned', new Date(l.ts).toISOString());
    r.receipts++;
    if (l.realizedNetMicroUsd < 0) r.negativeReceipts++;
    r.netUsd = +(r.netUsd + l.realizedNetMicroUsd / 1e6).toFixed(6);
  }
  return [...rows.values()].sort((a, b) => a.strategy.localeCompare(b.strategy) || a.firstAt.localeCompare(b.firstAt));
}

/** Mined (non-simulated) receipts over the last `hours`. */
export function ledger(opts: { strategy?: string; hours?: number; chain?: string } = {}): LedgerRow[] {
  const from = sinceMs(opts.hours ?? 24);
  return readJsonl<LedgerRow>(join(EVIDENCE_PATHS.state(), 'ledger.jsonl'))
    .filter(l => !l.simulated && l.ts >= from && (!opts.strategy || l.strategy === opts.strategy) && (!opts.chain || l.chain === opts.chain));
}

export function nearMisses(opts: { strategy?: string; hours?: number; kind?: string } = {}): NearMissRow[] {
  const from = sinceMs(opts.hours ?? 24);
  return readJsonl<NearMissRow>(join(EVIDENCE_PATHS.state(), 'desk-near-miss.jsonl'))
    .filter(n => Date.parse(n.at) >= from && (!opts.strategy || n.strategy === opts.strategy) && (!opts.kind || n.kind === opts.kind));
}

// ---------------- lessons ----------------
export interface LessonFixture { pools: string[]; snapshot: Snapshot; expect: 'hold' | 'fire' }
export interface Lesson {
  id: string; status?: string; mistake?: string; observation?: string; correctPattern?: string;
  triggerShape?: { toolName?: string; pathGlob?: string; contentSignal?: string };
  fixture?: LessonFixture; windows?: string[]; [k: string]: unknown;
}

/** Latest row per lesson id (the store is append-only; a later row supersedes an earlier one). */
export function latestLessons(): Lesson[] {
  const byId = new Map<string, Lesson>();
  for (const l of readJsonl<Lesson>(EVIDENCE_PATHS.lessons())) if (typeof l.id === 'string') byId.set(l.id, l);
  return [...byId.values()];
}

/** Identifier-aware match: a lesson matches when its JSON contains any term (pool address, venue, strategy id), case-insensitive. */
export function lessonsMatching(terms: string[], opts: { status?: string; limit?: number } = {}): Lesson[] {
  const t = terms.map(x => x.toLowerCase()).filter(Boolean);
  if (t.length === 0) return [];
  return latestLessons()
    .filter(l => (!opts.status || l.status === opts.status) && t.some(x => JSON.stringify(l).toLowerCase().includes(x)))
    .slice(-(opts.limit ?? 50));
}

// ---------------- manifest store ----------------
export interface ManifestVersion {
  version: number; file: string; codeHash: string; createdAt: string;
  hypothesis: string; metric?: { name: 'netUsd' | 'simPassed' | 'provenHeld' | 'moduleFired'; mustBeat: 'parent' | number; windowHours: number };
  proof?: { pass: boolean; at: string; file: string };
  decision?: { at: string; verdict: string; why: string };
}
export interface Manifest {
  id: string; chain: Chain;
  route: { flashToken: string; flashSymbol: string; flashDecimals: number; intermediateToken: string; intermediateSymbol: string };
  pools: { address: string; kind: string; venue: string; fee: number; hook?: { address: string; codeHash: string } }[];
  limits: { maxFlashUsd: number; minNetUsd: number; maxTxPerHour: number };
  evidence: string[];
  versions: ManifestVersion[];
}
export interface Winner { tx: string; block: number; grossUsd: number; snapshot: Snapshot }

export const strategyDir = (id: string) => join(EVIDENCE_PATHS.strategies(), id);

export function readManifest(id: string): Manifest {
  const f = join(strategyDir(id), 'manifest.json');
  if (!existsSync(f)) throw new Error(`no manifest at ${f}`);
  return JSON.parse(readFileSync(f, 'utf8')) as Manifest;
}

/** Every strategy module directory with a manifest (skips anything else under strategies/). */
export function listManifests(): Manifest[] {
  const root = EVIDENCE_PATHS.strategies();
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true })
    .filter(d => d.isDirectory() && existsSync(join(root, d.name, 'manifest.json')))
    .map(d => readManifest(d.name));
}

export function writeManifest(m: Manifest): void {
  writeJsonAtomic(join(strategyDir(m.id), 'manifest.json'), m);
}

export function readWinners(id: string): Winner[] {
  const f = join(strategyDir(id), 'winners.json');
  return existsSync(f) ? (JSON.parse(readFileSync(f, 'utf8')) as Winner[]) : [];
}

export function writeJsonAtomic(file: string, obj: unknown): void {
  mkdirSync(join(file, '..'), { recursive: true });
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  renameSync(tmp, file);
}
