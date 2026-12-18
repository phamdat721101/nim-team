import { createPublicClient, http, parseAbi, type Address, type PublicClient } from 'viem';
import { buildSwapCandidates } from './swapRoutes.ts';
import { TychoMarket } from './tychoMarket.ts';
import type { Economics, EvalCtx, EvalDeps, SimOutcome } from '../analyzer/context.ts';
import type { Caip2, IntentCandidate, MarketSnapshot, Quote } from '../types.ts';
import { chainIdOf, hashOf, tokenOfCaip19 } from '../util.ts';

const WETH: Record<number, Address> = { 8453: '0x4200000000000000000000000000000000000006', 42161: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1' };
const QUOTER_V2: Record<number, Address> = { 8453: '0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a', 42161: '0x61fFE014bA17989E743c5F6cB21bF9697530B21e' };
const ETH_USD_FEED: Record<number, Address> = { 8453: '0x71041dddad3595F9CEd3DcCFBe3D1F4b0a16Bb70', 42161: '0x639Fe6ab55C921f74e7fac1ee960C0B6293ba612' };
const REACTOR: Record<number, Address> = { 8453: '0x000000008a8330b5d1f43a62bf4c673a49f27ba0', 42161: '0xb274d5f4b833b61b340b654d600a864fb604a87c' };
const FEES = [100, 500, 3000, 10000] as const;
const ZERO = '0x0000000000000000000000000000000000000000';

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)',
  'function quoteExactInput(bytes path, uint256 amountIn) returns (uint256 amountOut, uint160[] sqrtPriceX96AfterList, uint32[] initializedTicksCrossedList, uint256 gasEstimate)',
]);
const FEED_ABI = parseAbi(['function latestRoundData() view returns (uint80, int256 answer, uint256, uint256 updatedAt, uint80)']);
const FILLER_ABI = parseAbi([
  'struct SignedOrder { bytes order; bytes sig; }',
  'struct NativeCallbackFillParams { SignedOrder order; address reactor; address inputToken; address outputToken; uint256 approveAmount; address swapRouter; bytes swapData; address profitToken; uint256 minProfit; }',
  'function executeOrderNativeCallback(NativeCallbackFillParams params) external returns (uint256)',
]);

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => { const e = new Error(`timeout ${ms}ms`); e.name = 'TimeoutError'; rej(e); }, ms))]);
}
async function retry<T>(fn: () => Promise<T>, tries = 3, baseMs = 150): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try { return await fn(); } catch (e) { last = e; if (i < tries - 1) await new Promise((r) => setTimeout(r, baseMs * 2 ** i + Math.random() * baseMs)); }
  }
  throw last;
}

const pathOf = (a: Address, f1: number, b: Address, f2: number, c: Address): `0x${string}` =>
  `0x${a.slice(2)}${f1.toString(16).padStart(6, '0')}${b.slice(2)}${f2.toString(16).padStart(6, '0')}${c.slice(2)}`.toLowerCase() as `0x${string}`;

/**
 * EVM market access: snapshot (gas, ETH/USD, block), quotes (Uniswap v3 QuoterV2), and
 * S4 simulation of the real fill call on our UniswapXFlashFiller via eth_call. The filler
 * returns the profit it measured as a balance diff, which is the S4 "measured delta".
 */
export class EvmMarket implements EvalDeps {
  private readonly clients = new Map<number, PublicClient>();
  constructor(private readonly rpc: Record<string, string>, private readonly fillers: Partial<Record<number, Address>>, private readonly simAccount: Address,
    private readonly timeouts = { quoteMs: 1200, simMs: 2500 }, private readonly tycho: TychoMarket = new TychoMarket()) {}

  client(chainId: number): PublicClient {
    let c = this.clients.get(chainId);
    if (!c) {
      const url = this.rpc[`eip155:${chainId}`];
      if (!url) throw new Error(`no rpc for eip155:${chainId}`);
      c = createPublicClient({ transport: http(url, { timeout: 4000 }) }) as PublicClient;
      this.clients.set(chainId, c);
    }
    return c;
  }

  async snapshot(chains: Caip2[]): Promise<MarketSnapshot> {
    const snap: MarketSnapshot = { atMs: Date.now(), gasPriceWei: {}, nativeUsdMicro: {}, tokenUsdMicro: {}, block: {}, blockTimeMs: { 'eip155:8453': 200, 'eip155:42161': 250 } };
    await Promise.all(chains.map(async (chain) => {
      const id = chainIdOf(chain); const c = this.client(id);
      const [gas, block, round] = await Promise.all([
        retry(() => c.getGasPrice()), retry(() => c.getBlockNumber()),
        retry(() => c.readContract({ address: ETH_USD_FEED[id]!, abi: FEED_ABI, functionName: 'latestRoundData' })),
      ]);
      snap.gasPriceWei[chain] = gas.toString();
      snap.block[chain] = Number(block);
      snap.nativeUsdMicro[chain] = Number(round[1] / 100n); // 8-dec feed -> micro-USD
    }));
    return snap;
  }

