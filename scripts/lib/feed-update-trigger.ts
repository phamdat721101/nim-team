/**
 * Feed-update trigger for push-oracle markets.
 *
 * Why: on push (OCR2) feeds the new price is public one block before anyone can
 * liquidate against it, so the race is won by reacting in that block. The
 * sentinel currently re-checks a borrower at most every 60 s, which misses it.
 * This module tells the caller *which oracles changed price since the last poll*,
 * so it can re-evaluate exactly those markets immediately (ignoring cooldowns).
 *
 * Source: `AnswerUpdated(int256,uint256,uint256)` emitted by Chainlink aggregators
 * (OCR2 and DualAggregator both emit it). Feed SVR aggregators too if you want to
 * log when SVR auctions settle; route only push markets to the public race.
 *
 * Read-only. Inject any viem PublicClient. No new dependencies.
 */
import { type Address, type PublicClient } from 'viem';

export const ANSWER_UPDATED_TOPIC =
  '0x0559884fd3a460db3073b7fc896cc77986f16e378210ded43186175bf646fc5f' as const;

export interface FeedUpdate {
  aggregator: Address;
  oracles: Address[];
  blockNumber: bigint;
  txHash: `0x${string}`;
  answer: bigint;
}

export interface PollResult {
  fromBlock: bigint;
  toBlock: bigint;
  updates: FeedUpdate[];
  /** Union of oracles to re-evaluate now. */
  oracles: Set<string>;
}

export class FeedUpdateTrigger {
  private lastBlock: bigint | null = null;
  private aggToOracles = new Map<string, Set<string>>();

  /**
   * @param client       viem PublicClient for the chain
   * @param maxRange     max blocks per poll (Base publicnode caps logs at 50k; keep it small)
   */
  constructor(private client: PublicClient, private maxRange = 2_000n) {}

  /** Register aggregator -> oracle mappings (from OracleClassifier.updateSources). */
  watch(aggregator: Address, oracle: Address): void {
    const key = aggregator.toLowerCase();
    if (!this.aggToOracles.has(key)) this.aggToOracles.set(key, new Set());
    this.aggToOracles.get(key)!.add(oracle.toLowerCase());
  }

  watchedAggregators(): Address[] {
    return Array.from(this.aggToOracles.keys()) as Address[];
  }

  /** Start from a specific block (e.g. head - N for a backfill check). Default: current head. */
  async init(fromBlock?: bigint): Promise<void> {
    this.lastBlock = fromBlock ?? (await this.client.getBlockNumber());
  }

  async poll(): Promise<PollResult> {
    if (this.lastBlock === null) await this.init();
    const head = await this.client.getBlockNumber();
    const fromBlock = this.lastBlock! + 1n;
    const empty: PollResult = { fromBlock, toBlock: head, updates: [], oracles: new Set() };
    const aggregators = this.watchedAggregators();
    if (head < fromBlock || aggregators.length === 0) {
      this.lastBlock = head;
      return empty;
    }

    const updates: FeedUpdate[] = [];
    let start = fromBlock;
    while (start <= head) {
      const end = start + this.maxRange - 1n < head ? start + this.maxRange - 1n : head;
      const logs = await this.client.request({
        method: 'eth_getLogs',
        params: [{
          address: aggregators,
          topics: [ANSWER_UPDATED_TOPIC],
          fromBlock: `0x${start.toString(16)}`,
          toBlock: `0x${end.toString(16)}`,
        }],
      }) as Array<{ address: Address; topics: `0x${string}`[]; blockNumber: `0x${string}`; transactionHash: `0x${string}` }>;
      for (const l of logs) {
        const oracles = Array.from(this.aggToOracles.get(l.address.toLowerCase()) ?? []) as Address[];
        const raw = BigInt(l.topics[1] ?? '0x0');
        const answer = raw >= 1n << 255n ? raw - (1n << 256n) : raw; // int256
        updates.push({ aggregator: l.address, oracles, blockNumber: BigInt(l.blockNumber), txHash: l.transactionHash, answer });
      }
      start = end + 1n;
    }
    this.lastBlock = head;
    const oracles = new Set<string>();
    updates.forEach(u => u.oracles.forEach(o => oracles.add(o.toLowerCase())));
    return { fromBlock, toBlock: head, updates, oracles };
  }
}
