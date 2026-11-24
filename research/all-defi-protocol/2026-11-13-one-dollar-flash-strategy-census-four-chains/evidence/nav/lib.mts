import { createPublicClient, http, fallback, parseAbi, type Address } from 'viem';
import { base, arbitrum } from 'viem/chains';

export const clients = {
  base: createPublicClient({ chain: base, batch: { multicall: true }, transport: fallback([http('https://mainnet.base.org', { retryCount: 2, retryDelay: 500 }), http('https://base-rpc.publicnode.com', { retryCount: 2 })]) }),
  arb: createPublicClient({ chain: arbitrum, batch: { multicall: true }, transport: fallback([http('https://arb1.arbitrum.io/rpc', { retryCount: 2, retryDelay: 500 }), http('https://arbitrum-one-rpc.publicnode.com', { retryCount: 2 })]) }),
};
export type Chain = keyof typeof clients;

export const erc20 = parseAbi([
  'function name() view returns (string)', 'function symbol() view returns (string)', 'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)', 'function balanceOf(address) view returns (uint256)',
]);
export const erc4626 = parseAbi([
  'function asset() view returns (address)', 'function convertToAssets(uint256) view returns (uint256)', 'function convertToShares(uint256) view returns (uint256)',
  'function previewRedeem(uint256) view returns (uint256)', 'function previewDeposit(uint256) view returns (uint256)', 'function previewMint(uint256) view returns (uint256)',
  'function maxRedeem(address) view returns (uint256)', 'function maxWithdraw(address) view returns (uint256)', 'function maxDeposit(address) view returns (uint256)', 'function totalAssets() view returns (uint256)',
]);

export async function safe<T>(p: Promise<T>): Promise<T | string> { try { return await p; } catch (e: any) { return 'ERR:' + (e.shortMessage || e.message || String(e)).slice(0, 120); } }

export async function tokenInfo(chain: Chain, a: Address) {
  const c = clients[chain];
  const code = await c.getCode({ address: a });
  const [name, symbol, decimals, ts] = await Promise.all([safe(c.readContract({ address: a, abi: erc20, functionName: 'name' })), safe(c.readContract({ address: a, abi: erc20, functionName: 'symbol' })), safe(c.readContract({ address: a, abi: erc20, functionName: 'decimals' })), safe(c.readContract({ address: a, abi: erc20, functionName: 'totalSupply' }))]);
  return { address: a, codeBytes: code ? (code.length - 2) / 2 : 0, name, symbol, decimals, totalSupply: String(ts) };
}

// ParaSwap (Velora) best-route quote over all DEXes on the chain; `exclude` removes the NAV contract's own adapter so we get the pure DEX price.
const NET: Record<Chain, number> = { base: 8453, arb: 42161 };
let last = 0;
export async function para(chain: Chain, src: string, sd: number, dst: string, dd: number, amount: bigint, exclude = '') {
  const wait = 1100 - (Date.now() - last); if (wait > 0) await new Promise(r => setTimeout(r, wait)); last = Date.now();
  const u = `https://api.paraswap.io/prices?srcToken=${src}&destToken=${dst}&amount=${amount}&srcDecimals=${sd}&destDecimals=${dd}&side=SELL&network=${NET[chain]}&version=6.2${exclude ? '&excludeDEXS=' + exclude : ''}`;
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetch(u, { signal: ctl.signal });
    if (r.status === 429) return { err: 'rate-limited 429' };
    const j: any = await r.json();
    if (!j.priceRoute) return { err: `para ${r.status} ${j.error ?? ''}` };
    const p = j.priceRoute;
    const ex = p.bestRoute.flatMap((b: any) => b.swaps.flatMap((s: any) => s.swapExchanges.map((e: any) => `${e.exchange}(${e.percent}%)`)));
    return { amountOut: BigInt(p.destAmount), srcUSD: Number(p.srcUSD), destUSD: Number(p.destUSD), gasCostUSD: Number(p.gasCostUSD), block: p.blockNumber, route: ex };
  } catch (e: any) { return { err: 'para ' + (e.message || e) }; } finally { clearTimeout(t); }
}

export const bps = (a: number, b: number) => Math.round((a / b - 1) * 1e4 * 10) / 10;
export const j = (o: any) => JSON.stringify(o, (_, v) => typeof v === 'bigint' ? v.toString() : v, 2);
