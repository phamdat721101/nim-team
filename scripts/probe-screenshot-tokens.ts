import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const RPC_URL = process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc';
const client = createPublicClient({ chain: arbitrum, transport: http(RPC_URL) });

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const CAMELOT_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');

const UNI_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);
const CAMELOT_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');

const SCREENSHOT_TOKENS = [
  { name: 'PEAR', address: '0x3212dc0F8c834e4DE893532d27CC9B6001684DB0', decimals: 18 },
  { name: 'MAGIC', address: '0x539bdE0d7Dbd336b79148AA742883198BBF60342', decimals: 18 },
  { name: 'GMX', address: '0xfc5A1A6EB0BA36710E107d180a7109714b001380', decimals: 18 },
  { name: 'RAIN', address: '0x25118290e6A5f4139381D072181157035864099d', decimals: 18 },
  { name: 'ODYS', address: '0x018D6a98555686bE1CA5b6896ef6c42cf67E2BD1', decimals: 18 },
  { name: 'MOR', address: '0x092bAaDB7DEf4C3981454dD9c0A0D7FF07bCFc86', decimals: 18 },
  { name: 'WINR', address: '0xd77b108d4f6cefaa0cae9506a934e825becca46e', decimals: 18 },
  { name: 'VSN', address: '0x6fBBbD8bFB1cd3986B1D05e7861a0f62F87DB74b', decimals: 18 },
  { name: 'Boop', address: '0x13a7dedb7169a17be92b0e3c7c2315b46f4772b3', decimals: 18 },
  { name: 'SYK', address: '0xACC51FFDeF63fB0c014c882267C3A17261A5eD50', decimals: 18 },
  { name: 'NST', address: '0x88a269df8fe7f53e590c561954c52fccc8ec0cfb', decimals: 18 },
  { name: 'ADoge', address: '0x155f0dd04424939368972f4e1838687d6a831151', decimals: 18 }
];

async function probe() {
  const amountUsdc = parseUnits('10', 6);
  const amountWeth = parseUnits('0.005', 18);

  for (const t of SCREENSHOT_TOKENS) {
    const addr = getAddress(t.address);
    console.log(`\n=================== ${t.name} ===================`);
    
    // Probe token against USDC on Uni
    for (const fee of [500, 3000, 10000]) {
      try {
        const res = await client.simulateContract({
          address: UNI_QUOTER,
          abi: UNI_QUOTER_ABI,
          functionName: 'quoteExactInputSingle',
          args: [{ tokenIn: USDC, tokenOut: addr, amountIn: amountUsdc, fee, sqrtPriceLimitX96: 0n }]
        });
        console.log(`  [Uni v3] USDC -> ${t.name} (fee ${fee}): out = ${formatUnits(res.result[0], t.decimals)}`);
      } catch {}
    }

    // Probe token against USDC on Camelot
    try {
      const res = await client.simulateContract({
        address: CAMELOT_QUOTER,
        abi: CAMELOT_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [USDC, addr, amountUsdc, 0n]
      });
      console.log(`  [Camelot v3] USDC -> ${t.name} (dyn fee ${res.result[1]}): out = ${formatUnits(res.result[0], t.decimals)}`);
    } catch {}

    // Probe token against WETH on Uni
    for (const fee of [500, 3000, 10000]) {
      try {
        const res = await client.simulateContract({
          address: UNI_QUOTER,
          abi: UNI_QUOTER_ABI,
          functionName: 'quoteExactInputSingle',
          args: [{ tokenIn: WETH, tokenOut: addr, amountIn: amountWeth, fee, sqrtPriceLimitX96: 0n }]
        });
        console.log(`  [Uni v3] WETH -> ${t.name} (fee ${fee}): out = ${formatUnits(res.result[0], t.decimals)}`);
      } catch {}
    }

    // Probe token against WETH on Camelot
    try {
      const res = await client.simulateContract({
        address: CAMELOT_QUOTER,
        abi: CAMELOT_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [WETH, addr, amountWeth, 0n]
      });
      console.log(`  [Camelot v3] WETH -> ${t.name} (dyn fee ${res.result[1]}): out = ${formatUnits(res.result[0], t.decimals)}`);
    } catch {}
  }
}

probe().catch(console.error);
