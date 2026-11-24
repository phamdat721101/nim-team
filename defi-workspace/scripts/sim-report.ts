// npm run ws:sim-report -- [YYYY-MM-DD]
// What every guarded process WOULD have done today, from the sim guard's traces + simulated ledger.
import { join } from 'node:path';
import { WS_ROOT } from '../mcp-server/src/config/runtime.ts';
import { readJsonl, StateStore } from '../mcp-server/src/state/stores.ts';
import type { LedgerEntry } from '../mcp-server/src/types.ts';
import { fmtUsd } from '../mcp-server/src/util.ts';
import { resolveMode } from '../mcp-server/src/sim/mode.ts';

const day = process.argv[2] ?? new Date().toISOString().slice(0, 10);
const store = new StateStore(join(WS_ROOT, 'state'));
const traces = store.readTraces(day).filter((t) => t.lane === 'process');
const ledger = readJsonl<LedgerEntry & { process?: string }>(join(WS_ROOT, 'state', 'sim-ledger.jsonl')).filter((e) => new Date(e.ts).toISOString().slice(0, 10) === day);

type Row = { sends: number; ok: number; reverted: number; venues: Set<string>; net: number; unpriced: number };
const by = new Map<string, Row>();
for (const t of traces) {
  const m = t.stages[0]?.metrics ?? {};
  const p = String(m.process ?? '?');
  const r = by.get(p) ?? { sends: 0, ok: 0, reverted: 0, venues: new Set(), net: 0, unpriced: 0 };
  r.sends++; if (t.stages[0]?.ok) r.ok++; else r.reverted++;
  r.venues.add(String(m.venue ?? t.chain));
  by.set(p, r);
}
for (const e of ledger) {
  const r = by.get(e.process ?? '?'); if (!r) continue;
  if (e.priceSource === 'unpriced') r.unpriced++; else r.net += e.realizedNetMicroUsd;
}
const mode = resolveMode();
console.log(`execution mode: ${mode.mode} (${mode.why})\nsimulated activity ${day}:`);
console.log('process'.padEnd(52), 'sends', 'ok', 'revert', 'sim-net'.padStart(10), 'unpriced', 'venues');
let total = 0;
for (const [p, r] of [...by.entries()].sort((a, b) => b[1].sends - a[1].sends)) {
  total += r.net;
  console.log(p.padEnd(52), String(r.sends).padStart(5), String(r.ok).padStart(2), String(r.reverted).padStart(6), fmtUsd(r.net).padStart(10), String(r.unpriced).padStart(8), [...r.venues].join(','));
}
console.log(`\nprocesses: ${by.size} | simulated net (priced only): ${fmtUsd(total)} — NOT cash; real cash only in state/ledger.jsonl`);
