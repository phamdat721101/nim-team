/**
 * Declarative venue registry & unknown-venue candidate extractor.
 * Allows defi-workspace to register new DeFi trading protocols (Balancer V3, Curve NG, Fluid DEX,
 * Tempo DEX, custom RFQ solvers) without editing closed TypeScript unions, while keeping un-bound
 * protocol kinds fail-closed to `research`/`paper` only.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { keccak256, toBytes } from 'viem';
import type { WinnerGroup } from '../strategy/winners.ts';

export type QuoterType = 'quoter-v2' | 'eth-call-sim';

export interface VenueSpec {
  id: string;
  kind: string;
  chains: string[];
  vaultAddress?: string;
  quoterType: QuoterType;
  researchOnly: boolean;
  swapSignatures: string[];
}

export interface VenueRegistry {
  schemaVersion: number;
  updatedAt: string;
  venues: VenueSpec[];
}

export interface UnknownVenueCandidate {
  target: string;
  selector: string;
  venues: string[];
  winners: number;
  medianNetUsd: number;
  totalNetUsd: number;
  sampleTxs: string[];
}

const DEFAULT_REGISTRY_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../..',
  'config/registries/venues.json',
);

let cachedRegistry: VenueRegistry | undefined;

/** Load the declarative venue registry from disk (cached by default). */
export function loadVenueRegistry(registryPath = DEFAULT_REGISTRY_PATH): VenueRegistry {
  if (registryPath === DEFAULT_REGISTRY_PATH && cachedRegistry) return cachedRegistry;
  const raw = JSON.parse(readFileSync(registryPath, 'utf8')) as VenueRegistry;
  if (raw.schemaVersion !== 1 || !Array.isArray(raw.venues)) {
    throw new Error(`Invalid venue registry at ${registryPath}`);
  }
  if (registryPath === DEFAULT_REGISTRY_PATH) cachedRegistry = raw;
  return raw;
}

/** Compute keccak256 topic0 hashes for all swapSignatures of a venue. */
export function topicsForVenue(v: VenueSpec): string[] {
  return v.swapSignatures.map(sig => keccak256(toBytes(sig)).toLowerCase());
}

/** Find all registered venues whose swapSignatures match the given event topic0. */
export function findVenuesByTopic(topic0: string, registry = loadVenueRegistry()): VenueSpec[] {
  const t = topic0.toLowerCase();
  return registry.venues.filter(v => topicsForVenue(v).includes(t));
}

/** Return true if a pool kind is restricted to research/paper stages only (no live sends). */
export function isResearchOnlyKind(kind: string, registry = loadVenueRegistry()): boolean {
  const matching = registry.venues.filter(v => v.kind === kind);
  if (matching.length === 0) return true; // Fail closed for unknown kinds
  return matching.every(v => v.researchOnly);
}

/** List all registered venue IDs, optionally filtered by chain. */
export function listVenuesForChain(chain?: string, registry = loadVenueRegistry()): VenueSpec[] {
  if (!chain) return registry.venues;
  return registry.venues.filter(v => v.chains.includes(chain));
}

/**
 * Promote recurring profitable `dex-arb-unknown-venue` groups from `winners.ts`
 * into structured `UnknownVenueCandidate` records for adapter scaffolding.
 */
export function extractUnknownVenueCandidates(
  groups: WinnerGroup[],
  opts: { minWinners?: number; minMedianNetUsd?: number } = {},
): UnknownVenueCandidate[] {
  const minWinners = opts.minWinners ?? 3;
  const minMedianNetUsd = opts.minMedianNetUsd ?? 0.5;
  return groups
    .filter(
      g =>
        g.kind === 'dex-arb-unknown-venue' &&
        g.winners >= minWinners &&
        g.medianNetUsd >= minMedianNetUsd &&
        g.venues.length > 0,
    )
    .map(g => ({
      target: g.to,
      selector: g.selector,
      venues: g.venues,
      winners: g.winners,
      medianNetUsd: g.medianNetUsd,
      totalNetUsd: g.netUsd,
      sampleTxs: g.sample,
    }))
    .sort((a, b) => b.totalNetUsd - a.totalNetUsd);
}
