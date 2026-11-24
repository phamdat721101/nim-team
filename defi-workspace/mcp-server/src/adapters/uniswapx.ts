import { computeDecayedAmount, decodeExclusivityOverrideBps, decodeOrderDeadline } from './uniswapx-order-decode.ts';
import type { Registry } from '../config/registry.ts';
import type { Caip2, IntentCandidate, Leg } from '../types.ts';
import { evmCaip19, newTraceId } from '../util.ts';

/** Shape of an order from https://api.uniswap.org/v2/orders (Dutch V3; fields we use). */
export interface ApiOrder {
  orderHash: string; encodedOrder: string; signature: string; chainId: number; swapper?: string; reactor?: string;
  deadline?: number; orderStatus?: string; type?: string;
  input: { token: string; startAmount: string; endAmount?: string; maxAmount?: string; curve?: { relativeBlocks?: number[]; relativeAmounts?: string[] } };
  outputs: { token: string; startAmount: string; endAmount?: string; minAmount?: string; recipient: string; curve?: { relativeBlocks?: number[]; relativeAmounts?: string[] } }[];
  cosignerData?: { decayStartBlock?: number; decayEndBlock?: number; exclusiveFiller?: string; exclusivityOverrideBps?: number;
    inputOverride?: string; outputOverrides?: string[] };
}

const DEFAULT_DECAY_BLOCKS = 25; // fallback when the API omits both decayEndBlock and curve.relativeBlocks

/**
 * Normalize an API order to an IntentCandidate at `block` (pure).
 * Amounts are Dutch-decayed at `block`; the override bps comes from encodedOrder (spec 01-C8).
 * Note: Dutch_V3 orders from /v2/orders use `minAmount` (outputs) / `maxAmount` (input) and `curve.relativeBlocks`.
 * Returns undefined when a token's decimals are unknown (S1 would reject it anyway; we keep
 * a DECODE trace by emitting decimals=-1 instead so the rejection is still recorded).
 */
export function normalizeUniswapXOrder(o: ApiOrder, block: number, nowMs: number, registry: Registry): IntentCandidate {
  const chain: Caip2 = `eip155:${o.chainId}`;
  const cd = o.cosignerData ?? {};
  const ds = cd.decayStartBlock ?? 0;
  const curveBlocks = o.outputs[0]?.curve?.relativeBlocks;
  const relBlocks = Array.isArray(curveBlocks) && curveBlocks.length > 0 ? Number(curveBlocks[curveBlocks.length - 1]) : DEFAULT_DECAY_BLOCKS;
  const de = cd.decayEndBlock ?? (ds > 0 ? ds + relBlocks : 0);
  const dec = (token: string) => registry.get(evmCaip19(o.chainId, token))?.decimals ?? -1;

  const inStart = BigInt(cd.inputOverride && cd.inputOverride !== '0' ? cd.inputOverride : o.input.startAmount);
  const inEnd = BigInt(o.input.endAmount ?? o.input.maxAmount ?? o.input.startAmount);
  const inputs: Leg[] = [{ asset: evmCaip19(o.chainId, o.input.token), amount: { raw: computeDecayedAmount(inStart, inEnd, block, ds, de).toString(), decimals: dec(o.input.token) } }];

  const outputs: Leg[] = o.outputs.map((out, i) => {
    const ov = cd.outputOverrides?.[i];
    const start = BigInt(ov && ov !== '0' ? ov : out.startAmount);
    const end = BigInt(out.endAmount ?? out.minAmount ?? out.startAmount);
    return { asset: evmCaip19(o.chainId, out.token), amount: { raw: computeDecayedAmount(start, end, block, ds, de).toString(), decimals: dec(out.token) }, recipient: out.recipient };
  });

  const filler = (cd.exclusiveFiller ?? '0x0000000000000000000000000000000000000000').toLowerCase();
  const overrideBps = cd.exclusivityOverrideBps ?? decodeExclusivityOverrideBps(o.encodedOrder, ds, filler) ?? 0;
  const deadlineSec = o.deadline ?? decodeOrderDeadline(o.encodedOrder) ?? 0;

  return {
    v: 1, traceId: newTraceId(), ts: nowMs, chain, source: 'uniswapx', orderId: o.orderHash,
    originChain: chain, destChain: chain, inputs, outputs,
    deadlines: { fillDeadlineMs: deadlineSec * 1000, decayStartBlock: ds || undefined },
    exclusivity: { filler, overrideBps },
    observedBlock: block,
    rawRef: { kind: 'encodedOrder', value: o.encodedOrder, signature: o.signature },
  };
}

export async function fetchOpenOrders(chainId: number, apiBase = 'https://api.uniswap.org/v2/orders', timeoutMs = 2500): Promise<ApiOrder[]> {
  const res = await fetch(`${apiBase}?orderStatus=open&chainId=${chainId}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`uniswapx api ${res.status}`);
  const body = (await res.json()) as { orders?: ApiOrder[] };
  return body.orders ?? [];
}
