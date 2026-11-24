// npm run ws:sim-coverage [-- --json]
// For every host script (config/local.json hostScriptsDir) that can move value (EVM send, XRPL submit, Sui execute, Limitless order),
// resolve its real import graph (esbuild metafile) and report whether the sim guard is loaded first.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative } from 'node:path';
import { host } from '../mcp-server/src/config/runtime.ts';

const SCRIPTS = host.scriptsDir;
if (!existsSync(join(SCRIPTS, 'package.json'))) { console.log(`no host scripts folder at ${SCRIPTS}; set hostScriptsDir in config/local.json to audit one`); process.exit(0); }
const esbuild = createRequire(join(SCRIPTS, 'package.json'))('esbuild') as typeof import('esbuild');
const SEND = /writeContract\s*\(|sendTransaction\s*\(|sendRawTransaction|submitAndWait\s*\(|\.submit\s*\(|signAndExecuteTransaction|createOrder\s*\(/;
const GUARD = /defi-workspace\/(mcp-server\/src\/sim\/install\.ts|sim-preload\.mjs)$/;

const files = readdirSync(SCRIPTS, { recursive: true, encoding: 'utf8' })
  .filter((f) => /\.(ts|mjs)$/.test(f) && !f.includes('node_modules') && !f.startsWith('.') && !f.endsWith('.d.ts'));
const senders = files.filter((f) => SEND.test(readFileSync(join(SCRIPTS, f), 'utf8')));
const rows: { file: string; covered: boolean; via?: string; err?: string }[] = [];
for (const f of senders) {
  try {
    const r = await esbuild.build({ entryPoints: [join(SCRIPTS, f)], bundle: true, write: false, metafile: true, packages: 'external', platform: 'node', format: 'esm', logLevel: 'silent', absWorkingDir: SCRIPTS });
    const inputs = Object.keys(r.metafile!.inputs);
    const hit = inputs.find((i) => GUARD.test(i.replace(/\\/g, '/')));
    const viaLib = inputs.find((i) => /scripts\/lib\/(live-config|sui-operator)\.ts$/.test(i)) ?? (hit ? f : undefined);
    rows.push({ file: f, covered: !!hit, via: hit ? relative(SCRIPTS, viaLib ?? hit) : undefined });
  } catch (e) { rows.push({ file: f, covered: false, err: (e as Error).message.split('\n')[0]!.slice(0, 100) }); }
}
const cov = rows.filter((r) => r.covered).length;
if (process.argv.includes('--json')) console.log(JSON.stringify(rows, null, 2));
else {
  for (const r of rows.filter((x) => !x.covered)) console.log(`UNCOVERED ${r.file}${r.err ? `  (${r.err})` : ''}`);
  console.log(`\nvalue-moving scripts: ${rows.length} | guarded at import: ${cov} | uncovered: ${rows.length - cov}`);
  console.log('Uncovered scripts are still safe if launched via: npm --prefix defi-workspace run ws:sim -- <script>');
}
process.exitCode = rows.length === cov ? 0 : 1;
