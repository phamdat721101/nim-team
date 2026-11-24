import {
  createPublicClient,
  http,
  parseUnits,
  formatUnits,
  getAddress,
  encodeFunctionData
} from 'viem';
import { arbitrum } from 'viem/chains';
import { initOperatorContext } from './lib/live-config.js';
import { MULTI_SPLIT_EXECUTOR_ABI } from './contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';

const TOKENS = {
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  USDT: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'),
  ARB:  getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831')
};

const VENUES = {
  PANCAKE_ROUTER: getAddress('0x1b81D678ffb9C0263b24A97847620C99d213eB14'),
  CAMELOT_ROUTER: getAddress('0x1F721E2E82F6676FCE4eA07A5958cF098D339e18'),
  UNI_ROUTER:     getAddress('0xE592427A0AEce92De3Edee1F18E0157C05861564'),
  PANCAKE_QUOTER: getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997'),
  CAMELOT_QUOTER: getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E'),
  UNI_QUOTER_V2:  getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e')
};

const UNI_ROUTER_ABI = [
  {
    type: 'function',
    name: 'exactInputSingle',
    inputs: [
      {
        name: 'params',
        type: 'tuple',
        components: [
          { name: 'tokenIn', type: 'address' },
          { name: 'tokenOut', type: 'address' },
          { name: 'fee', type: 'uint24' },
          { name: 'recipient', type: 'address' },
          { name: 'deadline', type: 'uint256' },
          { name: 'amountIn', type: 'uint256' },
          { name: 'amountOutMinimum', type: 'uint256' },
          { name: 'sqrtPriceLimitX96', type: 'uint160' }
        ]
      }
    ],
    outputs: [{ name: 'amountOut', type: 'uint256' }],
    stateMutability: 'payable'
  }
] as const;

const CAMELOT_ROUTER_ABI = [
  {
    type: 'function',
    name: 'exactInputSingle',
    inputs: [
      {
        name: 'params',
        type: 'tuple',
        components: [
          { name: 'tokenIn', type: 'address' },
          { name: 'tokenOut', type: 'address' },
          { name: 'recipient', type: 'address' },
          { name: 'deadline', type: 'uint256' },
          { name: 'amountIn', type: 'uint256' },
          { name: 'amountOutMinimum', type: 'uint256' },
          { name: 'limitSqrtPrice', type: 'uint160' }
        ]
      }
    ],
    outputs: [{ name: 'amountOut', type: 'uint256' }],
    stateMutability: 'payable'
  }
] as const;

const QUOTER_ABI = [
  {
    type: 'function',
    name: 'quoteExactInputSingle',
    inputs: [
      {
        name: 'params',
        type: 'tuple',
        components: [
          { name: 'tokenIn', type: 'address' },
          { name: 'tokenOut', type: 'address' },
          { name: 'amountIn', type: 'uint256' },
          { name: 'fee', type: 'uint24' },
          { name: 'sqrtPriceLimitX96', type: 'uint160' }
        ]
      }
    ],
    outputs: [
      { name: 'amountOut', type: 'uint256' },
      { name: 'sqrtPriceX96After', type: 'uint160' },
      { name: 'initializedTicksCrossed', type: 'uint32' },
      { name: 'gasEstimate', type: 'uint256' }
    ],
    stateMutability: 'nonpayable'
  }
] as const;

const CAMELOT_QUOTER_ABI = [
  {
    type: 'function',
    name: 'quoteExactInputSingle',
    inputs: [
      { name: 'tokenIn', type: 'address' },
      { name: 'tokenOut', type: 'address' },
      { name: 'amountIn', type: 'uint256' },
      { name: 'limitSqrtPrice', type: 'uint160' }
    ],
    outputs: [
      { name: 'amountOut', type: 'uint256' },
      { name: 'fee', type: 'uint16' }
    ],
    stateMutability: 'nonpayable'
  }
] as const;

