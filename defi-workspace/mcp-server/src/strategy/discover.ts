/**
 * Discovery: market data -> candidate token pairs -> research rows -> paper or drop. Pure decisions only;
 * the desk-manager autopilot does the I/O (market fetch, pool enumeration, ground truth, token probes, book writes).
 *
 * Evidence rules, each from a recorded lesson (.nim/lessons.jsonl):
 *  - Rank by what competitors were paid on-chain, not by quoted spreads: resting spreads on crowded majors lose
 *    (mcp-arb-universe-zero-cycle-proof-and-uncrowded-lending-rollovers-20261127).
 *  - Fresh tokens are not edge by themselves (base-round62-meme-anti-honeypot-resting-trilemma-20261025): a row
 *    reaches paper only after ground truth shows cross-pool arbs on repeated reviews.
 *  - Token tax can be pair-specific (pair-specific-token-tax-defeats-sell-only-behavior-probe-20261113): the
 *    non-anchor token is probed buying from and selling into BOTH pools; any tax, block or unknown rejects it.
 *  - Pools under an active depth-below-gas lesson are skipped.
 */
import type { Lesson } from './evidence.ts';

export type Chain = 'base' | 'arbitrum';
export interface MarketPair { chain: Chain; tokenA: string; tokenB: string; volumeH24Usd: number; reserveUsd: number; source: string }
export interface ResearchReview { at: string; crossTxs: number; netUsd: number }
export interface TokenProbe { status: 'OK' | 'TAXED' | 'BLOCKED' | 'UNKNOWN'; transfer_tax_bps: number | null }
export type ResearchVerdict = { verdict: 'promote' | 'drop' | 'keep'; why: string };

export const DISCOVERY = {
  /** Research rows the autopilot keeps at once (each costs one bounded ground-truth window per review). */
  maxResearch: 8,
  /** New market pairs hunted per discovery run. */
  maxNewPairs: 4,
  /** Reviews with cross-pool arbs needed before research -> paper (the hunt row's promoteWhen). */
  promoteReviews: 2,
  /** Consecutive empty reviews before a research row is dropped (the hunt row's killWhen). */
  dropReviews: 3,
  /** Pools thinner than this are not worth a ground-truth window. */
  minReserveUsd: 50_000,
  /** Rejected tokens are retried after this long (a tax can be switched off; a probe can be fixed). */
  rejectTtlMs: 7 * 86_400_000,
} as const;

const geckoNetwork: Record<Chain, string> = { base: 'base', arbitrum: 'arbitrum' };
export const geckoPoolUrls = (chain: Chain): string[] => [
  `https://api.geckoterminal.com/api/v2/networks/${geckoNetwork[chain]}/pools?page=1&sort=h24_volume_usd_desc`,
  `https://api.geckoterminal.com/api/v2/networks/${geckoNetwork[chain]}/trending_pools?page=1`,
];

/** GeckoTerminal pool list -> pairs. Addresses come from relationship ids (`<network>_<address>`); malformed rows are skipped. */
export function parseGeckoPools(json: unknown, chain: Chain, source: string): MarketPair[] {
  const rows = (json as { data?: unknown[] })?.data;
  if (!Array.isArray(rows)) return [];
  const addr = (id: unknown) => {
    const m = /^[a-z0-9-]+_(0x[0-9a-fA-F]{40})$/.exec(String(id ?? ''));
    return m ? m[1]!.toLowerCase() : undefined;
  };
  const out: MarketPair[] = [];
  for (const r of rows as { attributes?: Record<string, unknown>; relationships?: Record<string, { data?: { id?: string } }> }[]) {
    const a = addr(r.relationships?.base_token?.data?.id), b = addr(r.relationships?.quote_token?.data?.id);
    if (!a || !b || a === b) continue;
    const vol = Number((r.attributes?.volume_usd as Record<string, unknown> | undefined)?.h24);
    const reserve = Number(r.attributes?.reserve_in_usd);
    out.push({ chain, tokenA: a, tokenB: b, volumeH24Usd: Number.isFinite(vol) ? vol : 0, reserveUsd: Number.isFinite(reserve) ? reserve : 0, source });
  }
  return out;
}

/** Hosted flashloan MCP (public, auth none, stateless; 6 computations/min). Override with DW_FLASHLOAN_MCP_URL, 'off' disables. */
export const FLASHLOAN_MCP_URL = 'https://mcp.overguild.com';

