import type { IntentCandidate, MicroUsd, Quote, StageResult } from '../types.ts';
import { toMicroUsd, weiToMicroUsd } from '../util.ts';
import type { Economics, EvalCtx } from './context.ts';

/**
 * S3 — spread solver over a pre-fetched quote. Pure bigint math; replayable from the trace.
 * Net = surplus(output token, priced) − gas(units × price + L1 fee) − flash fee (0 for callback fills).
 * The floor is NET of gas (spec 01-B3).
 */
export function solve(c: IntentCandidate, mode: Economics['mode'], quote: Quote | undefined, ctx: EvalCtx): { result: StageResult; econ?: Economics } {
  const t0 = performance.now();
  const ms = () => Math.round((performance.now() - t0) * 1000) / 1000;
  const fail = (reason: StageResult['reason'], metrics: Record<string, string | number> = {}) => ({ result: { stage: 3 as const, ok: false, reason, ms: ms(), metrics } });

  if (!quote) return fail('NO_ROUTE');
  if (ctx.nowMs - quote.atMs > ctx.params.maxQuoteAgeMs) return fail('NO_ROUTE', { why: 'stale quote', ageMs: ctx.nowMs - quote.atMs });

  const outAsset = c.outputs[0]!.asset;
  if (c.outputs.some((o) => o.asset !== outAsset)) return fail('NO_ROUTE', { why: 'multi-asset outputs unsupported' });
  const outDecimals = c.outputs[0]!.amount.decimals;
  let requiredOutRaw = c.outputs.reduce((s, o) => s + BigInt(o.amount.raw), 0n);
  if (mode === 'OVERRIDE') requiredOutRaw = (requiredOutRaw * BigInt(10_000 + (c.exclusivity?.overrideBps ?? 0)) + 9_999n) / 10_000n;
  const quoteOutRaw = BigInt(quote.amountOut);
  const surplusRaw = quoteOutRaw - requiredOutRaw;

  // Price the output token: peg/market first, then order-implied from a priced input leg.
  const inLeg = c.inputs[0]!;
  const priceIn = priceOf(inLeg.asset, ctx);
  let priceOut = priceOf(outAsset, ctx);
  let priceSource: Economics['priceSource'] = ctx.registry.get(outAsset)?.usdPegMicroUsd !== undefined ? 'peg' : 'chainlink';
  if (priceOut === undefined && priceIn !== undefined && requiredOutRaw > 0n) {
    const inUsd = toMicroUsd(BigInt(inLeg.amount.raw), inLeg.amount.decimals, priceIn);
    priceOut = Number((BigInt(inUsd) * 10n ** BigInt(outDecimals)) / requiredOutRaw);
    priceSource = 'order-implied';
  }
  if (priceOut === undefined) return fail('UNPRICED', { asset: outAsset });

  const notionalMicroUsd: MicroUsd = toMicroUsd(requiredOutRaw, outDecimals, priceOut);
  const surplusMicroUsd = toMicroUsd(surplusRaw, outDecimals, priceOut);
  const gasPrice = BigInt(ctx.market.gasPriceWei[c.destChain] ?? '0');
  const native = ctx.market.nativeUsdMicro[c.destChain];
  if (gasPrice === 0n || native === undefined) return fail('UNPRICED', { why: 'no gas/native price', chain: c.destChain });
  const gasUnits = BigInt(quote.gasUnits ?? ctx.params.gasUnits[c.source] ?? 500_000);
  const gasMicroUsd = weiToMicroUsd(gasUnits * gasPrice, native) + (ctx.params.l1FeeMicroUsd[c.destChain] ?? 0);
  const flashMicroUsd = 0; // callback fills borrow nothing; non-zero sources add fee here (FR-EVM-01 order)
  const netMicroUsd = surplusMicroUsd - gasMicroUsd - flashMicroUsd;

  const econ: Economics = { mode, requiredOutRaw, quoteOutRaw, surplusRaw, outDecimals, priceOutMicroUsd: priceOut, priceSource,
    notionalMicroUsd, gasMicroUsd, flashMicroUsd, netMicroUsd };
  const metrics = { mode, quoteOut: quoteOutRaw.toString(), requiredOut: requiredOutRaw.toString(), surplusRaw: surplusRaw.toString(),
    priceOutMicroUsd: priceOut, priceSource, notionalMicroUsd, gasMicroUsd, netMicroUsd, route: quote.route };

  const floor = ctx.policy.guardrails.minNetProfitMicroUsd[c.destChain] ?? Number.MAX_SAFE_INTEGER;
  if (netMicroUsd < floor) return { result: { stage: 3, ok: false, reason: 'PROFIT_BELOW_FLOOR', ms: ms(), metrics: { ...metrics, floorMicroUsd: floor } }, econ };
  if (c.originChain !== c.destChain && notionalMicroUsd > 0) {
    const costBps = Math.ceil(((gasMicroUsd + flashMicroUsd) * 10_000) / notionalMicroUsd);
    if (costBps > ctx.policy.guardrails.maxCrossChainCostBps) return { result: { stage: 3, ok: false, reason: 'COST_BPS_ABOVE_MAX', ms: ms(), metrics: { ...metrics, costBps } }, econ };
  }
  return { result: { stage: 3, ok: true, reason: 'OK', ms: ms(), metrics }, econ };
}

export function priceOf(asset: string, ctx: EvalCtx): MicroUsd | undefined {
  const e = ctx.registry.get(asset);
  if (e?.usdPegMicroUsd !== undefined) return e.usdPegMicroUsd;
  const key = asset.toLowerCase();
  if (ctx.market.tokenUsdMicro[key] !== undefined) return ctx.market.tokenUsdMicro[key];
  // native ETH and WETH-like wrappers share the native price
  const chain = key.split('/')[0]!;
  if (key.endsWith('/slip44:60') || e?.symbol === 'WETH' || e?.flags.wrapperOf?.endsWith('/slip44:60')) return ctx.market.nativeUsdMicro[chain];
  return undefined;
}
