import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Caip19, StrategyParams, TokenRegistryEntry } from '../types.ts';
import { hashOf } from '../util.ts';

export class Registry {
  private readonly byId = new Map<Caip19, TokenRegistryEntry>();
  constructor(entries: TokenRegistryEntry[]) {
    for (const e of entries) {
      const id = normalizeCaip19(e.caip19);
      if (this.byId.has(id)) throw new Error(`registry: duplicate ${id}`);
      this.byId.set(id, { ...e, caip19: id });
    }
  }
  get(id: Caip19): TokenRegistryEntry | undefined { return this.byId.get(normalizeCaip19(id)); }
  all(): TokenRegistryEntry[] { return [...this.byId.values()]; }
  get size(): number { return this.byId.size; }
}

/** EVM addresses are case-insensitive; XRPL ids are case-sensitive and left alone. */
export const normalizeCaip19 = (id: string): string => (id.startsWith('eip155:') ? id.toLowerCase() : id);

export function loadRegistry(dir: string): Registry {
  const files = ['evm_canonical_tokens.json', 'xrpl_issuers.json', 'flare_fassets.json'];
  const entries: TokenRegistryEntry[] = [];
  for (const f of files) {
    const doc = JSON.parse(readFileSync(join(dir, f), 'utf8')) as { v: number; entries: TokenRegistryEntry[] };
    if (doc.v !== 1 || !Array.isArray(doc.entries)) throw new Error(`registry ${f}: bad document`);
    for (const e of doc.entries) validateEntry(e, f);
    entries.push(...doc.entries);
  }
  return new Registry(entries);
}

function validateEntry(e: TokenRegistryEntry, f: string): void {
  const ok = typeof e.caip19 === 'string' && typeof e.symbol === 'string' && Number.isInteger(e.decimals) && e.decimals >= 0 && e.decimals <= 36
    && ['native', 'erc20', 'xrpl-iou', 'xrpl-mpt', 'fasset'].includes(e.kind)
    && typeof e.flags?.feeOnTransfer === 'boolean' && typeof e.flags?.rebasing === 'boolean' && typeof e.flags?.blacklistable === 'boolean'
    && ['onchain-probe', 'docs', 'owner'].includes(e.verifiedBy) && typeof e.evidence === 'string';
  if (!ok) throw new Error(`registry ${f}: invalid entry ${JSON.stringify(e).slice(0, 120)}`);
  if (e.kind === 'xrpl-iou' && !e.issuer) throw new Error(`registry ${f}: IOU ${e.symbol} needs issuer`);
}

type Bounds = Record<string, { min: number; max: number; maxStepPct: number }>;

export function loadParams(path: string): { params: StrategyParams; paramsHash: string; bounds: Bounds } {
  const raw = JSON.parse(readFileSync(path, 'utf8')) as StrategyParams & { _bounds?: Bounds; _note?: string };
  const { _bounds, _note, ...params } = raw;
  void _note;
  if (params.v !== 1) throw new Error('strategy-params: v must be 1');
  if (!Number.isInteger(params.maxQuoteAgeMs) || !Number.isInteger(params.simToleranceBps)) throw new Error('strategy-params: integer fields');
  return { params, paramsHash: hashOf(params), bounds: _bounds ?? {} };
}
