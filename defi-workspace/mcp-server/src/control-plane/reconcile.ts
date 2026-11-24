import type { Caip2, Hex, LedgerEntry, MicroUsd, PriceSource } from '../types.ts';
import type { Registry } from '../config/registry.ts';
import { evmCaip19, newTraceId, toMicroUsd, weiToMicroUsd } from '../util.ts';

const TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const WETH_DEPOSIT = '0xe1fffcc4923d04b559f4d29a8bfc6cda04eb5b0d3c460751c2402c5c5cc9109c';
const WETH_WITHDRAWAL = '0x7fcf532c15f0a6db0bd6d0e038bea71d30d808c7d98cb3bf7268a95bf5081b65';

export interface ReceiptLog { address: string; topics: string[]; data: string }
export interface ReceiptLike {
  transactionHash: Hex; blockNumber: bigint | number; status: 'success' | 'reverted';
  gasUsed: bigint | string; effectiveGasPrice: bigint | string; l1Fee?: bigint | string | null; logs: ReceiptLog[];
}
export interface ReconcileInput {
  chain: Caip2; receipt: ReceiptLike;
  holders: string[];                       // {executor, eoa}: whose net token flow counts as ours
  nativeUsdMicro: MicroUsd;
  priceMicroUsd: (caip19: string) => { price: MicroUsd; source: PriceSource } | undefined;
  registry: Registry;
  expectedNetMicroUsd?: MicroUsd;          // from the Decision, for simVsRealBps
  traceId?: string; ts?: number;
}

const topicAddr = (t: string | undefined): string => (t ? `0x${t.slice(26)}`.toLowerCase() : '');

/**
 * Receipt -> LedgerEntry (INV-03: the only way profit is recorded).
 * Rules ported from lane-4 evidence/nov-uniswapx/reprice.py:
 *  - net ERC-20 flow into/out of `holders`;
 *  - WETH9-style Deposit/Withdrawal counted for tokens flagged `weth-deposit-withdrawal`;
 *  - `native-wrapper` tokens (ERC20ETH) excluded (they mirror native ETH → double count);
 *  - any non-zero delta we cannot price makes the entry `unpriced` (never guessed).
 */
export function reconcile(input: ReconcileInput): LedgerEntry {
  const { chain, receipt, registry } = input;
  const chainId = Number(chain.split(':')[1]);
  const holders = new Set(input.holders.map((h) => h.toLowerCase()));
  const deltas = new Map<string, bigint>();
  const add = (token: string, v: bigint) => {
    const id = evmCaip19(chainId, token);
    deltas.set(id, (deltas.get(id) ?? 0n) + v);
  };

  for (const log of receipt.logs) {
    const token = log.address.toLowerCase();
    const entry = registry.get(evmCaip19(chainId, token));
    if (entry?.flags.nonStandardEvents === 'native-wrapper') continue;
    const t0 = log.topics[0]?.toLowerCase();
    const value = log.data && log.data !== '0x' ? BigInt(log.data.slice(0, 66)) : 0n;
    if (t0 === TRANSFER && log.topics.length === 3) {
      const from = topicAddr(log.topics[1]); const to = topicAddr(log.topics[2]);
      if (holders.has(to) && !holders.has(from)) add(token, value);
      if (holders.has(from) && !holders.has(to)) add(token, -value);
    } else if (entry?.flags.nonStandardEvents === 'weth-deposit-withdrawal' && log.topics.length === 2) {
      const who = topicAddr(log.topics[1]);
      if (!holders.has(who)) continue;
      if (t0 === WETH_DEPOSIT) add(token, value);
      if (t0 === WETH_WITHDRAWAL) add(token, -value);
    }
  }

  const gasCostWei = BigInt(receipt.gasUsed) * BigInt(receipt.effectiveGasPrice);
  const l1FeeWei = receipt.l1Fee ? BigInt(receipt.l1Fee) : 0n;
  let net: MicroUsd = -weiToMicroUsd(gasCostWei + l1FeeWei, input.nativeUsdMicro);
  let priceSource: PriceSource = 'peg';
  const tokenDeltas: LedgerEntry['tokenDeltas'] = [];
  for (const [asset, raw] of deltas) {
    if (raw === 0n) continue;
    tokenDeltas.push({ asset, raw: raw.toString() });
    const dec = registry.get(asset)?.decimals;
    const p = input.priceMicroUsd(asset);
    if (dec === undefined || !p) { priceSource = 'unpriced'; continue; }
    net += toMicroUsd(raw, dec, p.price);
    if (priceSource !== 'unpriced' && p.source !== 'peg') priceSource = p.source;
  }
  if (priceSource === 'unpriced') net = -weiToMicroUsd(gasCostWei + l1FeeWei, input.nativeUsdMicro); // only the certain part

  const simVsRealBps = input.expectedNetMicroUsd && input.expectedNetMicroUsd !== 0 && priceSource !== 'unpriced'
    ? Math.round(((input.expectedNetMicroUsd - net) * 10_000) / Math.abs(input.expectedNetMicroUsd)) : undefined;

  return {
    v: 1, traceId: input.traceId ?? newTraceId(), ts: input.ts ?? Date.now(), chain,
    txHash: receipt.transactionHash, block: Number(receipt.blockNumber), status: receipt.status,
    gasCostWei: gasCostWei.toString(), l1FeeWei: l1FeeWei.toString(),
    tokenDeltas, realizedNetMicroUsd: net, priceSource, simVsRealBps,
  };
}
