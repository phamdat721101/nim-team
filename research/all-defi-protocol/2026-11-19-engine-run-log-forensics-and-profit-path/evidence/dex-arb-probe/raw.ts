// READ-ONLY: raw spreads + token order + depth for the 4 DEX-arb pairs
import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
import { base, arbitrum } from 'viem/chains';
import { DexArbitrageScanner as S } from '../../../../../scripts/lib/dex-arbitrage-scanner.js';
const bc = createPublicClient({ chain: base, transport: http('https://base-rpc.publicnode.com') });
const ac = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
const V3 = parseAbi(['function slot0() view returns (uint160,int24,uint16,uint16,uint16,uint32,bool)','function token0() view returns (address)','function liquidity() view returns (uint128)']);
const V3P = parseAbi(['function slot0() view returns (uint160,int24,uint16,uint16,uint16,uint8,bool)','function token0() view returns (address)','function liquidity() view returns (uint128)']);
const CAM = parseAbi(['function globalState() view returns (uint160,int24,uint16,uint16,uint16,uint8,uint8)','function token0() view returns (address)']);
const AERO = parseAbi(['function getReserves() view returns (uint256,uint256,uint256)','function token0() view returns (address)','function stable() view returns (bool)','function getAmountOut(uint256,address) view returns (uint256)']);
const t0 = async (c: any, a: any, abi: any) => (await c.readContract({ address: a, abi, functionName: 'token0' })).slice(0, 8);
console.log('token0: arbUniWst', await t0(ac, S.ARB_UNI_WSTETH_WETH_100, V3), 'camWst', await t0(ac, S.ARB_CAMELOT_WSTETH_WETH, CAM),
  '| arbUniWeth', await t0(ac, S.ARB_UNI_WETH_USDC_100, V3), 'pcsWeth', await t0(ac, S.ARB_PANCAKE_WETH_USDC_100, V3P),
  '| arbUniARB', await t0(ac, S.ARB_UNI_ARB_USDC_500, V3), 'pcsARB', await t0(ac, S.ARB_PANCAKE_ARB_USDC_500, V3P));
const aeroStable = await bc.readContract({ address: S.BASE_AERO_WETH_USDC_V, abi: AERO, functionName: 'stable' });
const res = await bc.readContract({ address: S.BASE_AERO_WETH_USDC_V, abi: AERO, functionName: 'getReserves' });
console.log('aero stable', aeroStable, 'reserves', formatUnits(res[0], 18), formatUnits(res[1], 6));
const out1k = await bc.readContract({ address: S.BASE_AERO_WETH_USDC_V, abi: AERO, functionName: 'getAmountOut', args: [1000_000000n, S.BASE_USDC] });
console.log('aero 1000 USDC -> WETH', formatUnits(out1k, 18));
for (let i = 0; i < 20; i++) {
  const [us, ar, w1, w2, e1, e2, a1, a2] = await Promise.all([
    bc.readContract({ address: S.BASE_UNI_WETH_USDC_500, abi: V3, functionName: 'slot0' }),
    bc.readContract({ address: S.BASE_AERO_WETH_USDC_V, abi: AERO, functionName: 'getReserves' }),
    ac.readContract({ address: S.ARB_UNI_WSTETH_WETH_100, abi: V3, functionName: 'slot0' }),
    ac.readContract({ address: S.ARB_CAMELOT_WSTETH_WETH, abi: CAM, functionName: 'globalState' }),
    ac.readContract({ address: S.ARB_UNI_WETH_USDC_100, abi: V3, functionName: 'slot0' }),
    ac.readContract({ address: S.ARB_PANCAKE_WETH_USDC_100, abi: V3P, functionName: 'slot0' }),
    ac.readContract({ address: S.ARB_UNI_ARB_USDC_500, abi: V3, functionName: 'slot0' }),
    ac.readContract({ address: S.ARB_PANCAKE_ARB_USDC_500, abi: V3P, functionName: 'slot0' })]);
  const uni = (Number(us[0]) / 2 ** 96) ** 2 * 1e12; const aero = Number(formatUnits(ar[1], 6)) / Number(formatUnits(ar[0], 18));
  console.log(`base uni ${uni.toFixed(2)} aero ${aero.toFixed(2)} spread ${(Math.abs(uni-aero)/Math.min(uni,aero)*1e4).toFixed(1)}bp | wst ticks ${w1[1]} ${w2[1]} | weth ticks ${e1[1]} ${e2[1]} | ARB ticks ${a1[1]} ${a2[1]}`);
  await new Promise(r => setTimeout(r, 2500));
}
