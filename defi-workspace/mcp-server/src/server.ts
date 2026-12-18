/**
 * ws MCP server (stdio, JSON-RPC 2.0, newline-delimited). Read-only tools that give an agent the workspace's
 * own evidence: version-keyed funnels, mined receipts, lessons, plain-language explain, ground-truth census
 * and replay of filled orders. Nothing here writes state, signs or sends.
 *
 *   claude mcp add ws -- npx --prefix <path-to>/defi-workspace tsx <path-to>/defi-workspace/mcp-server/src/server.ts
 *
 * Bounded by default (owner rule): 1 chain, <=60 min chain windows, 60 s per spawned command, 64 KB per answer.
 */
import { execFile } from 'node:child_process';
import { createInterface } from 'node:readline';
import { join } from 'node:path';
import { WS_ROOT } from './config/runtime.ts';
import { EVIDENCE_PATHS, funnel, ledger, lessonsMatching, nearMisses, readJsonl } from './strategy/evidence.ts';

const MAX_TEXT = 64_000;
const SPAWN_MS = 60_000;
const RO = { readOnlyHint: true, destructiveHint: false, openWorldHint: false } as const;

type Json = Record<string, unknown>;
interface Tool { name: string; description: string; inputSchema: Json; annotations: Json; run(a: Json): Promise<unknown> | unknown }

const num = (v: unknown, d: number, max: number) => Math.min(Math.max(Number(v ?? d) || d, 0), max);
const str = (v: unknown) => (typeof v === 'string' && v ? v : undefined);

/** Explicit host adapter: run an existing workspace CLI, bounded in time and output; stderr kept for diagnosis. */
function spawnTool(cwd: string, args: string[]): Promise<{ ok: boolean; out: string }> {
  return new Promise(res => {
    execFile('npx', ['tsx', ...args], { cwd, timeout: SPAWN_MS, maxBuffer: 4 * MAX_TEXT, env: process.env }, (err, stdout, stderr) => {
      const body = stdout.split('\n').filter(l => !l.includes('[SIM-GUARD]')).join('\n'); // guard banner is not tool output
      const out = `${body}${err ? `\n[exit] ${err.killed ? `timed out after ${SPAWN_MS / 1000}s` : String(err.message).split('\n')[0]}\n${stderr.split('\n').filter(l => /error|fail|warn/i.test(l)).slice(-20).join('\n')}` : ''}`;
      res({ ok: !err, out: out.length > MAX_TEXT ? `${out.slice(0, MAX_TEXT)}\n…truncated` : out });
    });
  });
}

const SCRIPTS = join(WS_ROOT, '..', 'scripts');