async function main() {
  const ctx = await initOperatorContext();
  const executorAddress = getAddress('0x1bcec5cdd123fdae43a7b95fb1ba9a2b073c0531');
  console.log('Testing Multi-Split Simulation on:', executorAddress);

  // 1. Minimum borrow: 40 WETH ($100k+)
  const flashAmount = parseUnits('40', 18);
  console.log(`Flash Borrow Amount: ${formatUnits(flashAmount, 18)} WETH (~$100,000 USD)`);

  const deadline = BigInt(Math.floor(Date.now() / 1000) + 3600);

  // Query live quote for Leg 1: 0.00025 WETH -> ARB on Pancake
  const wethInArbLeg = parseUnits('0.00025', 18);
  const pancakeArbQuote = await ctx.publicClient.simulateContract({
    address: VENUES.PANCAKE_QUOTER,
    abi: QUOTER_ABI,
    functionName: 'quoteExactInputSingle',
    args: [{
      tokenIn: TOKENS.WETH,
      tokenOut: TOKENS.ARB,
      amountIn: wethInArbLeg,
      fee: 100,
      sqrtPriceLimitX96: 0n
    }]
  });
  const arbReceived = pancakeArbQuote.result[0];
  console.log(`- Quote Pancake WETH -> ARB: ${formatUnits(arbReceived, 18)} ARB`);

  // Sell 99.8% of arbReceived on Camelot
  const arbToSell = (arbReceived * 998n) / 1000n;
  const camelotWethQuote = await ctx.publicClient.simulateContract({
    address: VENUES.CAMELOT_QUOTER,
    abi: CAMELOT_QUOTER_ABI,
    functionName: 'quoteExactInputSingle',
    args: [TOKENS.ARB, TOKENS.WETH, arbToSell, 0n]
  });
  const wethFromCamelot = camelotWethQuote.result[0];
  console.log(`- Quote Camelot ARB -> WETH: ${formatUnits(wethFromCamelot, 18)} WETH`);
  console.log(`  Leg 1 Diff: ${wethFromCamelot - wethInArbLeg} wei WETH`);

  // Query live quote for Leg 2: 0.00015 WETH -> USDT on Pancake -> Uni
  const wethInUsdtLeg = parseUnits('0.00015', 18);
  const pancakeUsdtQuote = await ctx.publicClient.simulateContract({
    address: VENUES.PANCAKE_QUOTER,
    abi: QUOTER_ABI,
    functionName: 'quoteExactInputSingle',
    args: [{
      tokenIn: TOKENS.WETH,
      tokenOut: TOKENS.USDT,
      amountIn: wethInUsdtLeg,
      fee: 100,
      sqrtPriceLimitX96: 0n
    }]
  });
  const usdtReceived = pancakeUsdtQuote.result[0];
  console.log(`- Quote Pancake WETH -> USDT: ${formatUnits(usdtReceived, 6)} USDT`);

  // Sell 99.8% of usdtReceived on Uni
  const usdtToSell = (usdtReceived * 998n) / 1000n;
  const uniWethQuote = await ctx.publicClient.simulateContract({
    address: VENUES.UNI_QUOTER_V2,
    abi: QUOTER_ABI,
    functionName: 'quoteExactInputSingle',
    args: [{
      tokenIn: TOKENS.USDT,
      tokenOut: TOKENS.WETH,
      amountIn: usdtToSell,
      fee: 100,
      sqrtPriceLimitX96: 0n
    }]
  });
  const wethFromUni = uniWethQuote.result[0];
  console.log(`- Quote Uni USDT -> WETH: ${formatUnits(wethFromUni, 18)} WETH`);
  console.log(`  Leg 2 Diff: ${wethFromUni - wethInUsdtLeg} wei WETH`);

  const totalGain = (wethFromCamelot - wethInArbLeg) + (wethFromUni - wethInUsdtLeg);
  console.log(`\nExpected Total Net Gain across split routes: ${totalGain} wei WETH`);

  // Build Route array
  // Route 0: Pancake WETH -> ARB
  const r0Calldata = encodeFunctionData({
    abi: UNI_ROUTER_ABI,
    functionName: 'exactInputSingle',
    args: [{
      tokenIn: TOKENS.WETH,
      tokenOut: TOKENS.ARB,
      fee: 100,
      recipient: executorAddress,
      deadline,
      amountIn: wethInArbLeg,
      amountOutMinimum: 0n,
      sqrtPriceLimitX96: 0n
    }]
  });

  // Route 1: Camelot ARB -> WETH
  const r1Calldata = encodeFunctionData({
    abi: CAMELOT_ROUTER_ABI,
    functionName: 'exactInputSingle',
    args: [{
      tokenIn: TOKENS.ARB,
      tokenOut: TOKENS.WETH,
      recipient: executorAddress,
      deadline,
      amountIn: arbToSell,
      amountOutMinimum: 0n,
      limitSqrtPrice: 0n
    }]
  });

  // Route 2: Pancake WETH -> USDT
  const r2Calldata = encodeFunctionData({
    abi: UNI_ROUTER_ABI,
    functionName: 'exactInputSingle',
    args: [{
      tokenIn: TOKENS.WETH,
      tokenOut: TOKENS.USDT,
      fee: 100,
      recipient: executorAddress,
      deadline,
      amountIn: wethInUsdtLeg,
      amountOutMinimum: 0n,
      sqrtPriceLimitX96: 0n
    }]
  });

  // Route 3: Uni USDT -> WETH
  const r3Calldata = encodeFunctionData({
    abi: UNI_ROUTER_ABI,
    functionName: 'exactInputSingle',
    args: [{
      tokenIn: TOKENS.USDT,
      tokenOut: TOKENS.WETH,
      fee: 100,
      recipient: executorAddress,
      deadline,
      amountIn: usdtToSell,
      amountOutMinimum: 0n,
      sqrtPriceLimitX96: 0n
    }]
  });

  const routes = [
    {
      router: VENUES.PANCAKE_ROUTER,
      approveTarget: VENUES.PANCAKE_ROUTER,
      tokenIn: TOKENS.WETH,
      amountIn: wethInArbLeg,
      tokenOut: TOKENS.ARB,
      minAmountOut: 0n,
      callData: r0Calldata
    },
    {
      router: VENUES.CAMELOT_ROUTER,
      approveTarget: VENUES.CAMELOT_ROUTER,
      tokenIn: TOKENS.ARB,
      amountIn: arbToSell,
      tokenOut: TOKENS.WETH,
      minAmountOut: 0n,
      callData: r1Calldata
    },
    {
      router: VENUES.PANCAKE_ROUTER,
      approveTarget: VENUES.PANCAKE_ROUTER,
      tokenIn: TOKENS.WETH,
      amountIn: wethInUsdtLeg,
      tokenOut: TOKENS.USDT,
      minAmountOut: 0n,
      callData: r2Calldata
    },
    {
      router: VENUES.UNI_ROUTER,
      approveTarget: VENUES.UNI_ROUTER,
      tokenIn: TOKENS.USDT,
      amountIn: usdtToSell,
      tokenOut: TOKENS.WETH,
      minAmountOut: 0n,
      callData: r3Calldata
    }
  ];

  const params = {
    flashToken: TOKENS.WETH,
    flashAmount,
    minProfit: 1n,
    routes
  };

  console.log('\nRunning preflight simulation of executeMultiSplitArbitrage...');
  const sim = await ctx.publicClient.simulateContract({
    address: executorAddress,
    abi: MULTI_SPLIT_EXECUTOR_ABI,
    functionName: 'executeMultiSplitArbitrage',
    args: [params],
    account: ctx.account.address
  });

  console.log('🎉 SIMULATION PASSED CLEANLY! Returned:', sim.result);
}

main().catch((err) => {
  console.error('❌ Simulation Error:', err.message || err);
});
