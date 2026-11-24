// npm run ws:daemon -- [--once] [--minutes N]
// LEVEL_1_DRAFT shadow daemon: poll lanes -> evaluateIntent -> one EpisodicTrace per candidate.
// Never signs or sends anything; the critic cannot return an executable verdict at L1.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { runHarnessed, type SkillDef } from 'nim-skill';
import { fetchOpenOrders, normalizeUniswapXOrder } from '../mcp-server/src/adapters/uniswapx.ts';
import { EvmMarket } from '../mcp-server/src/adapters/evmMarket.ts';
import { evaluateIntent } from '../mcp-server/src/analyzer/evaluateIntent.ts';
import type { EvalCtx } from '../mcp-server/src/analyzer/context.ts';
import { parsePolicy, policyHashOf, readLock, loadPolicy } from '../mcp-server/src/config/loadPolicy.ts';
import { loadParams, loadRegistry } from '../mcp-server/src/config/registry.ts';
import { loadFillers, loadRuntime, paths } from '../mcp-server/src/config/runtime.ts';
import { readHalt, writeHalt } from '../mcp-server/src/chains/killswitch.ts';
import { SlaMonitor } from '../mcp-server/src/control-plane/slaMonitor.ts';
import { StateStore } from '../mcp-server/src/state/stores.ts';
import type { Caip2, MarketSnapshot } from '../mcp-server/src/types.ts';
import { chainIdOf } from '../mcp-server/src/util.ts';

const args = process.argv.slice(2);
const once = args.includes('--once');
const minutes = args.includes('--minutes') ? Number(args[args.indexOf('--minutes') + 1]) : Infinity;
const TICK_MS = 1000;             // 1 API call per enabled chain per tick => <= 4 RPS (UniswapX guidance)
const BATCH_TICKS = once ? 1 : 60; // one harnessed run per minute keeps .nim/traces.jsonl small
const GAP_ALERT_MS = 5 * 60_000;

// Refuses to start on an unlocked/edited policy (EDGE-04).
const { policy } = loadPolicy(paths.policy, paths.lock);
const rt = loadRuntime();
const registry = loadRegistry(paths.registries);
const store = new StateStore(rt.stateDir);
const sla = new SlaMonitor(`${rt.stateDir}/sla-state.json`, policy);
const FILLERS = loadFillers();
const market = new EvmMarket(rt.rpc, FILLERS, policy.accounts.evm!.delegatedEoa);
const ourFillers = [...Object.values(FILLERS).filter((f): f is `0x${string}` => !!f), policy.accounts.evm!.delegatedEoa.toLowerCase()];

// Host-awake guard (Gstack T4): keep the Mac from sleeping while this process lives.
if (process.platform === 'darwin' && !once) spawn('caffeinate', ['-s', '-w', String(process.pid)], { stdio: 'ignore', detached: true }).unref();

const seen = new Set<string>();
let snap: MarketSnapshot | undefined;
let lastOkTick = Date.now();
const counts: Record<string, number> = {};

async function tick(): Promise<number> {
  if (readHalt(rt.stateDir)) { console.log('[daemon] HALT present — idle'); return 0; }
  if (sla.halted) { console.log(`[daemon] SLA breaker open (${sla.haltReason}) — idle`); return 0; }
  const { params, paramsHash } = loadParams(paths.params);
  const lane = params.lanes.uniswapx;
  if (!lane?.enabled) return 0;
  const chains = lane.chains.filter((c) => c.startsWith('eip155:')) as Caip2[];
  if (!snap || Date.now() - snap.atMs > 5_000) snap = await market.snapshot(chains);
  // Re-hash every tick so an unapproved edit is caught mid-run (critic row 1).
  const current = parsePolicy(readFileSync(paths.policy, 'utf8'));
  const ctxBase: Omit<EvalCtx, 'nowMs'> = {
    policy: current, policyHash: policyHashOf(current), lockedPolicyHash: readLock(paths.lock)?.current ?? '',
    params, paramsHash, registry, market: snap, ourFillers, spentTodayMicroUsd: sla.spentTodayMicroUsd, breakerOpen: sla.halted,
  };
  let n = 0;
  for (const chain of chains) {
    const orders = await fetchOpenOrders(chainIdOf(chain), rt.uniswapxApi);
    const block = snap.block[chain]!;
    for (const o of orders) {
      const key = `${o.orderHash}:${block}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const nowMs = Date.now();
      const c = normalizeUniswapXOrder(o, block, nowMs, registry);
      const trace = await evaluateIntent(c, { ...ctxBase, nowMs }, market);
      try { store.appendTrace(trace); } catch (e) {
        writeHalt(rt.stateDir, `trace write failed: ${(e as Error).message}`); // EDGE-05
        throw e;
      }
      sla.ingestTrace(trace);
      const last = trace.stages[trace.stages.length - 1]!;
      counts[`${trace.decision.verdict}:${last.reason}`] = (counts[`${trace.decision.verdict}:${last.reason}`] ?? 0) + 1;
      n++;
    }
  }
  if (seen.size > 50_000) seen.clear();
  return n;
}

const skill: SkillDef<Record<string, unknown>, { status: string; ticks: number; traces: number }> = {
  name: 'defi-ws.daemon.batch', version: '0.1.0',
  harness: {
    enforcer: { strategies: [{ kind: 'schema', required: ['status', 'ticks', 'traces'] }], mode: 'strict', maxHeals: 0 },
    monitor: { exporters: ['file'], traceFile: '../.nim/traces.jsonl' },
  },
  async execute() {
    let traces = 0; let ticks = 0;
    for (; ticks < BATCH_TICKS; ticks++) {
      const t0 = Date.now();
      try { traces += await tick(); lastOkTick = Date.now(); }
      catch (e) { console.error(`[daemon] tick error: ${(e as Error).message.slice(0, 160)}`); if (readHalt(rt.stateDir)) break; }
      if (Date.now() - lastOkTick > GAP_ALERT_MS) console.error(`[daemon] ALERT trace gap ${Math.round((Date.now() - lastOkTick) / 1000)} s`);
      if (!once) await new Promise((r) => setTimeout(r, Math.max(0, TICK_MS - (Date.now() - t0))));
    }
    return { status: 'ok', ticks, traces };
  },
};

const started = Date.now();
console.log(`[daemon] start level=${policy.user.autonomy} lanes=uniswapx state=${rt.stateDir}`);
do {
  const r = await runHarnessed(skill, {}, { agentId: 'defi-workspace-daemon' });
  console.log(`[daemon] batch ticks=${r.output.ticks} traces=${r.output.traces} verified=${r.verified} | ${JSON.stringify(counts)}`);
} while (!once && Date.now() - started < minutes * 60_000 && !readHalt(rt.stateDir));