/** JSON-RPC body for one flashloan MCP tool call. */
export const mcpCall = (name: string, args: Record<string, unknown>) =>
  JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } });

/** The tool's own envelope ({ ok, data, error }) from a JSON or SSE-framed MCP response; undefined when malformed. */
export function parseMcpEnvelope(body: string): { ok: boolean; data?: unknown; error?: { code?: string } } | undefined {
  const raw = body.split('\n').filter(l => l.startsWith('data: ')).map(l => l.slice(6)).join('') || body;
  try {
    const rpc = JSON.parse(raw) as { result?: { content?: { text?: string }[] } };
    const text = rpc.result?.content?.[0]?.text;
    return text ? JSON.parse(text) : undefined;
  } catch { return undefined; }
}

/**
 * flashloan_get_token_movers v2 -> pairs of each ranked token against `anchor`. Movers carry tokens, not pools: the
 * hunt finds the pools. Liquidity was filtered server-side at `minLiquidityUsd`, so that is the reserve we record.
 */
export function parseMcpMovers(data: unknown, chain: Chain, anchor: string, minLiquidityUsd: number): MarketPair[] {
  const chains = (data as { chains?: { network?: string; tokens?: { token_id?: string; signals?: { volume_h24_usd?: string | number } }[] }[] })?.chains;
  if (!Array.isArray(chains)) return [];
  const out: MarketPair[] = [];
  for (const c of chains) {
    if (c.network !== chain) continue;
    for (const t of c.tokens ?? []) {
      const m = /erc20:(0x[0-9a-fA-F]{40})$/.exec(String(t.token_id ?? ''));
      if (!m) continue;
      const vol = Number(t.signals?.volume_h24_usd);
      out.push({ chain, tokenA: m[1]!.toLowerCase(), tokenB: anchor.toLowerCase(), volumeH24Usd: Number.isFinite(vol) ? vol : 0, reserveUsd: minLiquidityUsd, source: 'flashloan-mcp:movers' });
    }
  }
  return out;
}

export const pairKeyOf =(a: string, b: string) => [a.toLowerCase(), b.toLowerCase()].sort().join('|');

/**
 * Candidate pairs to hunt: one side must be a flash anchor (priceable in USD and borrowable), the pair is not
 * already on the book, no token is under an unexpired rejection, the pool is deep enough. Volume-ranked, deduped.
 */
export function selectCandidates(pairs: MarketPair[], o: {
  anchors: string[]; bookedTokenPairs: Set<string>; rejected: Record<string, { at: string }>; now: number; max: number;
}): MarketPair[] {
  const anchors = new Set(o.anchors.map(x => x.toLowerCase()));
  const blocked = (t: string) => { const r = o.rejected[t.toLowerCase()]; return !!r && o.now - Date.parse(r.at) < DISCOVERY.rejectTtlMs; };
  const best = new Map<string, MarketPair>();
  for (const p of pairs) {
    if (!anchors.has(p.tokenA) && !anchors.has(p.tokenB)) continue;
    if (anchors.has(p.tokenA) && anchors.has(p.tokenB)) continue; // anchor/anchor majors: the crowded set the book already covers
    if (p.reserveUsd < DISCOVERY.minReserveUsd || blocked(p.tokenA) || blocked(p.tokenB)) continue;
    const k = pairKeyOf(p.tokenA, p.tokenB);
    if (o.bookedTokenPairs.has(k)) continue;
    const prev = best.get(k);
    if (!prev || p.volumeH24Usd > prev.volumeH24Usd) best.set(k, p);
  }
  return [...best.values()].sort((x, y) => y.volumeH24Usd - x.volumeH24Usd).slice(0, Math.max(0, o.max));
}

export interface TriangularCandidate { chain: Chain; tokens: [string, string, string]; minLegVolumeUsd: number; minReserveUsd: number; unbookedLegs: number }

/**
 * 3-token triangular anchor cycles (e.g. USDC -> WBTC -> WETH -> USDC) skipped by 2-pool `selectCandidates`.
 * Requires all 3 legs >= `minReserveUsd` and at least one leg not on an active book route.
 */
