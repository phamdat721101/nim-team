/**
 * The gate between "an agent wrote a module" and "the module may run in paper". Deterministic and offline:
 * it reads only the module file, the manifest, captured winners and the lesson store.
 *
 *   P1 static lint + codeHash matches the manifest
 *   P2 every active lesson fixture on these pools holds (or fires) as the lesson says
 *   P3 the module fires on at least one captured on-chain winner snapshot (winner-first rule). One exception:
 *      a route with no captured winners may run bytes that already passed P3 on another route (a baseline port
 *      of the old fixed rule). New code never gets the exception.
 *   P4 output contract: sizes within maxFlashUsd, and it holds on a zero-spread snapshot
 *
 * Real execution evidence (eth_call simulation, depth bound) comes from paper running through the scanner's
 * own gates; `compare` requires simPassed > 0 before it calls a version live-eligible.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { listManifests, lessonsMatching, readManifest, readWinners, strategyDir, writeJsonAtomic, writeManifest, type Manifest } from './evidence.ts';
import { ModuleHost, resolveModulePath } from './host.ts';
import { lintModuleSource, moduleCodeHash } from './lint.ts';
import type { Candidate, EvalCtx, Params, Snapshot } from './types.ts';

export interface ProofCheck { id: 'P1' | 'P2' | 'P3' | 'P4'; pass: boolean; detail: string; warnings?: string[] }
export interface Proof { id: string; version: number; codeHash: string; pass: boolean; at: string; checks: ProofCheck[] }

export const GAS_USD = { base: 0.015, arbitrum: 0.033, ethereum: 0.10, robinhood: 0.001 } as const;

export async function prove(id: string, version: number, host = new ModuleHost({ timeoutMs: 1_000 })): Promise<Proof> {
  const m = readManifest(id);
  const v = m.versions.find(x => x.version === version);
  if (!v) throw new Error(`${id} has no version ${version} in its manifest`);
  const rel = `${id}/${v.file}`;
  const file = resolveModulePath(rel);
  const codeHash = moduleCodeHash(file);
  const params: Params = { maxFlashUsd: m.limits.maxFlashUsd, minNetUsd: m.limits.minNetUsd };
  const ctx: EvalCtx = { now: 0, gasUsd: GAS_USD[m.chain] };
  const run = async (s: Snapshot): Promise<{ ok: true; c: Candidate[] } | { ok: false; why: string }> => {
    const r = await host.evaluate(rel, codeHash, s, params, ctx);
    return r.ok ? { ok: true, c: r.candidates } : { ok: false, why: `${r.reason}${r.detail ? `: ${r.detail}` : ''}` };
  };
  const checks: ProofCheck[] = [];
  try {
    // P1
    const lint = lintModuleSource(readFileSync(file, 'utf8'));
    if (v.codeHash.toLowerCase() !== codeHash.toLowerCase()) lint.push(`manifest codeHash ${v.codeHash} is stale (file hashes to ${codeHash})`);
    checks.push({ id: 'P1', pass: lint.length === 0, detail: lint.length ? lint.join('; ') : 'imports and APIs clean; codeHash matches' });

    // P2
    const pools = m.pools.map(p => p.address.toLowerCase());
    const matched = lessonsMatching(pools, { status: 'active' });
    const failures: string[] = [];
    let ran = 0;
    for (const l of matched) {
      const f = l.fixture;
      if (!f || !f.pools.some(p => pools.includes(p.toLowerCase()))) continue;
      ran++;
      const r = await run(f.snapshot);
      if (!r.ok) failures.push(`${l.id}: ${r.why}`);
      else if ((f.expect === 'hold') !== (r.c.length === 0)) failures.push(`${l.id}: expected ${f.expect}, module ${r.c.length ? 'fired' : 'held'}`);
    }
    const noFixture = matched.filter(l => !l.fixture).map(l => l.id);
    checks.push({ id: 'P2', pass: failures.length === 0, detail: failures.length ? failures.join('; ') : `${ran} lesson fixture(s) passed`, warnings: noFixture.length ? [`active lessons on these pools without a fixture (read them): ${noFixture.slice(0, 10).join(', ')}`] : undefined });

    // P3
    const winners = readWinners(id);
    const outputs: Candidate[] = [];
    let seen = 0;
    const errs: string[] = [];
    for (const w of winners) {
      const r = await run(w.snapshot);
      if (!r.ok) { errs.push(`${w.tx.slice(0, 10)}: ${r.why}`); continue; }
      if (r.c.length) { seen++; outputs.push(...r.c); }
    }
    const provenOn = winners.length === 0 ? provenElsewhere(id, codeHash) : undefined;
    checks.push({
      id: 'P3', pass: (winners.length > 0 && seen > 0 && errs.length === 0) || provenOn !== undefined,
      detail: provenOn ? `no winners captured on this route yet; identical bytes passed P3 on ${provenOn} (baseline port)`
        : winners.length === 0 ? `no captured winners: run \`npx tsx scripts/desk-manager.ts capture ${id}\`` : `fired on ${seen}/${winners.length} winner snapshots${errs.length ? `; errors: ${errs.join('; ')}` : ''}`,
    });

    // P4
    const p4: string[] = [];
    for (const c of outputs) if (c.sizeUsd !== undefined && c.sizeUsd > m.limits.maxFlashUsd) p4.push(`sizeUsd ${c.sizeUsd} > maxFlashUsd ${m.limits.maxFlashUsd}`);
    const base = winners[0]?.snapshot ?? (provenOn ? syntheticSnapshot(m) : undefined);
    if (base) {
      const ref = base.pools.length >= 3 ? 1 : (base.pools.find(p => p.price !== null)?.price ?? null);
      const flat: Snapshot = { ...base, pools: base.pools.map(p => ({ ...p, price: p.price === null ? null : ref })) };
      const r = await run(flat);
      if (!r.ok) p4.push(`zero-spread snapshot: ${r.why}`);
      else if (r.c.length) p4.push('fires on a zero-spread snapshot (would pay gas for nothing)');
    } else p4.push('no winner snapshot to derive the zero-spread check from');
    checks.push({ id: 'P4', pass: p4.length === 0, detail: p4.length ? p4.join('; ') : 'sizes within limits; holds at zero spread' });
  } finally {
    await host.close();
  }
  const proof: Proof = { id, version, codeHash, pass: checks.every(c => c.pass), at: new Date().toISOString(), checks };
  const proofFile = `v${version}.proof.json`;
  writeJsonAtomic(join(strategyDir(id), proofFile), proof);
  recordProof(m, version, proof.pass, proof.at, proofFile);
  return proof;
}

/** Another strategy whose manifest has these exact bytes with a passing proof that ran P3 on real winners. */
function provenElsewhere(id: string, codeHash: string): string | undefined {
  for (const other of listManifests()) {
    if (other.id === id) continue;
    for (const v of other.versions) {
      if (v.codeHash.toLowerCase() !== codeHash.toLowerCase() || !v.proof?.pass) continue;
      try {
        const p = JSON.parse(readFileSync(join(strategyDir(other.id), v.proof.file), 'utf8')) as Proof;
        const p3 = p.checks.find(c => c.id === 'P3');
        if (p.pass && p3?.pass && p3.detail.startsWith('fired on')) return `${other.id} v${v.version}`;
      } catch { continue; /* unreadable proof file: not evidence */ }
    }
  }
  return undefined;
}

