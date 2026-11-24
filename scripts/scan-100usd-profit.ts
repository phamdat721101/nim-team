import { createPublicClient, http, parseUnits, formatUnits, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_QUOTER_V2 = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const PANCAKE_QUOTER_V2 = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');
const CAMELOT_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');

const QUOTER_V3_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const CAMELOT_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

const TOKENS: Record<string, { address: `0x${string}`; decimals: number; priceUsd: number }> = {
  WETH:   { address: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'), decimals: 18, priceUsd: 2500 },
  USDT:   { address: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'), decimals: 6,  priceUsd: 1.0 },
  ARB:    { address: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'), decimals: 18, priceUsd: 0.55 },
  WBTC:   { address: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'), decimals: 8,  priceUsd: 63000 },
  wstETH: { address: getAddress('0x5979D7b546E38E414F7E9822514be443A4800529'), decimals: 18, priceUsd: 2950 },
  GMX:    { address: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a'), decimals: 18, priceUsd: 24.0 },
  PENDLE: { address: getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8'), decimals: 18, priceUsd: 4.2 }
};

async function quoteV3(quoter: `0x${string}`, tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint, fee: number): Promise<bigint | null> {
  try {
    const q = await client.simulateContract({
      address: quoter,
      abi: QUOTER_V3_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
    });
    return q.result[0];
  } catch {
    return null;
  }
}

async function quoteCamelot(tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint): Promise<bigint | null> {
  try {
    const q = await client.simulateContract({
      address: CAMELOT_QUOTER,
      abi: CAMELOT_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [tokenIn, tokenOut, amountIn, 0n]
    });
    return q.result[0];
  } catch {
    return null;
  }
}

async function scan() {
  console.log('--- Scanning Arbitrum One Live Pairs & Venues for Dislocation ---');

  const pairs = [
    { base: 'WETH', quote: 'ARB', sizes: [0.001, 0.01, 0.05, 0.1, 0.5, 1.0, 5.0, 10.0, 40.0] },
    { base: 'WETH', quote: 'USDT', sizes: [0.001, 0.01, 0.05, 0.1, 0.5, 1.0, 5.0, 10.0, 40.0] },
    { base: 'WETH', quote: 'wstETH', sizes: [0.01, 0.1, 0.5, 1.0, 5.0, 10.0, 40.0] },
    { base: 'WETH', quote: 'WBTC', sizes: [0.01, 0.1, 0.5, 1.0, 5.0, 10.0, 20.0] },
    { base: 'WETH', quote: 'GMX', sizes: [0.01, 0.05, 0.1, 0.5, 1.0, 5.0] },
    { base: 'WETH', quote: 'PENDLE', sizes: [0.01, 0.05, 0.1, 0.5, 1.0, 5.0] }
  ];

  for (const p of pairs) {
    const b = TOKENS[p.base];
    const q = TOKENS[p.quote];

    for (const size of p.sizes) {
      const amountIn = parseUnits(size.toString(), b.decimals);
      const notionalUsd = size * b.priceUsd;

      // Pancake -> Camelot
      const panOut = await quoteV3(PANCAKE_QUOTER_V2, b.address, q.address, amountIn, 100);
      if (panOut) {
        const camBack = await quoteCamelot(q.address, b.address, panOut);
        if (camBack) {
          const diffWei = camBack - amountIn;
          const diffEth = Number(formatUnits(diffWei, b.decimals));
          const netUsd = diffEth * b.priceUsd;
          const bps = (diffEth / size) * 10000;
          if (netUsd > 0.0001) {
            console.log(`🎯 [${p.base}/${p.quote}] Pancake -> Camelot | Size: ${size} WETH ($${notionalUsd.toFixed(0)}) | Profit: +$${netUsd.toFixed(4)} (${bps.toFixed(2)} bps)`);
          }
        }
      }

      // Pancake -> Uni (100)
      if (panOut) {
        const uniBack = await quoteV3(UNI_QUOTER_V2, q.address, b.address, panOut, 100);
        if (uniBack) {
          const diffWei = uniBack - amountIn;
          const diffEth = Number(formatUnits(diffWei, b.decimals));
          const netUsd = diffEth * b.priceUsd;
          const bps = (diffEth / size) * 10000;
          if (netUsd > 0.0001) {
            console.log(`🎯 [${p.base}/${p.quote}] Pancake -> Uni(100)  | Size: ${size} WETH ($${notionalUsd.toFixed(0)}) | Profit: +$${netUsd.toFixed(4)} (${bps.toFixed(2)} bps)`);
          }
        }
      }

      // Uni -> Camelot
      const uniOut = await quoteV3(UNI_QUOTER_V2, b.address, q.address, amountIn, 100);
      if (uniOut) {
        const camBack = await quoteCamelot(q.address, b.address, uniOut);
        if (camBack) {
          const diffWei = camBack - amountIn;
          const diffEth = Number(formatUnits(diffWei, b.decimals));
          const netUsd = diffEth * b.priceUsd;
          const bps = (diffEth / size) * 10000;
          if (netUsd > 0.0001) {
            console.log(`🎯 [${p.base}/${p.quote}] Uni(100) -> Camelot  | Size: ${size} WETH ($${notionalUsd.toFixed(0)}) | Profit: +$${netUsd.toFixed(4)} (${bps.toFixed(2)} bps)`);
          }
        }
      }
    }
  }

  console.log('\n--- Scan Completed ---');
}

scan().catch(console.error);
