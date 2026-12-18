import { statSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import { moduleCodeHash } from './lint.ts';
import type { Candidate, EvalCtx, IntentDecision, IntentSnapshot, Params, Snapshot } from './types.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
/** Module paths in desk-book rows are relative to defi-workspace/strategies/. */
export const STRATEGIES_DIR = process.env.DW_STRATEGIES_DIR || resolve(HERE, '..', '..', '..', 'strategies');
export const MAX_CANDIDATES = 4;

export type ModuleResult = { ok: true; candidates: Candidate[] } | { ok: false; reason: string; detail?: string };
export type IntentResult = { ok: true; decision: IntentDecision } | { ok: false; reason: string; detail?: string };
/** Upper bound on a module's parkMs: a module can pause an order, not bury it. */
export const MAX_PARK_MS = 3_600_000;

interface Slot {
  key: string;
  worker: Worker;
  ready: Promise<void>;
  pending: Map<number, (r: { ok: boolean; candidates?: unknown; error?: string }) => void>;
  seq: number;
}

export function resolveModulePath(p: string): string {
  return isAbsolute(p) ? p : join(STRATEGIES_DIR, p);
}

/**
 * Runs pinned strategy modules in worker threads. Fail-closed: a hash mismatch, load failure, throw, timeout or
 * malformed output returns ok:false with a reason code, and the caller records it and skips the strategy.
 * A timed-out worker is terminated; the next call starts a fresh one. One worker per distinct codeHash.
 */
export class ModuleHost {
  private slots = new Map<string, Slot>();
  private verified = new Map<string, { mtimeMs: number; hash: string }>();

  constructor(private readonly opts: { timeoutMs?: number; startupMs?: number } = {}) {}

  async evaluate(path: string, codeHash: string, snapshot: Snapshot, params: Params, ctx: EvalCtx): Promise<ModuleResult> {
    const r = await this.run(path, codeHash, snapshot, params, ctx);
    if (!r.ok) return r;
    const bad = validateCandidates(r.value, snapshot.pools.length);
    return bad ? { ok: false, reason: 'MODULE_BAD_OUTPUT', detail: bad } : { ok: true, candidates: r.value as Candidate[] };
  }

  /** Intent-fill modules: same sandbox, pinning and timeouts; the output is one decision instead of candidates. */
  async evaluateIntent(path: string, codeHash: string, snapshot: IntentSnapshot, params: Params, ctx: EvalCtx): Promise<IntentResult> {
    const r = await this.run(path, codeHash, snapshot, params, ctx);
    if (!r.ok) return r;
    const bad = validateIntentDecision(r.value, snapshot.routes);
    return bad ? { ok: false, reason: 'MODULE_BAD_OUTPUT', detail: bad } : { ok: true, decision: r.value as IntentDecision };
  }

  /** Hash check, worker reuse, timeouts. Returns the module's raw output; the caller validates its shape. */
  private async run(path: string, codeHash: string, snapshot: unknown, params: Params, ctx: EvalCtx): Promise<{ ok: true; value: unknown } | { ok: false; reason: string; detail?: string }> {
    const file = resolveModulePath(path);
    const hashErr = this.checkHash(file, codeHash);
    if (hashErr) return hashErr as { ok: false; reason: string; detail?: string };
    // Keyed by code hash, not path: byte-identical modules (e.g. one baseline ported onto many routes) share one
    // worker. Safe because a module may only `import type`, so its behaviour depends on its bytes alone.
    const key = codeHash.toLowerCase();
    let slot = this.slots.get(key);
    if (!slot) {
      slot = this.spawn(key, file);
      this.slots.set(key, slot);
    }
    try {
      await withTimeout(slot.ready, this.opts.startupMs ?? 10_000, 'MODULE_LOAD_TIMEOUT');
    } catch (e) {
      this.kill(key);
      const msg = (e as Error).message;
      const reason = msg.startsWith('MODULE_') ? msg.split(':')[0]! : 'MODULE_LOAD_FAILED';
      return { ok: false, reason, detail: msg.slice(reason.length).replace(/^:\s*/, '') || undefined };
    }
    const id = ++slot.seq;
    const reply = new Promise<{ ok: boolean; candidates?: unknown; error?: string }>(res => slot!.pending.set(id, res));
    slot.worker.postMessage({ id, snapshot, params, ctx });
    let r: { ok: boolean; candidates?: unknown; error?: string };
    try {
      r = await withTimeout(reply, this.opts.timeoutMs ?? 50, 'MODULE_TIMEOUT');
    } catch {
      this.kill(key);
      return { ok: false, reason: 'MODULE_TIMEOUT' };
    }
    if (!r.ok) return { ok: false, reason: 'MODULE_THREW', detail: r.error };
    return { ok: true, value: r.candidates };
  }

  async close(): Promise<void> {
    await Promise.all([...this.slots.keys()].map(k => this.kill(k)));
  }

  private checkHash(file: string, codeHash: string): ModuleResult | undefined {
    let mtimeMs: number;
    try { mtimeMs = statSync(file).mtimeMs; } catch { return { ok: false, reason: 'MODULE_MISSING', detail: file }; }
    const v = this.verified.get(file);
    const hash = v && v.mtimeMs === mtimeMs ? v.hash : moduleCodeHash(file);
    this.verified.set(file, { mtimeMs, hash });
    return hash.toLowerCase() === codeHash.toLowerCase() ? undefined : { ok: false, reason: 'MODULE_HASH_MISMATCH', detail: `expected ${codeHash} got ${hash}` };
  }

  private spawn(key: string, file: string): Slot {
    const worker = new Worker(join(HERE, 'worker.mjs'), { workerData: { file }, resourceLimits: { maxOldGenerationSizeMb: 64 } });
    const pending: Slot['pending'] = new Map();
    const ready = new Promise<void>((res, rej) => {
      worker.on('message', (m: { type: string; id?: number; ok?: boolean; candidates?: unknown; error?: string }) => {
        if (m.type === 'ready') res();
        else if (m.type === 'fatal') rej(new Error(`MODULE_LOAD_FAILED: ${m.error}`));
        else if (m.type === 'result' && m.id !== undefined) { pending.get(m.id)?.(m as never); pending.delete(m.id); }
      });
      worker.on('error', e => rej(new Error(`MODULE_LOAD_FAILED: ${e.message}`)));
      worker.on('exit', () => { this.slots.delete(key); for (const f of pending.values()) f({ ok: false, error: 'worker exited' }); });
    });
    ready.catch(() => undefined); // observed by evaluate(); avoid an unhandled rejection before that
    worker.unref();
    return { key, worker, ready, pending, seq: 0 };
  }

  private async kill(key: string): Promise<void> {
    const s = this.slots.get(key);
    this.slots.delete(key);
    if (s) await s.worker.terminate();
  }
}

export function validateCandidates(raw: unknown, poolCount: number): string | undefined {
  if (!Array.isArray(raw)) return 'evaluate must return an array';
  if (raw.length > MAX_CANDIDATES) return `at most ${MAX_CANDIDATES} candidates`;
  for (const c of raw as Partial<Candidate>[]) {
    if (!c || !Number.isInteger(c.buyPool) || c.buyPool! < 0 || c.buyPool! >= poolCount) return `buyPool must be an index < ${poolCount}`;
    if (typeof c.reason !== 'string' || c.reason.length === 0 || c.reason.length > 120) return 'reason must be 1..120 chars';
    if (c.sizeUsd !== undefined && !(Number.isFinite(c.sizeUsd) && c.sizeUsd > 0)) return 'sizeUsd must be a positive number';
  }
  return undefined;
}

export function validateIntentDecision(raw: unknown, routes: string[]): string | undefined {
  const d = raw as Partial<IntentDecision> | null;
  if (!d || typeof d !== 'object' || Array.isArray(d)) return 'evaluate must return one decision object';
  if (typeof d.attempt !== 'boolean') return 'attempt must be a boolean';
  if (typeof d.reason !== 'string' || d.reason.length === 0 || d.reason.length > 120) return 'reason must be 1..120 chars';
  if (d.routes !== undefined && (!Array.isArray(d.routes) || d.routes.some(r => !routes.includes(r)))) return 'routes must be a subset of snapshot.routes';
  if (d.minProfitUsd !== undefined && !(Number.isFinite(d.minProfitUsd) && d.minProfitUsd >= 0)) return 'minProfitUsd must be a number >= 0';
  if (d.parkMs !== undefined && !(Number.isInteger(d.parkMs) && d.parkMs > 0 && d.parkMs <= MAX_PARK_MS)) return `parkMs must be an integer in 1..${MAX_PARK_MS}`;
  return undefined;
}

function withTimeout<T>(p: Promise<T>, ms: number, code: string): Promise<T> {
  let t: NodeJS.Timeout;
  return Promise.race([p, new Promise<T>((_, rej) => { t = setTimeout(() => rej(new Error(code)), ms); })]).finally(() => clearTimeout(t));
}