  /** Best of single-hop (4 fee tiers) and two-hop via WETH. */
  async quote(c: IntentCandidate, _ctx: EvalCtx): Promise<Quote | undefined> {
    const id = chainIdOf(c.destChain); const cl = this.client(id);
    const inTok = norm(tokenOfCaip19(c.inputs[0]!.asset), id); const outTok = norm(tokenOfCaip19(c.outputs[0]!.asset), id);
    const amountIn = BigInt(c.inputs[0]!.amount.raw);
    if (inTok.toLowerCase() === outTok.toLowerCase()) return { amountOut: amountIn.toString(), route: 'same-token', atMs: Date.now(), gasUnits: 0 };
    const attempts: Promise<Quote | undefined>[] = FEES.map(async (fee) => {
      const r = await cl.simulateContract({ address: QUOTER_V2[id]!, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle', args: [{ tokenIn: inTok, tokenOut: outTok, amountIn, fee, sqrtPriceLimitX96: 0n }] });
      return { amountOut: r.result[0].toString(), route: `v3:${fee}`, atMs: Date.now(), gasUnits: Number(r.result[3]) };
    });
    const w = WETH[id]!;
    if (inTok.toLowerCase() !== w.toLowerCase() && outTok.toLowerCase() !== w.toLowerCase()) {
      for (const [f1, f2] of [[500, 500], [3000, 500], [500, 3000], [3000, 3000]] as const) {
        attempts.push((async () => {
          const r = await cl.simulateContract({ address: QUOTER_V2[id]!, abi: QUOTER_ABI, functionName: 'quoteExactInput', args: [pathOf(inTok, f1, w, f2, outTok), amountIn] });
          return { amountOut: r.result[0].toString(), route: `v3:${f1}>WETH>${f2}`, atMs: Date.now(), gasUnits: Number(r.result[3]) };
        })());
      }
    }
    if (this.tycho.isEnabled()) {
      attempts.push(this.tycho.quote({ chainId: id, tokenIn: inTok, tokenOut: outTok, amountIn: amountIn.toString() }));
    }
    const settled = await withTimeout(Promise.allSettled(attempts), this.timeouts.quoteMs);
    const ok = settled.flatMap((s) => (s.status === 'fulfilled' && s.value ? [s.value] : []));
    ok.sort((a, b) => (BigInt(b.amountOut) > BigInt(a.amountOut) ? 1 : -1));
    const best = ok[0];
    // filler overhead on top of the pure swap gas estimate
    return best ? { ...best, gasUnits: (best.gasUnits ?? 0) + 250_000 } : undefined;
  }

  /** S4: eth_call the real fill on our filler, from its owner, across the service's route builders. */
  async simulate(c: IntentCandidate, econ: Economics, _ctx: EvalCtx): Promise<SimOutcome> {
    if (c.source !== 'uniswapx' || c.rawRef.kind !== 'encodedOrder') return { ok: false, reason: 'SIM_UNAVAILABLE', detail: `no simulator for ${c.source}` };
    const id = chainIdOf(c.destChain); const cl = this.client(id); const filler = this.fillers[id];
    if (!filler) return { ok: false, reason: 'SIM_UNAVAILABLE', detail: 'no filler on chain' };
    const sig = c.rawRef.signature;
    if (!sig) return { ok: false, reason: 'SIM_UNAVAILABLE', detail: 'order signature missing' };
    const rawIn = tokenOfCaip19(c.inputs[0]!.asset); const rawOut = tokenOfCaip19(c.outputs[0]!.asset);
    const swapIn = norm(rawIn, id); const swapOut = norm(rawOut, id);
    const minRouterOut = (econ.requiredOutRaw * 98n) / 100n;
    const routes = buildSwapCandidates(id, swapIn, swapOut, BigInt(c.inputs[0]!.amount.raw), minRouterOut, filler);
    const params = (r: { router: Address; data: `0x${string}` }) => ({
      order: { order: c.rawRef.value as `0x${string}`, sig: sig as `0x${string}` }, reactor: REACTOR[id]!, inputToken: swapIn,
      outputToken: rawOut as Address, approveAmount: econ.requiredOutRaw, swapRouter: r.router, swapData: r.data,
      profitToken: swapOut, minProfit: 1n,
    });
    const results = await withTimeout(Promise.allSettled(routes.map(async (r) => {
      const sim = await cl.simulateContract({ address: filler, abi: FILLER_ABI, functionName: 'executeOrderNativeCallback', args: [params(r)], account: this.simAccount });
      return { r, profit: sim.result as bigint, data: sim.request };
    })), this.timeouts.simMs);
    const ok = results.flatMap((x) => (x.status === 'fulfilled' ? [x.value] : []));
    if (ok.length === 0) {
      const first = results[0];
      const detail = first && first.status === 'rejected' ? String((first.reason as Error)?.message ?? first.reason).slice(0, 160) : 'no routes';
      return { ok: false, reason: 'SIM_REVERT', detail };
    }
    ok.sort((a, b) => (b.profit > a.profit ? 1 : -1));
    const best = ok[0]!;
    const { encodeFunctionData } = await import('viem');
    const data = encodeFunctionData({ abi: FILLER_ABI, functionName: 'executeOrderNativeCallback', args: [params(best.r)] });
    return { ok: true, reason: 'OK', measuredSurplusRaw: best.profit, detail: best.r.label,
      plan: { executor: filler, calls: [{ target: filler, data }], calldataHash: hashOf(data), gasLimit: '900000', flashSource: 'none' } };
  }
}

/** Native ETH (0x0) routes through WETH for swaps. */
function norm(token: string, chainId: number): Address {
  return (token.toLowerCase() === ZERO ? WETH[chainId]! : token) as Address;
}