export const TOOLS: Tool[] = [
  {
    name: 'ws_funnel',
    description: 'Per strategy@version funnel from desk telemetry: detected, depthRejected, simReverted, simPassed, proven, held, submitted, module fired/held/error, near-miss kinds, mined receipts and realized net USD.',
    inputSchema: { type: 'object', properties: { strategy: { type: 'string' }, hours: { type: 'number', default: 24, maximum: 720 } } },
    annotations: RO,
    run: a => funnel({ strategy: str(a.strategy), hours: num(a.hours, 24, 720) }),
  },
  {
    name: 'ws_ledger',
    description: 'Mined (real, non-simulated) receipts with realized net micro-USD, tagged by strategy and specHash when known.',
    inputSchema: { type: 'object', properties: { strategy: { type: 'string' }, chain: { type: 'string', description: 'CAIP-2, e.g. eip155:42161' }, hours: { type: 'number', default: 24, maximum: 720 } } },
    annotations: RO,
    run: a => ledger({ strategy: str(a.strategy), chain: str(a.chain), hours: num(a.hours, 24, 720) }).slice(-200),
  },
  {
    name: 'ws_near_misses',
    description: 'Near-miss rows (depth, proven-held, module-fired with snapshot, module-error, module-paper, loss-brake).',
    inputSchema: { type: 'object', properties: { strategy: { type: 'string' }, kind: { type: 'string' }, hours: { type: 'number', default: 24, maximum: 720 } } },
    annotations: RO,
    run: a => nearMisses({ strategy: str(a.strategy), kind: str(a.kind), hours: num(a.hours, 24, 720) }).slice(-100),
  },
  {
    name: 'ws_lessons',
    description: 'Lessons (latest row per id) whose content mentions any of the terms: pool addresses, venues, strategy ids, reason codes.',
    inputSchema: { type: 'object', properties: { terms: { type: 'array', items: { type: 'string' } }, status: { type: 'string', enum: ['active', 'provisional'] } }, required: ['terms'] },
    annotations: RO,
    run: a => lessonsMatching(Array.isArray(a.terms) ? a.terms.map(String) : [], { status: str(a.status), limit: 40 })
      .map(({ fixture, ...l }) => ({ ...l, hasFixture: Boolean(fixture) })),
  },
  {
    name: 'ws_autopilot',
    description: 'Recent desk autopilot cycles: lessons learned, shadow compare verdicts applied, winners captured, market-calibrated revisions proved/armed, and actions waiting on the owner.',
    inputSchema: { type: 'object', properties: { last: { type: 'number', default: 6, maximum: 48 } } },
    annotations: RO,
    run: a => readJsonl(EVIDENCE_PATHS.autopilot()).slice(-num(a.last, 6, 48)),
  },
  {
    name: 'ws_explain',
    description: 'Plain-language summary of one day of 5-stage decisions (wraps npm run ws:explain).',
    inputSchema: { type: 'object', properties: { date: { type: 'string', description: 'YYYY-MM-DD' }, last: { type: 'number', default: 5, maximum: 50 } } },
    annotations: RO,
    run: a => spawnTool(WS_ROOT, ['scripts/explain.ts', ...(str(a.date) && /^\d{4}-\d{2}-\d{2}$/.test(String(a.date)) ? [String(a.date)] : []), '--last', String(num(a.last, 5, 50))]),
  },
  {
    name: 'ws_census',
    description: 'Ground truth for one desk-book row: what competitors earned on its two pools in the last N minutes (cross-pool arb txs, gross, gas, best txs). Live RPC, bounded.',
    inputSchema: { type: 'object', properties: { strategy: { type: 'string' }, minutes: { type: 'number', default: 60, maximum: 60 } }, required: ['strategy'] },
    annotations: { ...RO, openWorldHint: true },
    run: a => {
      const id = str(a.strategy);
      if (!id || !/^[A-Za-z0-9._-]+$/.test(id)) throw new Error('strategy must be a book row id');
      return spawnTool(SCRIPTS, ['desk-manager.ts', 'truth-json', id, '--minutes', String(num(a.minutes, 60, 60))]);
    },
  },
  {
    name: 'ws_replay',
    description: 'Replay recently filled UniswapX orders through live quotes and simulation; shows what winning fillers captured (writes nothing).',
    inputSchema: { type: 'object', properties: { chainId: { type: 'number', enum: [8453, 42161] }, count: { type: 'number', default: 10, maximum: 15 } }, required: ['chainId'] },
    annotations: { ...RO, openWorldHint: true },
    run: a => spawnTool(WS_ROOT, ['scripts/replay-orders.ts', String(Number(a.chainId) === 42161 ? 42161 : 8453), String(num(a.count, 10, 15))]),
  },
];

function text(obj: unknown): string {
  const s = typeof obj === 'string' ? obj : JSON.stringify(obj, null, 1);
  return s.length > MAX_TEXT ? `${s.slice(0, MAX_TEXT)}\n…truncated` : s;
}

/** One JSON-RPC request -> response (undefined for notifications). Exported for tests. */
export async function handle(msg: { id?: number | string; method: string; params?: Json }): Promise<Json | undefined> {
  const reply = (result: unknown) => ({ jsonrpc: '2.0', id: msg.id, result });
  const fail = (code: number, message: string) => ({ jsonrpc: '2.0', id: msg.id, error: { code, message } });
  switch (msg.method) {
    case 'initialize':
      return reply({ protocolVersion: (msg.params?.protocolVersion as string) ?? '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'defi-workspace', version: '0.2.0' } });
    case 'ping': return reply({});
    case 'tools/list':
      return reply({ tools: TOOLS.map(({ run: _run, ...t }) => t) });
    case 'tools/call': {
      const tool = TOOLS.find(t => t.name === msg.params?.name);
      if (!tool) return fail(-32602, `unknown tool ${String(msg.params?.name)}`);
      try {
        const out = await tool.run((msg.params?.arguments as Json) ?? {});
        const isError = typeof out === 'object' && out !== null && 'ok' in out && (out as { ok: boolean }).ok === false;
        return reply({ content: [{ type: 'text', text: text(typeof out === 'object' && out !== null && 'out' in out ? (out as { out: string }).out : out) }], isError });
      } catch (e) {
        return reply({ content: [{ type: 'text', text: `error: ${(e as Error).message}` }], isError: true });
      }
    }
    default:
      return msg.id === undefined ? undefined : fail(-32601, `method not found: ${msg.method}`);
  }
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const rl = createInterface({ input: process.stdin });
  rl.on('line', async line => {
    if (!line.trim()) return;
    let msg: { id?: number | string; method: string; params?: Json };
    try { msg = JSON.parse(line); } catch { process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } }) + '\n'); return; }
    const r = await handle(msg);
    if (r) process.stdout.write(JSON.stringify(r) + '\n');
  });
}
