import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { EpisodicTrace, LedgerEntry, SlaWindow } from '../types.ts';

const bigintSafe = (_k: string, v: unknown) => (typeof v === 'bigint' ? v.toString() : v);

/**
 * Append-only JSONL stores (spec 03 storage map). A failed trace append throws: the caller must halt
 * the lane rather than execute without a trace (EDGE-05).
 */
export class StateStore {
  constructor(readonly dir: string) { mkdirSync(join(dir, 'traces'), { recursive: true }); }

  tracePath(ts: number): string { return join(this.dir, 'traces', `${new Date(ts).toISOString().slice(0, 10)}.jsonl`); }
  appendTrace(t: EpisodicTrace): void { appendFileSync(this.tracePath(t.ts), JSON.stringify(t, bigintSafe) + '\n'); }
  appendLedger(e: LedgerEntry): void { appendFileSync(join(this.dir, 'ledger.jsonl'), JSON.stringify(e) + '\n'); }
  appendSla(w: SlaWindow): void { appendFileSync(join(this.dir, 'sla.jsonl'), JSON.stringify(w) + '\n'); }

  readTraces(day: string): EpisodicTrace[] { return readJsonl<EpisodicTrace>(join(this.dir, 'traces', `${day}.jsonl`)); }
  readLedger(): LedgerEntry[] { return readJsonl<LedgerEntry>(join(this.dir, 'ledger.jsonl')); }
  ledgerHas(txHash: string): boolean { return this.readLedger().some((e) => e.txHash.toLowerCase() === txHash.toLowerCase()); }
}

export function readJsonl<T>(path: string): T[] {
  if (!existsSync(path)) return [];
  return readFileSync(path, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l) as T);
}
