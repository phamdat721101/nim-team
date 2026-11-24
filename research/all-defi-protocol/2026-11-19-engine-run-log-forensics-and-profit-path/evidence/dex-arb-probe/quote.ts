// READ-ONLY: real round-trip quote for the Arb WETH/USDC (Uni 100 vs Pancake 100) lane
import { createPublicClient, http, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';
import { DexArbitrageScanner as S } from '../../../../../scripts/lib/dex-arbitrage-scanner.js';

const ac = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
const Q = parseAbi(['function quoteExactInputSingle((address tokenIn,address tokenOut,uint256 amountIn,uint24 fee,uint160 sqrtPriceLimitX96)) returns (uint256 amountOut,uint160,uint32,uint256)']);
const UNI_Q = '0x61fFE014bA17989E743c5F6cB21bF9697530B21e' as const;
const PCS_Q = '0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997' as const;
const SL = parseAbi(['function slot0() view returns (uint160,int24,uint16,uint16,uint16,uint32,bool)']);

async function q(quoter: `0x${string}`, tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint): Promise<bigint> {
  const r = await ac.simulateContract({ address: quoter, abi: Q, functionName: 'quoteExactInputSingle', args: [{ tokenIn, tokenOut, amountIn, fee: 100, sqrtPriceLimitX96: 0n }] });
  return r.result[0];
}

for (let i = 0; i < 6; i++) {
  const u = await ac.readContract({ address: S.ARB_UNI_WETH_USDC_100, abi: SL, functionName: 'slot0' });
  const p = await ac.readContract({ address: S.ARB_PANCAKE_WETH_USDC_100, abi: SL, functionName: 'slot0' });
  for (const amt of [1000_000000n, 100_000000n]) {
    const w1 = await q(PCS_Q, S.ARB_USDC, S.ARB_WETH, amt);
    const back1 = await q(UNI_Q, S.ARB_WETH, S.ARB_USDC, w1);
    const w2 = await q(UNI_Q, S.ARB_USDC, S.ARB_WETH, amt);
    const back2 = await q(PCS_Q, S.ARB_WETH, S.ARB_USDC, w2);
    const pnl1 = (Number(back1) - Number(amt)) / 1e6;
    const pnl2 = (Number(back2) - Number(amt)) / 1e6;
    console.log(`ticks uni ${u[1]} pcs ${p[1]} | size ${Number(amt) / 1e6} USDC | PCS->UNI ${pnl1.toFixed(4)} | UNI->PCS ${pnl2.toFixed(4)}`);
  }
  await new Promise(r => setTimeout(r, 4000));
}
