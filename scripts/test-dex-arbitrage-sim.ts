import { createPublicClient, http, parseUnits, formatUnits, encodeFunctionData, parseAbi } from 'viem';
import { base } from 'viem/chains';
import { BASE_FLASH_EXECUTOR_ABI } from './contracts/BaseFlashLoanLiquidationExecutorArtifact.js';

const EXECUTOR = '0x68c850bb0d8dc5be5584aca725dfaca00d7f384a';
const OPERATOR = '0x17dc4F7356bE7460F0fa7E960A1Cb15dB5e8231F';
const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const WETH = '0x4200000000000000000000000000000000000006';

// Quoters
const UNI_QUOTER_V2 = '0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a';
const AERO_ROUTER = '0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43';

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const AERO_ROUTER_ABI = parseAbi([
  'function getAmountsOut(uint256 amountIn, (address from, address to, bool stable, address factory)[] routes) external view returns (uint256[] amounts)'
]);

async function main() {
  const client = createPublicClient({
    chain: base,
    transport: http('https://mainnet.base.org')
  });

  console.log('Testing DEX Dislocation & Executor Simulation on Base...');

  const testAmounts = [100, 500, 1000, 5000];

  for (const amt of testAmounts) {
    const usdcIn = parseUnits(amt.toString(), 6);

    // Uni quote: USDC -> WETH (fee: 500 = 0.05%)
    let uniWethOut = 0n;
    try {
      const res = await client.readContract({
        address: UNI_QUOTER_V2,
        abi: QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{
          tokenIn: USDC,
          tokenOut: WETH,
          amountIn: usdcIn,
          fee: 500,
          sqrtPriceLimitX96: 0n
        }]
      });
      uniWethOut = res[0];
    } catch (e: any) {
      console.log(`Uni quote USDC->WETH failed for ${amt}: ${e.message}`);
    }

    // Aero quote: USDC -> WETH (volatile pool, stable: false)
    let aeroWethOut = 0n;
    try {
      const res = await client.readContract({
        address: AERO_ROUTER,
        abi: AERO_ROUTER_ABI,
        functionName: 'getAmountsOut',
        args: [
          usdcIn,
          [{
            from: USDC,
            to: WETH,
            stable: false,
            factory: '0x420DD381b31aEf6683db6B902084cB0FFECe40Da'
          }]
        ]
      });
      aeroWethOut = res[1];
    } catch (e: any) {
      console.log(`Aero quote USDC->WETH failed for ${amt}: ${e.message}`);
    }

    const diff = Number(uniWethOut) - Number(aeroWethOut);
    const bps = (diff / Number(uniWethOut)) * 10000;
    console.log(`\n[$${amt} USDC]:`);
    console.log(`  Uni v3 (500) WETH: ${formatUnits(uniWethOut, 18)}`);
    console.log(`  Aero (vol)   WETH: ${formatUnits(aeroWethOut, 18)}`);
    console.log(`  Spread: ${bps.toFixed(2)} bps (${diff > 0 ? 'Uni pays more WETH' : 'Aero pays more WETH'})`);

    // Reverse check: sell WETH back to the other venue
    if (uniWethOut > aeroWethOut) {
      // Buy WETH on Uni, sell WETH on Aero
      try {
        const aeroUsdcBack = await client.readContract({
          address: AERO_ROUTER,
          abi: AERO_ROUTER_ABI,
          functionName: 'getAmountsOut',
          args: [
            uniWethOut,
            [{
              from: WETH,
              to: USDC,
              stable: false,
              factory: '0x420DD381b31aEf6683db6B902084cB0FFECe40Da'
            }]
          ]
        });
        const netUsdc = Number(formatUnits(aeroUsdcBack[1], 6)) - amt;
        console.log(`  Arbitrage Uni -> Aero: Net USDC = $${netUsdc.toFixed(4)}`);
      } catch (e: any) {}
    } else {
      // Buy WETH on Aero, sell WETH on Uni
      try {
        const uniUsdcBack = await client.readContract({
          address: UNI_QUOTER_V2,
          abi: QUOTER_ABI,
          functionName: 'quoteExactInputSingle',
          args: [{
            tokenIn: WETH,
            tokenOut: USDC,
            amountIn: aeroWethOut,
            fee: 500,
            sqrtPriceLimitX96: 0n
          }]
        });
        const netUsdc = Number(formatUnits(uniUsdcBack[0], 6)) - amt;
        console.log(`  Arbitrage Aero -> Uni: Net USDC = $${netUsdc.toFixed(4)}`);
      } catch (e: any) {}
    }
  }
}

main().catch(console.error);
