/**
 * Oracle classifier for Morpho Blue market oracles (MorphoChainlinkOracleV2-style).
 *
 * Why: on Base/Arbitrum most liquidation value sits behind Chainlink SVR feeds
 * (`DualAggregator`), where the price update and the liquidation land in the same
 * auction-winning tx. Public polling cannot win those. Each market must be routed
 * to the lane that can actually win it:
 *   - svr           -> SVR/Atlas lane (or skip in the public lane)
 *   - push          -> feed-update trigger lane (react in the update block)
 *   - fixed         -> interest-drift lane (HF moves only with borrow interest)
 *   - exchange-rate -> drift lane on (borrow APY - vault/rate yield)
 *   - custom        -> DEX/TWAP or bespoke feed: treat as manipulable, verify manually
 *   - unknown       -> could not read the oracle
 *
 * Read-only. Inject any viem PublicClient. No secrets, no new dependencies.
 */
import { type Address, type PublicClient, parseAbi, zeroAddress } from 'viem';

export type OracleClass = 'svr' | 'push' | 'fixed' | 'exchange-rate' | 'custom' | 'unknown';

export interface FeedInfo {
  slot: string;              // BASE_FEED_1, QUOTE_FEED_1, ...
  feed: Address;             // the proxy/feed the oracle reads
  aggregator: Address | null; // underlying aggregator (event source for updates)
  typeAndVersion: string | null;
  description: string | null;
}

/**
 * Primary/backup wrapper oracles (seen on Robinhood USDe/USDG): the market uses
 * `currentOracle()`; anyone can `challenge()` when primary and backup deviate by more
 * than `deviationThreshold`, and after `challengeTimelockSec` the backup becomes current.
 * A switch can reprice every position in the market at once -> event-time lane.
 */
export interface WrapperInfo {
  current: Address;
  backup: Address | null;
  backupClass: OracleClass | null;
  deviationThreshold: bigint | null; // 1e18 = 100%
  deviation: bigint | null;
  isDeviant: boolean | null;
  challengeTimelockSec: bigint | null;
  challengeExpiresAt: bigint | null;
}

export interface OracleClassification {
  oracle: Address;
  class: OracleClass;
  feeds: FeedInfo[];
  hasVault: boolean;
  /** Aggregators whose AnswerUpdated events signal a price change for this oracle. */
  updateSources: Address[];
  /** True if any feed is delivered through a Chainlink SVR DualAggregator (updates are auctioned). */
  svrDelivered: boolean;
  /** Set when the oracle is a primary/backup wrapper; `class` is the current oracle's class. */
  wrapper?: WrapperInfo;
}

const MORPHO_ORACLE_ABI = parseAbi([
  'function BASE_FEED_1() view returns (address)',
  'function BASE_FEED_2() view returns (address)',
  'function QUOTE_FEED_1() view returns (address)',
  'function QUOTE_FEED_2() view returns (address)',
  'function BASE_VAULT() view returns (address)',
  'function QUOTE_VAULT() view returns (address)',
]);

const FEED_ABI = parseAbi([
  'function aggregator() view returns (address)',
  'function typeAndVersion() view returns (string)',
  'function description() view returns (string)',
]);

const WRAPPER_ABI = parseAbi([
  'function currentOracle() view returns (address)',
  'function backupOracle() view returns (address)',
  'function deviationThreshold() view returns (uint256)',
  'function getDeviation() view returns (uint256)',
  'function isDeviant() view returns (bool)',
  'function challengeTimelockDuration() view returns (uint256)',
  'function challengeExpiresAt() view returns (uint256)',
]);

const FEED_SLOTS = ['BASE_FEED_1', 'BASE_FEED_2', 'QUOTE_FEED_1', 'QUOTE_FEED_2'] as const;
const VAULT_SLOTS = ['BASE_VAULT', 'QUOTE_VAULT'] as const;

async function tryRead<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch {
    return null;
  }
}

async function readFeed(client: PublicClient, slot: string, feed: Address): Promise<FeedInfo> {
  const read = (functionName: 'aggregator' | 'typeAndVersion' | 'description', address: Address) =>
    tryRead(() => client.readContract({ address, abi: FEED_ABI, functionName }) as Promise<any>);

  const aggregator = (await read('aggregator', feed)) as Address | null;
  const typeAndVersion =
    ((aggregator ? await read('typeAndVersion', aggregator) : null) as string | null) ??
    ((await read('typeAndVersion', feed)) as string | null);
  const description = (await read('description', feed)) as string | null;
  return { slot, feed, aggregator, typeAndVersion, description };
}

