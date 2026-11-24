/**
 * Sentinel watchdog: alerts when an engine daemon goes quiet.
 *
 * Why: on 2026-11-14 the EVM sentinel wrote 2-5 lines/hour from ~05:00 to 07:00 UTC
 * and nobody noticed. This checks the last timestamped line of each log and raises
 * an alert (stdout + logs/watchdog.log + macOS notification) when it is older than
 * the allowed silence.
 *
 * Usage:
 *   npx tsx sentinel-watchdog.ts --once
 *   npx tsx sentinel-watchdog.ts --interval 60 --max-silence 300
 *   npx tsx sentinel-watchdog.ts --log logs/fast-multi-sentinel.log --log logs/fast-sui-sentinel.log
 *
 * Read-only on the logs. No network, no secrets, no new dependencies.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { execFile } from 'node:child_process';

const DEFAULT_LOGS = ['logs/fast-multi-sentinel.log', 'logs/fast-sui-sentinel.log'];
const WATCHDOG_LOG = path.resolve(process.cwd(), 'logs', 'watchdog.log');
const TS_RE = /^\[(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z)\]/;

interface Args { logs: string[]; intervalSec: number; maxSilenceSec: number; once: boolean; notify: boolean }

function parseArgs(argv: string[]): Args {
  const a: Args = { logs: [], intervalSec: 60, maxSilenceSec: 300, once: false, notify: process.platform === 'darwin' };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--log') a.logs.push(argv[++i]);
    else if (k === '--interval') a.intervalSec = Number(argv[++i]);
    else if (k === '--max-silence') a.maxSilenceSec = Number(argv[++i]);
    else if (k === '--once') a.once = true;
    else if (k === '--no-notify') a.notify = false;
  }
  if (a.logs.length === 0) a.logs = DEFAULT_LOGS;
  return a;
}

/** Last timestamp in the final ~64 KB of the file (continuation lines have no timestamp). */
export function lastLogTimestamp(file: string): Date | null {
  if (!fs.existsSync(file)) return null;
  const { size } = fs.statSync(file);
  const len = Math.min(size, 64 * 1024);
  const fd = fs.openSync(file, 'r');
  try {
    const buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, size - len);
    const lines = buf.toString('utf-8').split('\n');
    for (let i = lines.length - 1; i >= 0; i--) {
      const m = TS_RE.exec(lines[i]);
      if (m) return new Date(m[1]);
    }
    return null;
  } finally {
    fs.closeSync(fd);
  }
}

function alert(msg: string, notify: boolean): void {
  const line = `[${new Date().toISOString()}] ${msg}`;
  console.log(line);
  try {
    fs.mkdirSync(path.dirname(WATCHDOG_LOG), { recursive: true });
    fs.appendFileSync(WATCHDOG_LOG, line + '\n');
  } catch { /* logging must never crash the watchdog */ }
  if (notify) {
    const safe = msg.replace(/["\\]/g, '');
    execFile('osascript', ['-e', `display notification "${safe}" with title "Sentinel watchdog"`], () => {});
  }
}

export function checkOnce(args: Args, now = new Date()): string[] {
  const problems: string[] = [];
  for (const rel of args.logs) {
    const file = path.resolve(process.cwd(), rel);
    const ts = lastLogTimestamp(file);
    if (!ts) { problems.push(`${rel}: no timestamped line found`); continue; }
    const silent = Math.round((now.getTime() - ts.getTime()) / 1000);
    if (silent > args.maxSilenceSec) problems.push(`${rel}: silent for ${silent}s (last line ${ts.toISOString()})`);
  }
  return problems;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const run = () => {
    const problems = checkOnce(args);
    if (problems.length) problems.forEach(p => alert(`STALE ${p}`, args.notify));
    else console.log(`[${new Date().toISOString()}] OK ${args.logs.length} logs within ${args.maxSilenceSec}s`);
    return problems.length;
  };
  if (args.once) { process.exitCode = run() ? 1 : 0; return; }
  run();
  setInterval(run, args.intervalSec * 1000);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  main();
}
