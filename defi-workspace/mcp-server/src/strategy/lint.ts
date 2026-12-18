import { readFileSync } from 'node:fs';
import { keccak256, toHex } from 'viem';

/** keccak256 of the module file bytes. Pinned in the desk-book row; any edit is a new version. */
export function moduleCodeHash(file: string): `0x${string}` {
  return keccak256(toHex(readFileSync(file)));
}

const FORBIDDEN: [RegExp, string][] = [
  [/\brequire\s*\(/, 'require()'],
  [/\bimport\s*\(/, 'dynamic import()'],
  [/\bprocess\b/, 'process'],
  [/\bglobalThis\b/, 'globalThis'],
  [/\b(fetch|WebSocket|XMLHttpRequest)\b/, 'network API'],
  [/\beval\s*\(|\bnew\s+Function\b|\bFunction\s*\(/, 'eval / Function'],
  [/\b(setTimeout|setInterval|setImmediate)\b/, 'timers'],
  [/\bAtomics\b|\bSharedArrayBuffer\b/, 'shared memory'],
  [/catch\s*(\([^)]*\))?\s*\{\s*\}/, 'empty catch'],
];

/**
 * P1 static lint. A module may only `import type` (so codeHash covers every line it runs) and may not touch
 * process, network, timers, eval or swallow errors. Text rules, conservative by design: a false positive asks
 * the agent to rewrite; a false negative is still contained by the worker sandbox.
 */
export function lintModuleSource(src: string): string[] {
  const errs: string[] = [];
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  for (const m of code.matchAll(/^\s*(import|export)\b[^;\n]*\bfrom\s*['"][^'"]+['"]/gm)) {
    if (!/^\s*(import|export)\s+type\b/.test(m[0])) errs.push(`only "import type" is allowed: ${m[0].trim()}`);
  }
  if (/^\s*import\s+['"]/m.test(code)) errs.push('side-effect import is not allowed');
  for (const [re, what] of FORBIDDEN) if (re.test(code)) errs.push(`forbidden: ${what}`);
  if (!/export\s+(const|function)\s+evaluate\b|export\s+default\b/.test(code)) errs.push('must export evaluate (or a default module with evaluate)');
  return errs;
}