/** Zero-spread input for P4 when the route has no winner snapshot: every priced pool at the same price. */
function syntheticSnapshot(m: Manifest): Snapshot {
  return {
    chain: m.chain, block: 0, flashIsToken0: m.route.flashToken.toLowerCase() < m.route.intermediateToken.toLowerCase(),
    pools: m.pools.map(p => ({ address: p.address, kind: p.kind as Snapshot['pools'][number]['kind'], venue: p.venue, fee: p.fee, price: p.kind === 'pmm' || p.kind === 'v4-hook' ? null : 1 })),
  };
}

function recordProof(m: Manifest, version: number, pass: boolean, at: string, file: string): void {
  const v = m.versions.find(x => x.version === version)!;
  v.proof = { pass, at, file };
  writeManifest(m);
}

/** Used by desk-manager arm: a version may enter the book only with a passing proof for its exact bytes. */
export function readPassingProof(id: string, version: number): Proof {
  const p = JSON.parse(readFileSync(join(strategyDir(id), `v${version}.proof.json`), 'utf8')) as Proof;
  const v = readManifest(id).versions.find(x => x.version === version);
  if (!v) throw new Error(`${id} has no version ${version} in its manifest`);
  const current = moduleCodeHash(resolveModulePath(`${id}/${v.file}`));
  if (!p.pass) throw new Error(`${id} v${version} proof did not pass: ${p.checks.filter(c => !c.pass).map(c => `${c.id} ${c.detail}`).join(' | ')}`);
  if (p.codeHash.toLowerCase() !== current.toLowerCase()) throw new Error(`${id} v${version} changed after its proof (re-run ws:strategy prove)`);
  return p;
}