/** Pure decision step, exported for tests. */
export function decideClass(feeds: FeedInfo[], hasVault: boolean): OracleClass {
  if (feeds.length === 0) return hasVault ? 'exchange-rate' : 'fixed';
  const types = feeds.map(f => f.typeAndVersion ?? '');
  const descs = feeds.map(f => (f.description ?? '').toLowerCase());
  // Economic type first: an exchange-rate feed drifts slowly even when Chainlink
  // delivers it through a DualAggregator (see `svrDelivered`).
  if (descs.some(d => d.includes('exchange rate'))) return 'exchange-rate';
  // Any non-Chainlink leg (e.g. "Uniswap V3 Pool Price in USD") makes the price DEX-driven
  // and manipulable; that dominates even if another leg is an SVR feed.
  if (types.some(t => !/Aggregator/.test(t))) return 'custom';
  if (types.some(t => t.startsWith('DualAggregator'))) return 'svr';
  if (types.some(t => t.includes('OCR2Aggregator') || t.includes('OffchainAggregator'))) return 'push';
  return 'custom';
}

async function readWrapper(client: PublicClient, oracle: Address) {
  const r = <T>(functionName: string) =>
    tryRead(() => client.readContract({ address: oracle, abi: WRAPPER_ABI, functionName: functionName as any }) as Promise<T>);
  const current = await r<Address>('currentOracle');
  if (!current || current === zeroAddress) return null;
  return {
    current,
    backup: await r<Address>('backupOracle'),
    deviationThreshold: await r<bigint>('deviationThreshold'),
    deviation: await r<bigint>('getDeviation'),
    isDeviant: await r<boolean>('isDeviant'),
    challengeTimelockSec: await r<bigint>('challengeTimelockDuration'),
    challengeExpiresAt: await r<bigint>('challengeExpiresAt'),
  };
}

export async function classifyMorphoOracle(client: PublicClient, oracle: Address, depth = 0): Promise<OracleClassification> {
  // Primary/backup wrapper: classify the current oracle, and report the backup and switch rule.
  if (depth < 2) {
    const w = await readWrapper(client, oracle);
    if (w) {
      const cur = await classifyMorphoOracle(client, w.current, depth + 1);
      const bak = w.backup && w.backup !== zeroAddress ? await classifyMorphoOracle(client, w.backup, depth + 1) : null;
      return {
        ...cur,
        oracle,
        updateSources: [...cur.updateSources, ...(bak?.updateSources ?? [])],
        svrDelivered: cur.svrDelivered,
        wrapper: { ...w, backupClass: bak?.class ?? null },
      };
    }
  }

  const readAddr = (functionName: (typeof FEED_SLOTS)[number] | (typeof VAULT_SLOTS)[number]) =>
    tryRead(() => client.readContract({ address: oracle, abi: MORPHO_ORACLE_ABI, functionName }) as Promise<Address>);

  const feedAddrs = await Promise.all(FEED_SLOTS.map(s => readAddr(s)));
  const vaultAddrs = await Promise.all(VAULT_SLOTS.map(s => readAddr(s)));

  // Not a MorphoChainlinkOracleV2 at all (every getter reverted): we cannot classify it.
  if (feedAddrs.every(a => a === null) && vaultAddrs.every(a => a === null)) {
    return { oracle, class: 'unknown', feeds: [], hasVault: false, updateSources: [], svrDelivered: false };
  }

  const feeds: FeedInfo[] = [];
  for (let i = 0; i < FEED_SLOTS.length; i++) {
    const addr = feedAddrs[i];
    if (addr && addr !== zeroAddress) feeds.push(await readFeed(client, FEED_SLOTS[i], addr));
  }
  const hasVault = vaultAddrs.some(a => a && a !== zeroAddress);
  const cls = decideClass(feeds, hasVault);
  const updateSources = feeds
    .filter(f => f.aggregator && (f.typeAndVersion ?? '').length > 0)
    .map(f => f.aggregator as Address);
  const svrDelivered = feeds.some(f => (f.typeAndVersion ?? '').startsWith('DualAggregator'));
  return { oracle, class: cls, feeds, hasVault, updateSources, svrDelivered };
}

/** Classify many oracles once, with an in-memory cache (oracles are immutable per market). */
export class OracleClassifier {
  private cache = new Map<string, OracleClassification>();
  constructor(private client: PublicClient) {}

  async classify(oracle: Address): Promise<OracleClassification> {
    const key = oracle.toLowerCase();
    const hit = this.cache.get(key);
    if (hit) return hit;
    const res = await classifyMorphoOracle(this.client, oracle);
    if (res.class !== 'unknown') this.cache.set(key, res);
    return res;
  }

  async classifyAll(oracles: Address[], concurrency = 6): Promise<Map<string, OracleClassification>> {
    const unique = Array.from(new Set(oracles.map(o => o.toLowerCase()))) as Address[];
    const out = new Map<string, OracleClassification>();
    for (let i = 0; i < unique.length; i += concurrency) {
      const batch = await Promise.all(unique.slice(i, i + concurrency).map(o => this.classify(o)));
      batch.forEach(r => out.set(r.oracle.toLowerCase(), r));
    }
    return out;
  }
}
