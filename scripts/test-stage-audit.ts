import { parseAbi } from 'viem';
import { initBaseOperatorContext } from './lib/live-config.js';

async function main() {
  const ctx = await initBaseOperatorContext();
  const client = ctx.publicClient;

  console.log('=== REAL-TIME BASE DEX QUOTER TEST ===');
  // Uniswap v3 QuoterV2 on Base: 0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a
  const quoterAbi = parseAbi([
    'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
  ]);

  const aeroRouterAbi = parseAbi([
    'function getAmountsOut(uint256 amountIn, (address from, address to, bool stable, address factory)[] routes) view returns (uint256[] amounts)'
  ]);

  const usdc = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
  const weth = '0x4200000000000000000000000000000000000006';
  const aeroFactory = '0x420DD381b31aEf6683db6B902084cB0FFECe40Da';
  const aeroRouter = '0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43';

  // 1. Buy WETH on Uniswap v3 with $10k USDC
  const { result } = await client.simulateContract({
    address: '0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a',
    abi: quoterAbi,
    functionName: 'quoteExactInputSingle',
    args: [{
      tokenIn: usdc,
      tokenOut: weth,
      amountIn: 10000000000n, // $10,000 USDC
      fee: 500, // 0.05%
      sqrtPriceLimitX96: 0n
    }]
  });
  const wethBought = result[0];
  console.log(`1. Uniswap v3:  $10,000.00 USDC -> ${(Number(wethBought)/1e18).toFixed(6)} WETH (Price: $${(10000 / (Number(wethBought)/1e18)).toFixed(2)})`);

  // 2. Sell WETH on Aerodrome Router
  try {
    const aeroOut = await client.readContract({
      address: aeroRouter,
      abi: aeroRouterAbi,
      functionName: 'getAmountsOut',
      args: [wethBought, [{ from: weth, to: usdc, stable: false, factory: aeroFactory }]]
    });
    const usdcReturned = Number(aeroOut[1]) / 1e6;
    console.log(`2. Aerodrome:   ${(Number(wethBought)/1e18).toFixed(6)} WETH -> $${usdcReturned.toFixed(2)} USDC (Price: $${(usdcReturned / (Number(wethBought)/1e18)).toFixed(2)})`);
    const netProfit = usdcReturned - 10000;
    console.log(`\nNET ROUND-TRIP ARBITRAGE PROFIT: $${netProfit.toFixed(2)} USD`);
  } catch (err: any) {
    console.log('Aerodrome router quote error:', err.message?.slice(0, 100));
  }
}

main().catch(console.error);
