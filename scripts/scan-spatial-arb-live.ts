import { createPublicClient, http, formatUnits, parseUnits } from 'viem';
import { arbitrum, base } from 'viem/chains';

// Base venues: Uniswap v3 & Aerodrome
const baseClient = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

// Quoter contracts
const UNI_QUOTER_V2_BASE = '0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a';
const UNI_QUOTER_V2_ARB = '0x61fFE014bA17989E743c5F6cB21bF9697530B21e';

const QUOTER_ABI = [{
  name: 'quoteExactInputSingle',
  type: 'function',
  stateMutability: 'nonpayable',
  inputs: [{
    components: [
      { name: 'tokenIn', type: 'address' },
      { name: 'tokenOut', type: 'address' },
      { name: 'amountIn', type: 'uint256' },
      { name: 'fee', type: 'uint24' },
      { name: 'sqrtPriceLimitX96', type: 'uint160' }
    ],
    name: 'params',
    type: 'tuple'
  }],
  outputs: [
    { name: 'amountOut', type: 'uint256' },
    { name: 'sqrtPriceX96After', type: 'uint160' },
    { name: 'initializedTicksCrossed', type: 'uint32' },
    { name: 'gasEstimate', type: 'uint256' }
  ]
}];

async function scanArb() {
  console.log('=== ARBITRUM ONE LIVE DEX SPATIAL QUOTES ===');
  const WETH = '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1';
  const USDC = '0xaf88d065e77c8cC2239327C5EDb3A432268e5831';
  const ARB = '0x912CE59144191C1204E64559FE8253a0e49E6548';

  // Quote 1000 USDC -> WETH at fee 500
  try {
    const q1 = await arbClient.simulateContract({
      address: UNI_QUOTER_V2_ARB,
      abi: QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{
        tokenIn: USDC,
        tokenOut: WETH,
        amountIn: parseUnits('1000', 6),
        fee: 500,
        sqrtPriceLimitX96: 0n
      }]
    });
    const wethReceived = (q1.result as any)[0];
    console.log(`  Uni v3 500: $1000 USDC -> ${formatUnits(wethReceived, 18)} WETH`);

    // Quote back WETH -> USDC at fee 100
    const q2 = await arbClient.simulateContract({
      address: UNI_QUOTER_V2_ARB,
      abi: QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{
        tokenIn: WETH,
        tokenOut: USDC,
        amountIn: wethReceived,
        fee: 100,
        sqrtPriceLimitX96: 0n
      }]
    });
    const usdcReturned = (q2.result as any)[0];
    const diff = Number(formatUnits(usdcReturned, 6)) - 1000;
    console.log(`  Cross-tier (500 fee -> 100 fee): Returned $${formatUnits(usdcReturned, 6)} USDC | Net Diff: ${diff >= 0 ? '+' : ''}$${diff.toFixed(4)} USD`);
  } catch (e: any) {
    console.log('Arb error:', e.message);
  }
}

async function scanBase() {
  console.log('\n=== BASE MAINNET LIVE DEX SPATIAL QUOTES ===');
  const WETH = '0x4200000000000000000000000000000000000006';
  const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
  const AERO = '0x940181a94a35a4569e4529a3cdfb74e38fd98631';

  try {
    const q1 = await baseClient.simulateContract({
      address: UNI_QUOTER_V2_BASE,
      abi: QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{
        tokenIn: USDC,
        tokenOut: WETH,
        amountIn: parseUnits('1000', 6),
        fee: 500,
        sqrtPriceLimitX96: 0n
      }]
    });
    const wethReceived = (q1.result as any)[0];
    console.log(`  Uni v3 500: $1000 USDC -> ${formatUnits(wethReceived, 18)} WETH`);

    const q2 = await baseClient.simulateContract({
      address: UNI_QUOTER_V2_BASE,
      abi: QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{
        tokenIn: WETH,
        tokenOut: USDC,
        amountIn: wethReceived,
        fee: 100,
        sqrtPriceLimitX96: 0n
      }]
    });
    const usdcReturned = (q2.result as any)[0];
    const diff = Number(formatUnits(usdcReturned, 6)) - 1000;
    console.log(`  Cross-tier (500 fee -> 100 fee): Returned $${formatUnits(usdcReturned, 6)} USDC | Net Diff: ${diff >= 0 ? '+' : ''}$${diff.toFixed(4)} USD`);
  } catch (e: any) {
    console.log('Base error:', e.message);
  }
}

async function main() {
  await scanArb();
  await scanBase();
}

main().catch(console.error);
