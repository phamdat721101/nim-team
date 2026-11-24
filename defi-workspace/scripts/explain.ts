// npm run ws:explain -- [YYYY-MM-DD] [--last N]
// Plain-language reading of the decision records in state/traces/<date>.jsonl (default: today, UTC).
// Read-only: it never touches a key, an RPC or the policy.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadRegistry } from '../mcp-server/src/config/registry.ts';
import { loadRuntime, paths } from '../mcp-server/src/config/runtime.ts';
import type { EpisodicTrace } from '../mcp-server/src/types.ts';

const args = process.argv.slice(2);
const date = args.find((a) => /^\d{4}-\d{2}-\d{2}$/.test(a)) ?? new Date().toISOString().slice(0, 10);
const li = args.indexOf('--last');
const last = li >= 0 ? Number(args[li + 1]) : 3;
const file = join(loadRuntime().stateDir, 'traces', `${date}.jsonl`);
if (!existsSync(file)) { console.log(`No decisions recorded on ${date}. Run  npm run ws:daemon -- --minutes 3  first.`); process.exit(0); }

const registry = loadRegistry(paths.registries);
const traces = readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as EpisodicTrace);

const QUESTION: Record<number, string> = {
  1: 'Do we know both tokens?', 2: 'Is there time left to fill it?', 3: 'Can we deliver it for less than we receive?',
  4: 'Does a simulated fill succeed?', 5: 'Do your policy rules allow it?',
};
const WHY: Record<string, string> = {
  REGISTRY_UNKNOWN_TOKEN: 'a token is not in the registry. Unknown tokens can carry transfer fees or blacklists, so they are skipped.',
  PROFIT_BELOW_FLOOR: 'after the best route and gas, the result is below your minimum profit.',
  NO_ROUTE: 'no swap route was found for this pair.',
  UNPRICED: 'the token has no trusted USD price, so profit cannot be measured.',
  TIMEOUT: 'a price quote did not come back in time.',
  SIM_REVERT: 'the simulated transaction failed on current chain state, so sending it would only waste gas.',
  SIM_UNAVAILABLE: 'there is no filler contract configured to simulate with (config/local.json → fillers).',
  RUNWAY_LT_MIN: 'the order expires too soon to fill safely.',
  LEVEL_FORBIDS: 'your autonomy level is LEVEL_1 (simulate only).',
};
const usd = (micro: number | string | undefined) => (micro === undefined ? '?' : `$${(Number(micro) / 1e6).toFixed(2)}`);
function amount(asset: string, raw: string, decimals: number): string {
  const sym = registry.get(asset as never)?.symbol ?? `${asset.split(':').pop()!.slice(0, 10)}…`;
  return `${(Number(raw) / 10 ** decimals).toLocaleString('en-US', { maximumFractionDigits: 8 })} ${sym}`;
}

function explain(t: EpisodicTrace): string {
  const time = new Date(t.ts).toISOString().slice(11, 19);
  const failed = t.stages.find((s) => !s.ok);
  const lines: string[] = [];
  if (t.lane === 'process') {
    const m = Object.assign({}, ...t.stages.map((s) => s.metrics ?? {})) as Record<string, string | number>;
    lines.push(`${time} UTC: the script "${m.process ?? m.lane ?? 'unknown'}" tried to send a transaction on ${t.chain}${m.pair ? ` (${m.pair})` : ''}. It was simulated first.`);
    lines.push(failed ? `  ❌ ${WHY[failed.reason] ?? failed.reason}` : '  ✅ The simulation succeeded and the target is on your allowlist.');
    lines.push(`  Result: ${t.decision.verdict}. ${t.decision.verdict === 'AUTO_EXECUTE' ? 'Sent live.' : 'Nothing was sent.'}`);
    return lines.join('\n');
  } else {
    const c = t.candidate as { inputs?: { asset: string; amount: { raw: string; decimals: number } }[]; outputs?: { asset: string; amount: { raw: string; decimals: number } }[] };
    const i = c.inputs?.[0]; const o = c.outputs?.[0];
    lines.push(`${time} UTC: someone on ${t.chain} asked to swap ${i ? amount(i.asset, i.amount.raw, i.amount.decimals) : '?'} for at least ${o ? amount(o.asset, o.amount.raw, o.amount.decimals) : '?'}.`);
    lines.push('  Could we be the filler who delivers it and keeps the difference?');
  }
  for (const s of t.stages) {
    lines.push(`  ${s.ok ? '✅' : '❌'} ${s.stage}. ${QUESTION[s.stage] ?? ''}${s.ok ? '' : `  No: ${WHY[s.reason] ?? s.reason}`}`);
    const m = s.metrics as Record<string, string | number> | undefined;
    if (!s.ok && s.stage === 3 && m?.netMicroUsd !== undefined) lines.push(`     Best route ${m.route ?? '?'}; expected net ${usd(m.netMicroUsd)} (gas ${usd(m.gasMicroUsd)}).`);
  }
  lines.push(`  Result: ${t.decision.verdict}${failed ? ` at stage ${failed.stage}` : ''}. ${t.decision.verdict === 'AUTO_EXECUTE' ? 'Sent live.' : 'Nothing was sent.'}`);
  return lines.join('\n');
}

const byStage = new Map<string, number>();
for (const t of traces) {
  const f = t.stages.find((s) => !s.ok);
  const k = f ? `stage ${f.stage} said no: ${f.reason}` : `passed every stage → ${t.decision.verdict}`;
  byStage.set(k, (byStage.get(k) ?? 0) + 1);
}
const profitable = traces.filter((t) => t.decision.expectedNetMicroUsd > 0).length;
console.log(`${date}: ${traces.length} decisions, ${profitable} with positive expected profit.\n`);
for (const [k, n] of [...byStage].sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(5)}  ${k}`);
console.log(`\nThe last ${Math.min(last, traces.length)}, in plain words:\n`);
for (const t of traces.slice(-last)) console.log(`${explain(t)}\n`);