export function selectTriangularCandidates(pairs: MarketPair[], o: {
  anchors: string[]; bookedTokenPairs: Set<string>; rejected: Record<string, { at: string }>; now: number; max: number;
}): TriangularCandidate[] {
  const anchors = [...new Set(o.anchors.map(x => x.toLowerCase()))];
  const anchorSet = new Set(anchors);
  const blocked = (t: string) => { const r = o.rejected[t.toLowerCase()]; return !!r && o.now - Date.parse(r.at) < DISCOVERY.rejectTtlMs; };
  const leg = new Map<string, MarketPair>();
  for (const p of pairs) {
    const a = p.tokenA.toLowerCase(), b = p.tokenB.toLowerCase();
    if (!anchorSet.has(a) || !anchorSet.has(b) || a === b) continue;
    if (p.reserveUsd < DISCOVERY.minReserveUsd || blocked(a) || blocked(b)) continue;
    const k = pairKeyOf(a, b);
    const prev = leg.get(k);
    if (!prev || p.volumeH24Usd > prev.volumeH24Usd) leg.set(k, p);
  }
  const out: TriangularCandidate[] = [];
  for (let i = 0; i < anchors.length; i++) {
    for (let j = i + 1; j < anchors.length; j++) {
      for (let k = j + 1; k < anchors.length; k++) {
        const a = anchors[i]!, b = anchors[j]!, c = anchors[k]!;
        const ab = leg.get(pairKeyOf(a, b)), bc = leg.get(pairKeyOf(b, c)), ca = leg.get(pairKeyOf(c, a));
        if (!ab || !bc || !ca) continue;
        const unbookedLegs = [pairKeyOf(a, b), pairKeyOf(b, c), pairKeyOf(c, a)].filter(x => !o.bookedTokenPairs.has(x)).length;
        if (unbookedLegs === 0) continue;
        out.push({
          chain: ab.chain,
          tokens: [a, b, c],
          minLegVolumeUsd: Math.min(ab.volumeH24Usd, bc.volumeH24Usd, ca.volumeH24Usd),
          minReserveUsd: Math.min(ab.reserveUsd, bc.reserveUsd, ca.reserveUsd),
          unbookedLegs,
        });
      }
    }
  }
  return out.sort((x, y) => y.minLegVolumeUsd - x.minLegVolumeUsd).slice(0, Math.max(0, o.max));
}

/** Pool pairs an active depth-below-gas lesson already says not to fire on. */
export function depthLessonPools(lessons: Lesson[]): Set<string> {
  const out = new Set<string>();
  for (const l of lessons) {
    if (l.status !== 'active' || l.mistake !== 'DEPTH_BELOW_GAS') continue;
    const pools = (l.pools as string[] | undefined) ?? [];
    if (pools.length === 2) out.add(pairKeyOf(pools[0]!, pools[1]!));
  }
  return out;
}

/** Every probe of the non-anchor token must be a clean OK at 0 bps; anything else rejects (fail closed). */
export function tokenVerdict(probes: TokenProbe[]): { ok: boolean; reason: string } {
  if (probes.length === 0) return { ok: false, reason: 'NO_PROBE' };
  const bad = probes.find(p => p.status !== 'OK' || (p.transfer_tax_bps ?? 0) > 0);
  if (!bad) return { ok: true, reason: 'OK' };
  return { ok: false, reason: bad.status === 'OK' || bad.status === 'TAXED' ? `TAXED_${bad.transfer_tax_bps}BPS` : bad.status };
}

/** research -> paper after `promoteReviews` reviews with competitor arbs; dropped after `dropReviews` empty reviews in a row. */
export function researchVerdict(reviews: ResearchReview[]): ResearchVerdict {
  const hits = reviews.filter(r => r.crossTxs > 0);
  if (hits.length >= DISCOVERY.promoteReviews) {
    return { verdict: 'promote', why: `competitor cross-pool arbs on ${hits.length}/${reviews.length} reviews (${hits.reduce((a, r) => a + r.crossTxs, 0)} txs, $${hits.reduce((a, r) => a + r.netUsd, 0).toFixed(3)} net after their gas)` };
  }
  const tail = reviews.slice(-DISCOVERY.dropReviews);
  if (tail.length === DISCOVERY.dropReviews && tail.every(r => r.crossTxs === 0)) {
    return { verdict: 'drop', why: `0 cross-pool arbs on ${DISCOVERY.dropReviews} consecutive reviews` };
  }
  return { verdict: 'keep', why: `${hits.length}/${DISCOVERY.promoteReviews} reviews with arbs so far` };
}
